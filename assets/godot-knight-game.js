/**
 * Shared HTML5 runtime for Hiten Solanki's Godot 4.7 2D Platformer ("New Game Project").
 * Uses genuine decoded Tileset physics/layers, AnimationPlayer moving platforms, SunsetZoomZone
 * Camera2D tweening, sprite sheets, PixelOperator8 font, and optional retro WAV SFX.
 */
(() => {
  const levelCache = new Map();

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`Failed to load ${src}`));
      img.src = src;
    });
  }

  async function loadLevelBundle(basePath) {
    const prefix = basePath ? basePath.replace(/\/?$/, "/") : "";
    if (levelCache.has(prefix)) return levelCache.get(prefix);

    const promise = (async () => {
      const res = await fetch(`${prefix}data/godot-level.json?v=10.0`);
      if (!res.ok) throw new Error(`Level JSON HTTP ${res.status}`);
      const level = await res.json();

      if (window.FontFace && document.fonts) {
        try {
          const face = new FontFace("PixelOperator8Game", `url(${prefix}assets/godot-game/PixelOperator8.ttf)`);
          const loaded = await face.load();
          document.fonts.add(loaded);
        } catch {
          /* system monospace fallback works safely */
        }
      }

      const [bg, tileset, knight, coin, slime, platforms] = await Promise.all([
        loadImage(`${prefix}assets/godot-game/bg-sunset.png`),
        loadImage(`${prefix}assets/godot-game/world_tileset.png`),
        loadImage(`${prefix}assets/godot-game/knight.png`),
        loadImage(`${prefix}assets/godot-game/coin.png`),
        loadImage(`${prefix}assets/godot-game/slime_green.png`),
        loadImage(`${prefix}assets/godot-game/platforms.png`)
      ]);

      return { prefix, level, sprites: { bg, tileset, knight, coin, slime, platforms } };
    })();

    levelCache.set(prefix, promise);
    return promise;
  }

  function createSfxController(prefix) {
    let enabled = false;
    let pool = null;

    const ensureLoaded = () => {
      if (pool) return;
      const make = (name) => {
        const a = new Audio(`${prefix}assets/godot-game/sfx/${name}`);
        a.preload = "auto";
        a.volume = 0.35;
        return a;
      };
      pool = {
        jump: make("jump.wav"),
        coin: make("coin.wav"),
        hurt: make("hurt.wav"),
        power: make("power_up.wav")
      };
    };

    return {
      isEnabled: () => enabled,
      toggle: () => {
        enabled = !enabled;
        if (enabled) ensureLoaded();
        return enabled;
      },
      play: (name) => {
        if (!enabled) return;
        ensureLoaded();
        const clip = pool && pool[name];
        if (!clip) return;
        try {
          clip.currentTime = 0;
          clip.play().catch(() => {});
        } catch {
          /* ignore autoplay rejections */
        }
      }
    };
  }

  function sampleTrackPosition(mp, simTime) {
    const dur = mp.duration || 2.0;
    let t = 0;
    if (mp.loopMode === "pingpong") {
      const cycle = dur * 2;
      const m = simTime % cycle;
      t = m <= dur ? m : cycle - m;
    } else {
      t = simTime % dur;
    }
    const times = mp.times;
    const pos = mp.positions;
    if (t <= times[0]) return [pos[0][0], pos[0][1]];
    for (let i = 0; i < times.length - 1; i++) {
      if (t >= times[i] && t <= times[i + 1]) {
        const span = times[i + 1] - times[i] || 1;
        let alpha = (t - times[i]) / span;
        if (mp.loopMode === "pingpong" && mp.name === "Platform") {
          alpha = 0.5 - 0.5 * Math.cos(Math.PI * alpha);
        }
        return [
          pos[i][0] + (pos[i + 1][0] - pos[i][0]) * alpha,
          pos[i][1] + (pos[i + 1][1] - pos[i][1]) * alpha
        ];
      }
    }
    const last = pos[pos.length - 1];
    return [last[0], last[1]];
  }

  function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
    return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  }

  const RUN_FRAMES = [
    [0, 64], [32, 64], [64, 64], [96, 64], [128, 64], [160, 64], [192, 64], [224, 64],
    [0, 96], [32, 96], [64, 96], [96, 96], [128, 96], [160, 96], [192, 96], [224, 96]
  ];
  const IDLE_FRAMES = [[0, 0], [32, 0], [64, 0], [96, 0]];
  const SLIME_FRAMES = [[0, 24], [24, 24], [48, 24], [72, 24]];

  function getScoreLabelLines(score) {
    if (score > 15) {
      return ["Congratulations! You made it!!", `Your score: ${score}`];
    }
    const unit = score === 1 ? "coin" : "coins";
    return [`You just collected ${score} ${unit}`, "Collect more than 15 coins!"];
  }

  let mountSeq = 0;

  async function mountGodotKnightGame(opts) {
    const canvas = document.getElementById(opts.canvasId);
    const stateLabel = opts.stateLabelId ? document.getElementById(opts.stateLabelId) : null;
    if (!canvas || !canvas.getContext) return null;

    const mountToken = String(++mountSeq);
    canvas.dataset.godotMountToken = mountToken;

    const ctx = canvas.getContext("2d");
    const basePath = opts.basePath || "";
    const zoomScale = typeof opts.zoomScale === "number" ? opts.zoomScale : canvas.height / 280;

    if (stateLabel) stateLabel.textContent = "LOADING GODOT 4.7 BUILD...";

    let bundle;
    try {
      bundle = await loadLevelBundle(basePath);
    } catch {
      if (!canvas.isConnected || canvas.dataset.godotMountToken !== mountToken) return null;
      ctx.fillStyle = "#111111";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#9C9CA6";
      ctx.font = "13px monospace";
      ctx.textAlign = "center";
      ctx.fillText("Load via HTTP server to stream the Godot platformer level.", canvas.width / 2, canvas.height / 2);
      if (stateLabel) stateLabel.textContent = "OFFLINE STANDBY";
      return null;
    }

    // Abort stale async mount if DOM re-rendered or a newer instance took over this canvas
    if (!canvas.isConnected || canvas.dataset.godotMountToken !== mountToken) {
      return null;
    }

    const { prefix, level, sprites } = bundle;
    const sfx = createSfxController(prefix);

    // Precompute spatial tile lookup and solid collider AABBs from game.tscn
    const solidBoxes = [];
    const tileBuckets = new Map();
    for (const [tx, ty, ax, ay] of level.tiles) {
      const box = level.colliders[`${ax},${ay}`];
      if (!box) continue;
      const worldBox = [tx * 16 + box[0], ty * 16 + box[1], box[2] - box[0], box[3] - box[1]];
      solidBoxes.push(worldBox);
      const bucket = tileBuckets.get(`${tx},${ty}`) || [];
      bucket.push(worldBox);
      tileBuckets.set(`${tx},${ty}`, bucket);
    }

    const hasSolidAtPoint = (wx, wy) => {
      const tx = Math.floor(wx / 16);
      const ty = Math.floor(wy / 16);
      const list = tileBuckets.get(`${tx},${ty}`);
      if (!list) return false;
      for (const [bx, by, bw, bh] of list) {
        if (wx >= bx && wx <= bx + bw && wy >= by && wy <= by + bh) return true;
      }
      return false;
    };

    const pSpec = level.player;
    const [, , cw, ch] = pSpec.collider;
    const colOx = pSpec.collider[0];
    const colOy = pSpec.collider[1];

    const state = {
      px: pSpec.spawn[0],
      py: pSpec.spawn[1],
      vx: 0,
      vy: 0,
      grounded: false,
      flipH: false,
      coyoteMs: 0,
      bufferMs: 0,
      simTime: 0,
      score: 0,
      deadTimer: 0,
      inSunset: false,
      camX: pSpec.spawn[0] + pSpec.cameraOffset[0],
      camY: pSpec.spawn[1] + pSpec.cameraOffset[1],
      camZoom: pSpec.normalZoom * zoomScale,
      zoomTween: null,
      carrierName: null,
      coins: [],
      enemies: [],
      moving: [],
      statPlats: []
    };

    const buildPlatformRect = (x, y, def) => ({
      x: x + def.offset[0] - def.size[0] / 2,
      y: y + def.offset[1] - def.size[1] / 2,
      w: def.size[0],
      h: def.size[1],
      oneWay: def.oneWay,
      spriteRect: def.spriteRect,
      dx: 0,
      dy: 0
    });

    const resetWorld = () => {
      // Settle Knight cleanly on the spawn grass surface (y=96 - 28 = 68) at boot
      state.px = pSpec.spawn[0];
      state.py = 68;
      state.vx = 0;
      state.vy = 0;
      state.grounded = true;
      state.flipH = false;
      state.coyoteMs = 85;
      state.bufferMs = 0;
      state.score = 0;
      state.deadTimer = 0;
      state.inSunset = false;
      state.carrierName = null;
      state.camX = pSpec.spawn[0] + 32;
      state.camY = 68 - 32;
      state.camZoom = pSpec.normalZoom * zoomScale;
      state.zoomTween = null;
      state.coins = level.coins.map((c, idx) => ({ id: idx, x: c[0], y: c[1], collected: false }));
      state.enemies = level.enemies.map((e) => ({ x: e[0], y: e[1], dir: 1, flipH: false }));
      state.statPlats = level.staticPlatforms.map((sp) => {
        const def = level.platformDefs[sp.kind];
        return { name: sp.name, ...buildPlatformRect(sp.x, sp.y, def) };
      });
      state.moving = level.movingPlatforms.map((mp) => {
        const def = level.platformDefs[mp.kind];
        const [ix, iy] = sampleTrackPosition(mp, 0);
        return { mp, ...buildPlatformRect(ix, iy, def) };
      });
    };

    resetWorld();

    const input = { left: false, right: false };
    const triggerJump = () => {
      if (state.deadTimer > 0) return;
      state.bufferMs = 110;
    };

    const bindHold = (id, key) => {
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      el.addEventListener("pointerdown", () => { input[key] = true; });
      el.addEventListener("pointerup", () => { input[key] = false; });
      el.addEventListener("pointerleave", () => { input[key] = false; });
      el.addEventListener("pointercancel", () => { input[key] = false; });
    };

    if (opts.controls) {
      bindHold(opts.controls.leftId, "left");
      bindHold(opts.controls.rightId, "right");
      const jumpBtn = document.getElementById(opts.controls.jumpId || "");
      const resetBtn = document.getElementById(opts.controls.resetId || "");
      const soundBtn = document.getElementById(opts.controls.soundId || "");
      const fsBtn = document.getElementById(opts.controls.fullscreenId || "");

      jumpBtn?.addEventListener("click", (e) => {
        if (e.detail > 0) jumpBtn.blur();
        triggerJump();
      });
      resetBtn?.addEventListener("click", (e) => {
        if (e.detail > 0) resetBtn.blur();
        resetWorld();
      });

      if (soundBtn) {
        soundBtn.addEventListener("click", (e) => {
          if (e.detail > 0) soundBtn.blur();
          const on = sfx.toggle();
          soundBtn.textContent = on ? "SFX: ON" : "SFX: OFF";
          soundBtn.setAttribute("aria-pressed", on ? "true" : "false");
        });
      }

      const cartridgeEl = opts.cartridgeId
        ? document.getElementById(opts.cartridgeId)
        : canvas.closest(".hero-cartridge");

      const isExpandedFs = () => {
        if (!cartridgeEl) return false;
        const fsTarget = document.fullscreenElement || document.webkitFullscreenElement;
        return fsTarget === cartridgeEl || cartridgeEl.classList.contains("is-expanded-fullscreen");
      };

      const syncFsUi = () => {
        const active = isExpandedFs();
        if (fsBtn) {
          fsBtn.textContent = active ? "Exit Full" : "Fullscreen";
          fsBtn.setAttribute("aria-pressed", active ? "true" : "false");
          fsBtn.setAttribute("aria-label", active ? "Exit fullscreen mode" : "Enter fullscreen mode");
        }
        if (cartridgeEl) {
          document.body.classList.toggle("game-fullscreen-open", cartridgeEl.classList.contains("is-expanded-fullscreen"));
        }
      };

      if (fsBtn && cartridgeEl) {
        const enterExpanded = () => {
          if (!cartridgeEl.isConnected) return;
          const nativeNow = document.fullscreenElement || document.webkitFullscreenElement;
          if (nativeNow !== cartridgeEl) {
            cartridgeEl.classList.add("is-expanded-fullscreen");
          }
          syncFsUi();
        };

        const exitExpanded = () => {
          cartridgeEl.classList.remove("is-expanded-fullscreen");
          syncFsUi();
        };

        fsBtn.addEventListener("click", (e) => {
          if (e.detail > 0) fsBtn.blur();
          const nativeEl = document.fullscreenElement || document.webkitFullscreenElement;
          if (nativeEl === cartridgeEl) {
            const exitFn = document.exitFullscreen || document.webkitExitFullscreen;
            if (typeof exitFn === "function") {
              try {
                const p = exitFn.call(document);
                if (p && typeof p.catch === "function") p.catch(() => exitExpanded());
              } catch {
                /* ignore */
              }
            }
            window.setTimeout(exitExpanded, 120);
            return;
          }

          if (cartridgeEl.classList.contains("is-expanded-fullscreen")) {
            exitExpanded();
            return;
          }

          const req = cartridgeEl.requestFullscreen || cartridgeEl.webkitRequestFullscreen;
          if (typeof req === "function") {
            let settled = false;
            const timer = window.setTimeout(() => {
              if (!settled) {
                settled = true;
                enterExpanded();
              }
            }, 120);

            try {
              const maybePromise = req.call(cartridgeEl);
              if (maybePromise && typeof maybePromise.then === "function") {
                maybePromise
                  .then(() => {
                    if (!settled) {
                      settled = true;
                      window.clearTimeout(timer);
                      enterExpanded();
                    }
                  })
                  .catch(() => {
                    if (!settled) {
                      settled = true;
                      window.clearTimeout(timer);
                      enterExpanded();
                    }
                  });
              } else {
                settled = true;
                window.clearTimeout(timer);
                enterExpanded();
              }
            } catch {
              settled = true;
              window.clearTimeout(timer);
              enterExpanded();
            }
          } else {
            enterExpanded();
          }
        });

        const onNativeFsChange = () => {
          if (!cartridgeEl.isConnected) return;
          if ((document.fullscreenElement || document.webkitFullscreenElement) === cartridgeEl) {
            cartridgeEl.classList.remove("is-expanded-fullscreen");
          }
          syncFsUi();
        };

        document.addEventListener("fullscreenchange", onNativeFsChange);
        document.addEventListener("webkitfullscreenchange", onNativeFsChange);
        window.addEventListener("keydown", (e) => {
          if (!cartridgeEl.isConnected) return;
          if (e.key === "Escape" && cartridgeEl.classList.contains("is-expanded-fullscreen")) {
            exitExpanded();
          }
        });
      }
    }

    let isVisible = true;
    const cartridgeNode = opts.cartridgeId
      ? document.getElementById(opts.cartridgeId)
      : canvas.closest(".hero-cartridge");
    const isGameFullscreen = () => {
      if (!cartridgeNode) return false;
      const fsTarget = document.fullscreenElement || document.webkitFullscreenElement;
      return fsTarget === cartridgeNode || cartridgeNode.classList.contains("is-expanded-fullscreen");
    };

    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        isVisible = entries[0] ? entries[0].isIntersecting : true;
      }).observe(canvas);
    }

    const activeLoopOk = () => canvas.isConnected && canvas.dataset.godotMountToken === mountToken;

    window.addEventListener("keydown", (e) => {
      if (!activeLoopOk()) return;
      if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
      if (!isVisible && !isGameFullscreen()) return;
      if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = true;
      if (e.code === "ArrowRight" || e.code === "KeyD") input.right = true;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        if (document.activeElement?.tagName !== "BUTTON" && document.activeElement?.tagName !== "A") {
          if (e.code === "Space" || e.code === "ArrowUp") e.preventDefault();
          triggerJump();
        }
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = false;
      if (e.code === "ArrowRight" || e.code === "KeyD") input.right = false;
    });

    const getSolidCollidersForStep = (dyMove, prevFeet) => {
      const cols = [...solidBoxes];
      for (const sp of state.statPlats) {
        if (!sp.oneWay || (dyMove >= 0 && prevFeet <= sp.y + 4.5)) cols.push([sp.x, sp.y, sp.w, sp.h]);
      }
      for (const mp of state.moving) {
        if (!mp.oneWay || (dyMove >= 0 && prevFeet <= mp.y + 5.5)) cols.push([mp.x, mp.y, mp.w, mp.h]);
      }
      return cols;
    };

    const startZoomTween = (targetZoom) => {
      state.zoomTween = {
        from: state.camZoom,
        to: targetZoom,
        elapsed: 0,
        duration: pSpec.zoomDuration
      };
    };

    const killPlayer = () => {
      if (state.deadTimer > 0) return;
      state.deadTimer = 0.35;
      sfx.play("hurt");
    };

    function stepPhysics(dtMs) {
      const timeScale = state.deadTimer > 0 ? 0.5 : 1.0;
      const rawDt = dtMs / 1000;
      const dt = rawDt * timeScale;
      state.simTime += dt;

      // Advance moving platforms and record frame displacement
      for (const m of state.moving) {
        const prevX = m.x;
        const prevY = m.y;
        const def = level.platformDefs[m.mp.kind];
        const [nx, ny] = sampleTrackPosition(m.mp, state.simTime);
        m.x = nx + def.offset[0] - def.size[0] / 2;
        m.y = ny + def.offset[1] - def.size[1] / 2;
        m.dx = m.x - prevX;
        m.dy = m.y - prevY;
      }

      // Advance patrolling green slimes (enemy.gd)
      for (const en of state.enemies) {
        const probeX = en.x + en.dir * 8;
        const probeY = en.y + 5;
        if (hasSolidAtPoint(probeX, probeY)) {
          en.dir *= -1;
          en.flipH = en.dir < 0;
        }
        en.x += en.dir * 60 * dt;
      }

      if (state.deadTimer > 0) {
        state.deadTimer -= rawDt;
        state.py += 260 * dt;
        if (state.deadTimer <= 0) {
          resetWorld();
        }
        return;
      }

      // Carry player with moving platform beneath feet
      if (state.grounded && state.carrierName) {
        const carrier = state.moving.find((m) => m.mp.name === state.carrierName);
        if (carrier) {
          state.px += carrier.dx;
          state.py += carrier.dy;
        }
      }

      // Horizontal input & velocity (player.gd)
      const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      if (dir > 0) state.flipH = false;
      else if (dir < 0) state.flipH = true;
      state.vx = dir * pSpec.speed;

      // Gravity & buffered jump
      state.vy += pSpec.gravity * dt;
      state.coyoteMs = state.grounded ? 85 : Math.max(0, state.coyoteMs - dtMs);
      state.bufferMs = Math.max(0, state.bufferMs - dtMs);

      if (state.bufferMs > 0 && state.coyoteMs > 0) {
        state.vy = pSpec.jumpVelocity;
        state.grounded = false;
        state.coyoteMs = 0;
        state.bufferMs = 0;
        state.carrierName = null;
        sfx.play("jump");
      }

      // X axis movement + rope bridge step-up tolerance
      state.px += state.vx * dt;
      let cx = state.px + colOx;
      let cy = state.py + colOy;

      for (const [bx, by, bw, bh] of solidBoxes) {
        if (rectsOverlap(cx, cy, cw, ch, bx, by, bw, bh)) {
          const overlapY = Math.min(cy + ch, by + bh) - Math.max(cy, by);
          const stepUp = cy + ch - by;
          if (state.grounded && stepUp > 0 && stepUp <= 4.5) {
            state.py -= stepUp;
            cy = state.py + colOy;
          } else if (overlapY > 1.5) {
            if (state.vx > 0) state.px = bx - cw - colOx;
            else if (state.vx < 0) state.px = bx + bw - colOx;
            cx = state.px + colOx;
          }
        }
      }
      for (const mp of state.moving) {
        if (!mp.oneWay && rectsOverlap(cx, cy, cw, ch, mp.x, mp.y, mp.w, mp.h)) {
          if (state.vx > 0) state.px = mp.x - cw - colOx;
          else if (state.vx < 0) state.px = mp.x + mp.w - colOx;
          cx = state.px + colOx;
        }
      }

      // Y axis movement
      const prevFeet = state.py + colOy + ch;
      const dy = state.vy * dt;
      state.py += dy;
      cy = state.py + colOy;
      state.grounded = false;
      state.carrierName = null;

      const yCols = getSolidCollidersForStep(dy, prevFeet);
      for (const [bx, by, bw, bh] of yCols) {
        if (rectsOverlap(cx, cy, cw, ch, bx, by, bw, bh)) {
          if (state.vy >= 0) {
            state.py = by - ch - colOy;
            state.vy = 0;
            state.grounded = true;
            cy = state.py + colOy;
          } else if (state.vy < 0) {
            state.py = by + bh - colOy;
            state.vy = 0;
            cy = state.py + colOy;
          }
        }
      }

      if (state.grounded) {
        for (const mp of state.moving) {
          if (Math.abs(cy + ch - mp.y) <= 1.2 && cx + cw > mp.x && cx < mp.x + mp.w) {
            state.carrierName = mp.mp.name;
            break;
          }
        }
      }

      // Collect coins (coin.gd + game_manager.gd)
      const pCenterX = cx + cw / 2;
      const pCenterY = cy + ch / 2;
      for (const c of state.coins) {
        if (c.collected) continue;
        if (Math.abs(c.x - pCenterX) < cw / 2 + 5 && Math.abs(c.y - pCenterY) < ch / 2 + 5) {
          c.collected = true;
          state.score += 1;
          sfx.play(state.score === 16 ? "power" : "coin");
        }
      }

      // Check Slime Kill_zone or abyss fall (kill_zone.gd)
      for (const en of state.enemies) {
        if (rectsOverlap(cx, cy, cw, ch, en.x - 5, en.y + 5 - 7, 10, 14)) {
          killPlayer();
          return;
        }
      }
      if (cy + ch > level.killZoneY) {
        killPlayer();
        return;
      }

      // SunsetZoomZone detection (sunset_zoom_zone.gd)
      const sz = level.sunsetZone;
      const nowInSunset = rectsOverlap(cx, cy, cw, ch, sz.x, sz.y, sz.w, sz.h);
      if (nowInSunset !== state.inSunset) {
        state.inSunset = nowInSunset;
        startZoomTween((nowInSunset ? pSpec.sunsetZoom : pSpec.normalZoom) * zoomScale);
      }

      if (state.zoomTween) {
        state.zoomTween.elapsed = Math.min(state.zoomTween.duration, state.zoomTween.elapsed + rawDt);
        const u = state.zoomTween.elapsed / state.zoomTween.duration;
        const ease = -(Math.cos(Math.PI * u) - 1) / 2;
        state.camZoom = state.zoomTween.from + (state.zoomTween.to - state.zoomTween.from) * ease;
        if (u >= 1) state.zoomTween = null;
      }

      // Camera2D smoothing framed with sky headroom and forward cliff sightline
      const targetCamX = state.px + 32;
      const targetCamY = state.py - 32;
      const lerp = 1 - Math.exp(-8.5 * rawDt);
      state.camX += (targetCamX - state.camX) * lerp;
      state.camY += (targetCamY - state.camY) * lerp;
    }

    function syncCanvasResolution() {
      const rect = canvas.getBoundingClientRect();
      if (!rect || rect.width < 120 || rect.height < 60) return;
      const dpr = Math.max(2, Math.min(window.devicePixelRatio || 1, 2.5));
      const aspect = rect.width / Math.max(1, rect.height);
      const targetW = Math.min(1920, Math.max(960, Math.round(rect.width * dpr)));
      const targetH = Math.min(1080, Math.max(448, Math.round(targetW / aspect)));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    }

    function renderFrame() {
      syncCanvasResolution();
      const w = canvas.width;
      const h = canvas.height;
      const uiScale = Math.max(1, w / 480);
      const z = state.camZoom * uiScale;
      const vw = w / z;
      const vh = h / z;
      const left = state.camX - vw / 2;
      const top = state.camY - vh / 2;

      ctx.imageSmoothingEnabled = false;
      // Split sky vs sea solid fill beyond bg-sunset margins
      const oceanScreenY = (272 - top) * z;
      ctx.fillStyle = level.bg.skyColor;
      ctx.fillRect(0, 0, w, Math.max(0, oceanScreenY));
      ctx.fillStyle = level.bg.waterColor;
      ctx.fillRect(0, Math.max(0, oceanScreenY), w, h);

      ctx.save();
      ctx.scale(z, z);
      ctx.translate(-left, -top);

      // 1. Pre-rendered Sunset Sky / Ocean Bg layer
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(sprites.bg, level.bg.originPx[0], level.bg.originPx[1]);
      ctx.imageSmoothingEnabled = false;

      // 2. Visible Foreground Layer 1 Tiles
      const minTx = Math.floor(left / 16) - 1;
      const maxTx = Math.ceil((left + vw) / 16) + 1;
      const minTy = Math.floor(top / 16) - 1;
      const maxTy = Math.ceil((top + vh) / 16) + 1;
      for (const [tx, ty, ax, ay] of level.tiles) {
        if (tx < minTx || tx > maxTx || ty < minTy || ty > maxTy) continue;
        ctx.drawImage(sprites.tileset, ax * 16, ay * 16, 16, 16, tx * 16, ty * 16, 16, 16);
      }

      // 3. Static & Moving Platforms
      for (const sp of state.statPlats) {
        const [sx, sy, sw, sh] = sp.spriteRect;
        ctx.drawImage(sprites.platforms, sx, sy, sw, sh, Math.round(sp.x), Math.round(sp.y), sp.w, sp.h);
      }
      for (const mp of state.moving) {
        const [sx, sy, sw, sh] = mp.spriteRect;
        ctx.drawImage(sprites.platforms, sx, sy, sw, sh, Math.round(mp.x), Math.round(mp.y), mp.w, mp.h);
      }

      // 4. World Labels & Scoreboard (PixelOperator8)
      ctx.imageSmoothingEnabled = true;
      const labelFont = "PixelOperator8Game, 'JetBrains Mono', monospace";
      ctx.textBaseline = "top";
      ctx.textAlign = "left";
      for (const lbl of level.labels) {
        ctx.font = `${Math.round(lbl.size * 0.72)}px ${labelFont}`;
        const lines = lbl.text.split("\n");
        lines.forEach((line, idx) => {
          const ly = lbl.y + idx * lbl.size * 0.85;
          ctx.lineWidth = 2;
          ctx.strokeStyle = "rgba(17, 17, 22, 0.85)";
          ctx.strokeText(line, lbl.x, ly);
          ctx.fillStyle = "#ffffff";
          ctx.fillText(line, lbl.x, ly);
        });
      }

      const scoreLines = getScoreLabelLines(state.score);
      ctx.font = `${Math.round(level.scoreLabel.size * 0.65)}px ${labelFont}`;
      scoreLines.forEach((line, idx) => {
        const sy = level.scoreLabel.y + idx * 16;
        ctx.fillStyle = "rgba(12, 12, 18, 0.8)";
        ctx.fillText(line, level.scoreLabel.x + 1, sy + 1);
        ctx.fillStyle = state.score > 15 ? "#00E676" : "#EAEAEA";
        ctx.fillText(line, level.scoreLabel.x, sy);
      });
      ctx.imageSmoothingEnabled = false;

      // 5. Spinning Coins (12 fps)
      const coinIdx = Math.floor(state.simTime * 12) % 12;
      for (const c of state.coins) {
        if (c.collected) continue;
        if (c.x < left - 16 || c.x > left + vw + 16 || c.y < top - 16 || c.y > top + vh + 16) continue;
        ctx.drawImage(sprites.coin, coinIdx * 16, 0, 16, 16, Math.round(c.x - 8), Math.round(c.y - 8), 16, 16);
      }

      // 6. Patrolling Slimes (10 fps)
      const slimeIdx = Math.floor(state.simTime * 10) % 4;
      const [slx, sly] = SLIME_FRAMES[slimeIdx];
      for (const en of state.enemies) {
        ctx.save();
        ctx.translate(Math.round(en.x), Math.round(en.y));
        if (en.flipH) ctx.scale(-1, 1);
        ctx.drawImage(sprites.slime, slx, sly, 24, 24, -12, -12, 24, 24);
        ctx.restore();
      }

      // 7. Knight Player Sprite (idle 8fps / run 10fps / jump)
      let kx = 0;
      let ky = 0;
      if (!state.grounded || state.deadTimer > 0) {
        kx = 64;
        ky = 160;
      } else if (Math.abs(state.vx) > 5) {
        const rf = RUN_FRAMES[Math.floor(state.simTime * 10) % RUN_FRAMES.length];
        kx = rf[0];
        ky = rf[1];
      } else {
        const idf = IDLE_FRAMES[Math.floor(state.simTime * 8) % IDLE_FRAMES.length];
        kx = idf[0];
        ky = idf[1];
      }

      ctx.save();
      ctx.translate(Math.round(state.px + 16), Math.round(state.py + 16));
      if (state.flipH) ctx.scale(-1, 1);
      if (state.deadTimer > 0) ctx.globalAlpha = 0.72;
      ctx.drawImage(sprites.knight, kx, ky, 32, 32, -16, -16, 32, 32);
      ctx.restore();
      ctx.restore();

      // Compact diegetic HUD pill scaled cleanly to HiDPI backing canvas
      const hudText = state.deadTimer > 0
        ? "RESPAWNING..."
        : `COINS ${state.score}/${level.coins.length}${state.score > 15 ? " · GOAL REACHED" : ""}`;
      const padS = Math.max(1, w / 640);
      ctx.font = `600 ${Math.round(12 * padS)}px 'JetBrains Mono', monospace`;
      const tw = ctx.measureText(hudText).width;
      const boxH = Math.round(24 * padS);
      const boxM = Math.round(10 * padS);
      ctx.fillStyle = "rgba(17, 17, 20, 0.86)";
      ctx.fillRect(w - tw - boxM - Math.round(16 * padS), boxM, tw + Math.round(16 * padS), boxH);
      ctx.strokeStyle = state.score > 15 ? "#00E676" : "#2A2A2A";
      ctx.lineWidth = Math.max(1, Math.round(padS));
      ctx.strokeRect(w - tw - boxM - Math.round(16 * padS), boxM, tw + Math.round(16 * padS), boxH);
      ctx.fillStyle = state.score > 15 ? "#00E676" : "#EAEAEA";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(hudText, w - boxM - Math.round(8 * padS), boxM + boxH / 2);

      if (stateLabel) {
        const mode = state.deadTimer > 0
          ? "RESPAWN"
          : state.inSunset
          ? "SUNSET VISTA"
          : !state.grounded
          ? state.vy < 0 ? "JUMP" : "FALL"
          : Math.abs(state.vx) > 5
          ? "RUN"
          : "IDLE";
        stateLabel.textContent = `${mode} · ${state.score}/${level.coins.length} COINS`;
      }
    }

    let prevNow = performance.now();
    function loop(now) {
      if (!activeLoopOk()) return;
      const dtMs = Math.min(34, Math.max(1, now - prevNow));
      prevNow = now;
      if ((isVisible || isGameFullscreen()) && !document.hidden) {
        stepPhysics(dtMs);
        renderFrame();
      }
      window.requestAnimationFrame(loop);
    }

    renderFrame();
    window.requestAnimationFrame(loop);
    return { reset: resetWorld };
  }

  window.mountGodotKnightGame = mountGodotKnightGame;
})();
