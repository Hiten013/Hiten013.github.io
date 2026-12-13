/**
 * Dynamic Project Detail Page (project/?id=<slug>)
 * Loads project entry from localStorage draft -> ../data/projects.json -> Firestore -> window.FALLBACK_PORTFOLIO_DATA
 * so every project added to projects.json or /admin/ automatically gets a dedicated info page without editing HTML.
 */

const iconSvg = (name, size = 18) => {
  const paths = {
    arrowLeft: `<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>`,
    arrowRight: `<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>`,
    play: `<polygon points="6 4 20 12 6 20 6 4"/>`,
    code: `<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>`,
    copy: `<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`,
    menu: `<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>`,
    close: `<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`,
    youtube: `<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>`
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ""}</svg>`;
};

const esc = (s) =>
  String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const resolveMediaPath = (p) => {
  if (!p) return "";
  if (/^(https?:|data:|\/)/i.test(p)) return p;
  return `../${p.replace(/^\.\//, "")}`;
};

const getProjectIdFromUrl = () => {
  const params = new URLSearchParams(window.location.search);
  const q = params.get("id");
  if (q) return q.trim();
  const hash = (window.location.hash || "").replace(/^#/, "").trim();
  if (hash && !["overview", "breakdown", "lab", "playableDemo", "projectMain"].includes(hash)) return hash;
  const parts = window.location.pathname.split("/").filter(Boolean);
  if (parts.length >= 2 && parts[0] === "projects") return parts[1];
  return "";
};

function getInitialData() {
  try {
    const draftRaw = window.localStorage.getItem("hiten_portfolio_draft");
    if (draftRaw) {
      const parsed = JSON.parse(draftRaw);
      if (parsed && Array.isArray(parsed.projects)) {
        return { data: parsed, fromDraft: true };
      }
    }
  } catch {
    /* ignore storage error */
  }
  return { data: window.FALLBACK_PORTFOLIO_DATA, fromDraft: false };
}

async function fetchRemoteData() {
  let data = null;
  try {
    const res = await fetch("../data/projects.json?v=11.0", { cache: "no-store" });
    if (res.ok) {
      data = await res.json();
    }
  } catch {
    /* offline or file:// fallback */
  }

  const savedFb = (() => {
    try {
      const s = window.localStorage.getItem("hiten_firebase_config");
      return s ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  })();

  const fbConfig = data?.profile?.firebaseConfig || savedFb;
  if (fbConfig && fbConfig.projectId) {
    try {
      const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
        fbConfig.projectId
      )}/databases/(default)/documents/portfolio/main`;
      const fbRes = await fetch(docUrl);
      if (fbRes.ok) {
        const doc = await fbRes.json();
        const jsonStr = doc.fields?.payloadJson?.stringValue;
        if (jsonStr) {
          const cloudData = JSON.parse(jsonStr);
          if (cloudData && Array.isArray(cloudData.projects)) {
            data = cloudData;
          }
        }
      }
    } catch {
      /* ignore remote error */
    }
  }
  return data;
}

const ANANTA_CHAPTERS = [
  {
    id: "ch_01",
    tab: "Ch 01 // 1850-2027",
    title: "The Beginning · The Silent Mill at Astimost Edge",
    meta: "ASTIMOST HISTORICAL RECORDS // LOG #001",
    text: "At the outer boundary of Astimost town stands an abandoned industrial mill where reactor arrays flicker into life in darkness. Beyond the perimeter treeline stands a lone watcher in a black coat holding an engraved brass torch stamped with four-digit years: 1900, 1965, 2025."
  },
  {
    id: "ch_02",
    tab: "Ch 02 // Reactor Vault",
    title: "The Journey · Henry Solanki & The Azure Sphere",
    meta: "ASTIMOST INTERIOR // TEMPORAL VAULT",
    text: "Descending beneath the mill floorboards, Henry Solanki spent twenty-four solitary years constructing an apparatus capable of folding time. Across thirteen fractured realities the loop collapsed, until the fourteenth iteration triggered a crossover between parallel destinies."
  },
  {
    id: "ch_03",
    tab: "Ch 03 // Parallel World",
    title: "The Parallel World · The 14th Circle",
    meta: "PARALLEL DIVERGENCE // WORLD 02",
    text: "In World 2, tragedy never struck the mill and Het and Diyana grew up together. When the sphere flared a thirteenth time, two souls were traded across timelines — leaving Het Solanki staring at thirteen crossed charcoal circles and one intact fourteenth mark."
  },
  {
    id: "ch_04",
    tab: "Ch 04 // Convergence",
    title: "The Eternal Loop · Completing the Lineage",
    meta: "ORIGINAL WORLD // 1900-2027 LINEAGE",
    text: "Transported back to 1900 Astimost before the town existed, Henry discovers the family tree begins and ends with himself. To preserve everyone he loves in 2027, he steps forward to anchor the mill and complete the bloodline loop."
  }
];

function renderInteractiveBench(project) {
  if (project.labType === "platformer-2d") {
    return `
      <section class="studio-section" id="lab">
        <div class="wrap">
          <div class="section-head">
            <div>
              <h2>Playable 2D Kinematics Build</h2>
              <p>Test 100 ms coyote time, 150 ms pre-land jump buffering, and real-time state updates directly in-browser.</p>
            </div>
          </div>
          <div class="hero-cartridge detail-cartridge" id="playableDemo">
            <div class="cartridge-topbar">
              <span class="cartridge-label">GODOT-2D-KINEMATICS // 60 HZ</span>
              <span id="detailCanvasState">IDLE · 60 FPS</span>
            </div>
            <canvas class="hero-canvas detail-canvas" id="detailPlayCanvas" width="760" height="280" aria-label="Playable 2D platformer kinematics demo"></canvas>
            <div class="cartridge-controls">
              <div class="cartridge-pad">
                <button type="button" class="pad-btn" id="detailPadLeft">Left</button>
                <button type="button" class="pad-btn" id="detailPadRight">Right</button>
                <button type="button" class="pad-btn" id="detailPadJump">Jump</button>
                <button type="button" class="pad-btn" id="detailPadReset">Reset</button>
              </div>
              <span class="cartridge-hint">A / D + Space or Arrows</span>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (project.labType === "gallery" && Array.isArray(project.screenshots) && project.screenshots.length > 0) {
    const captions = [
      "01 · Channel Dashboard & 48h IST Cadence Progress",
      "02 · Read-Only External SSD Video & Companion Scanner",
      "03 · Cryptographic SHA-256 Approval & Mutation Lock Gate",
      "04 · 4 MB Resumable YouTube Chunk Queue & Scheduler"
    ];
    return `
      <section class="studio-section" id="lab">
        <div class="wrap">
          <div class="section-head">
            <div>
              <h2>Verified Application Captures</h2>
              <p>Inspect all four captured views from the live Python desktop pipeline.</p>
            </div>
          </div>
          <div class="detail-gallery-shell">
            <div class="detail-gallery-stage">
              <img id="galleryActiveImg" src="${esc(resolveMediaPath(project.screenshots[0]))}" alt="${esc(project.title)} active capture" />
            </div>
            <div class="detail-gallery-caption" id="galleryCaption">${esc(captions[0])}</div>
            <div class="detail-thumb-strip">
              ${project.screenshots
                .map(
                  (src, idx) => `
                  <button
                    type="button"
                    class="detail-thumb-btn ${idx === 0 ? "active" : ""}"
                    data-shot-src="${esc(resolveMediaPath(src))}"
                    data-shot-caption="${esc(captions[idx] || `View 0${idx + 1}`)}"
                  >
                    <img src="${esc(resolveMediaPath(src))}" alt="Screen ${idx + 1}" />
                    <span>View 0${idx + 1}</span>
                  </button>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (project.labType === "ananta-reader") {
    return `
      <section class="studio-section" id="lab">
        <div class="wrap">
          <div class="section-head">
            <div>
              <h2>Astimost Mill Story Archive</h2>
              <p>Curated Season 01 chapter logs preserved inside the ANANTA manuscript archive.</p>
            </div>
          </div>
          <div class="detail-gallery-shell">
            <div class="filter-dock" id="anantaChapterTabs" style="margin-bottom: 20px;">
              ${ANANTA_CHAPTERS.map(
                (ch, idx) =>
                  `<button type="button" class="filter-tab ${idx === 0 ? "active" : ""}" data-ch-idx="${idx}">${esc(ch.tab)}</button>`
              ).join("")}
            </div>
            <div class="detail-lore-panel" id="anantaLorePanel">
              <div class="drawer-block-label">${esc(ANANTA_CHAPTERS[0].meta)}</div>
              <h3 class="detail-lore-title">${esc(ANANTA_CHAPTERS[0].title)}</h3>
              <p class="detail-lore-copy">${esc(ANANTA_CHAPTERS[0].text)}</p>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (project.labType === "keystroke-lab") {
    return `
      <section class="studio-section" id="lab">
        <div class="wrap">
          <div class="section-head">
            <div>
              <h2>Live Dwell &amp; Flight Timing Tester</h2>
              <p>Type a phrase below to capture real-time hold duration (dwell ms) and key-to-key flight intervals.</p>
            </div>
          </div>
          <div class="detail-gallery-shell">
            <div class="field-group" style="margin-bottom: 16px;">
              <label class="field-label" for="rhythmInput">Sample Passphrase Input</label>
              <input id="rhythmInput" class="studio-input" type="text" placeholder="Type passphrase steadily to measure timing..." autocomplete="off" />
            </div>
            <div class="detail-flat-grid" id="rhythmStatsGrid">
              <div class="detail-flat-cell">
                <div class="detail-metric-val" id="statKeyCount">0</div>
                <div class="detail-metric-lbl">Keys Measured</div>
              </div>
              <div class="detail-flat-cell">
                <div class="detail-metric-val" id="statAvgHold">0 ms</div>
                <div class="detail-metric-lbl">Mean Dwell (Hold)</div>
              </div>
              <div class="detail-flat-cell">
                <div class="detail-metric-val" id="statAvgFlight">0 ms</div>
                <div class="detail-metric-lbl">Mean Flight Latency</div>
              </div>
            </div>
            <div style="margin-top: 16px; display: flex; justify-content: flex-end;">
              <button type="button" class="btn btn-ghost btn-sm" id="rhythmResetBtn">Clear Timing Samples</button>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  if (project.labType === "color-harmony") {
    return `
      <section class="studio-section" id="lab">
        <div class="wrap">
          <div class="section-head">
            <div>
              <h2>Wardrobe Color Harmony Solver</h2>
              <p>Explore the Flutter domain engine's three color theory pairing strategies.</p>
            </div>
            <div class="filter-dock" id="harmonyTabs">
              <button type="button" class="filter-tab active" data-harmony="complementary">Complementary</button>
              <button type="button" class="filter-tab" data-harmony="analogous">Analogous</button>
              <button type="button" class="filter-tab" data-harmony="triadic">Triadic</button>
            </div>
          </div>
          <div class="detail-gallery-shell" id="harmonyPanel"></div>
        </div>
      </section>
    `;
  }

  return "";
}

function wireInteractiveBench(project) {
  if (project.labType === "platformer-2d") {
    initDetailMiniCanvas();
  }

  if (project.labType === "gallery") {
    const mainImg = document.getElementById("galleryActiveImg");
    const captionEl = document.getElementById("galleryCaption");
    document.querySelectorAll(".detail-thumb-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (mainImg) mainImg.src = btn.dataset.shotSrc || "";
        if (captionEl) captionEl.textContent = btn.dataset.shotCaption || "";
        document.querySelectorAll(".detail-thumb-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
      });
    });
  }

  if (project.labType === "ananta-reader") {
    const panel = document.getElementById("anantaLorePanel");
    document.querySelectorAll("#anantaChapterTabs .filter-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ch = ANANTA_CHAPTERS[Number(btn.dataset.chIdx || 0)];
        if (!ch || !panel) return;
        document.querySelectorAll("#anantaChapterTabs .filter-tab").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        panel.innerHTML = `
          <div class="drawer-block-label">${esc(ch.meta)}</div>
          <h3 class="detail-lore-title">${esc(ch.title)}</h3>
          <p class="detail-lore-copy">${esc(ch.text)}</p>
        `;
      });
    });
  }

  if (project.labType === "keystroke-lab") {
    const input = document.getElementById("rhythmInput");
    const countEl = document.getElementById("statKeyCount");
    const holdEl = document.getElementById("statAvgHold");
    const flightEl = document.getElementById("statAvgFlight");
    const resetBtn = document.getElementById("rhythmResetBtn");

    let holds = [];
    let flights = [];
    const activeDown = new Map();
    let lastUp = null;

    const updateView = () => {
      const avgH = holds.length ? Math.round(holds.reduce((a, b) => a + b, 0) / holds.length) : 0;
      const avgF = flights.length ? Math.round(flights.reduce((a, b) => a + b, 0) / flights.length) : 0;
      if (countEl) countEl.textContent = String(holds.length);
      if (holdEl) holdEl.textContent = `${avgH} ms`;
      if (flightEl) flightEl.textContent = `${avgF} ms`;
    };

    input?.addEventListener("keydown", (e) => {
      if (e.repeat || ["Backspace", "Shift", "Control", "Alt", "Tab"].includes(e.key)) return;
      const now = performance.now();
      if (!activeDown.has(e.code)) {
        activeDown.set(e.code, now);
        if (lastUp !== null) {
          flights.push(Math.max(0, Math.round(now - lastUp)));
        }
      }
    });

    input?.addEventListener("keyup", (e) => {
      const down = activeDown.get(e.code);
      if (down !== undefined) {
        const now = performance.now();
        holds.push(Math.max(10, Math.round(now - down)));
        activeDown.delete(e.code);
        lastUp = now;
        updateView();
      }
    });

    resetBtn?.addEventListener("click", () => {
      holds = [];
      flights = [];
      activeDown.clear();
      lastUp = null;
      if (input) input.value = "";
      updateView();
    });
  }

  if (project.labType === "color-harmony") {
    const panel = document.getElementById("harmonyPanel");
    const rules = {
      complementary: {
        rule: "COMPLEMENTARY CONTRAST // 180 DEG WHEEL",
        summary: "Pairs crisp warm neutral tops with cool slate denim or olive utility bottoms for balanced high-contrast smart-casual outfits.",
        items: [
          { slot: "Outerwear", name: "Charcoal Overshirt", hex: "#26282e" },
          { slot: "Inner Tee", name: "Warm Cream Knit", hex: "#e6dfd3" },
          { slot: "Bottoms", name: "Rust Clay Chino", hex: "#c75d38" }
        ]
      },
      analogous: {
        rule: "ANALOGOUS GRADIENT // 30 DEG ADJACENT",
        summary: "Harmonizes neighboring earth and sage hues when user preference sets prioritize clean monotone layering.",
        items: [
          { slot: "Overshirt", name: "Olive Twill Jacket", hex: "#545d46" },
          { slot: "Layer", name: "Sandstone Henley", hex: "#c4b293" },
          { slot: "Footwear", name: "Espresso Chelsea", hex: "#3d2c22" }
        ]
      },
      triadic: {
        rule: "TRIADIC EQUILIBRIUM // 120 DEG SPACING",
        summary: "Balances saturated primary statement pieces against muted base garments during clear daylight weather windows.",
        items: [
          { slot: "Outerwear", name: "Navy Utility Coat", hex: "#1f2e47" },
          { slot: "Accent", name: "Ochre Corduroy", hex: "#cc8e35" },
          { slot: "Base", name: "Graphite Selvedge", hex: "#232327" }
        ]
      }
    };

    const draw = (mode) => {
      const r = rules[mode] || rules.complementary;
      if (!panel) return;
      panel.innerHTML = `
        <div class="drawer-block-label">${esc(r.rule)}</div>
        <p style="color: var(--ink-soft); margin-bottom: 16px;">${esc(r.summary)}</p>
        <div class="detail-flat-grid">
          ${r.items
            .map(
              (item) => `
              <div class="detail-flat-cell">
                <div style="width: 32px; height: 32px; border-radius: 8px; background-color: ${esc(item.hex)}; border: 1px solid var(--border-bright); margin-bottom: 8px;"></div>
                <div class="detail-metric-val" style="font-size: 1rem;">${esc(item.name)}</div>
                <div class="detail-metric-lbl">${esc(item.slot)} · ${esc(item.hex)}</div>
              </div>`
            )
            .join("")}
        </div>
      `;
    };

    draw("complementary");
    document.querySelectorAll("#harmonyTabs .filter-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#harmonyTabs .filter-tab").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        draw(btn.dataset.harmony);
      });
    });
  }
}

function initDetailMiniCanvas() {
  const canvas = document.getElementById("detailPlayCanvas");
  const stateLabel = document.getElementById("detailCanvasState");
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext("2d");
  const css = getComputedStyle(document.documentElement);
  const colBg = css.getPropertyValue("--bg-studio").trim() || "#111111";
  const colGrid = css.getPropertyValue("--border-crisp").trim() || "#2a2a2a";
  const colSlab = css.getPropertyValue("--surface-raised").trim() || "#1d1d20";
  const colOrange = css.getPropertyValue("--accent-orange").trim() || "#ff5500";
  const colWhite = css.getPropertyValue("--ink-primary").trim() || "#eaeaea";

  const platforms = [
    { x: 24, y: 232, w: 185, h: 16 },
    { x: 245, y: 186, w: 145, h: 16 },
    { x: 425, y: 142, w: 145, h: 16 },
    { x: 595, y: 102, w: 135, h: 16 }
  ];

  const p = { x: 80, y: 196, w: 20, h: 32, vx: 0, vy: 0, grounded: false, trail: [] };
  let coyote = 0;
  let buffer = 0;
  const input = { left: false, right: false };

  const triggerJump = () => { buffer = 150; };
  const reset = () => { Object.assign(p, { x: 80, y: 196, vx: 0, vy: 0, grounded: false, trail: [] }); coyote = 0; buffer = 0; };

  const bindHold = (id, key) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("pointerdown", () => { input[key] = true; });
    el.addEventListener("pointerup", () => { input[key] = false; });
    el.addEventListener("pointerleave", () => { input[key] = false; });
  };
  bindHold("detailPadLeft", "left");
  bindHold("detailPadRight", "right");
  document.getElementById("detailPadJump")?.addEventListener("click", triggerJump);
  document.getElementById("detailPadReset")?.addEventListener("click", reset);

  window.addEventListener("keydown", (e) => {
    if (document.activeElement && ["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
    if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = true;
    if (e.code === "ArrowRight" || e.code === "KeyD") input.right = true;
    if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
      if (document.activeElement?.tagName !== "BUTTON" && document.activeElement?.tagName !== "A") {
        if (e.code === "Space") e.preventDefault();
        triggerJump();
      }
    }
  });
  window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft" || e.code === "KeyA") input.left = false;
    if (e.code === "ArrowRight" || e.code === "KeyD") input.right = false;
  });

  let isVisible = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      isVisible = entries[0] ? entries[0].isIntersecting : true;
    }).observe(canvas);
  }

  let prev = performance.now();
  function tick(now) {
    const dtMs = Math.min(34, now - prev);
    const dt = dtMs / 1000;
    prev = now;

    if (isVisible && !document.hidden) {
      const move = (input.right ? 1 : 0) - (input.left ? 1 : 0);
      p.vx = move * 225;
      p.vy += 1100 * dt;
      p.x += p.vx * dt;
      if (p.x < 10) p.x = 10;
      if (p.x > canvas.width - p.w - 10) p.x = canvas.width - p.w - 10;

      const prevBottom = p.y + p.h;
      p.y += p.vy * dt;
      p.grounded = false;

      for (const pf of platforms) {
        if (p.vy >= 0 && p.x + p.w > pf.x && p.x < pf.x + pf.w && prevBottom <= pf.y + 8 && p.y + p.h >= pf.y) {
          p.y = pf.y - p.h;
          p.vy = 0;
          p.grounded = true;
          break;
        }
      }

      coyote = p.grounded ? 100 : Math.max(0, coyote - dtMs);
      buffer = Math.max(0, buffer - dtMs);

      if (buffer > 0 && coyote > 0) {
        p.vy = -440;
        p.grounded = false;
        coyote = 0;
        buffer = 0;
      }

      if (p.y > canvas.height + 24) reset();

      if (Math.abs(p.vx) > 5 || !p.grounded) {
        p.trail.push({ x: p.x + p.w / 2, y: p.y + 8, a: 1 });
        if (p.trail.length > 7) p.trail.shift();
      }
      p.trail.forEach((t) => { t.a *= 0.85; });

      const st = !p.grounded ? (p.vy < 0 ? "JUMP" : "FALL") : Math.abs(p.vx) > 5 ? "RUN" : "IDLE";
      if (stateLabel) stateLabel.textContent = `${st} · 60 FPS`;

      ctx.fillStyle = colBg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = colGrid;
      ctx.lineWidth = 1;
      for (let gx = 40; gx < canvas.width; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, canvas.height);
        ctx.stroke();
      }

      for (const pf of platforms) {
        ctx.fillStyle = colSlab;
        ctx.fillRect(pf.x, pf.y, pf.w, pf.h);
        ctx.fillStyle = colOrange;
        ctx.fillRect(pf.x, pf.y, pf.w, 2);
      }

      for (const t of p.trail) {
        ctx.globalAlpha = t.a * 0.5;
        ctx.fillStyle = colOrange;
        ctx.fillRect(t.x - 4, t.y - 3, 8, 6);
      }
      ctx.globalAlpha = 1;

      ctx.fillStyle = colWhite;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.w, p.h);
      ctx.fillStyle = colOrange;
      ctx.fillRect(Math.round(p.x), Math.round(p.y) + 5, p.w, 5);
    }
    window.requestAnimationFrame(tick);
  }
  window.requestAnimationFrame(tick);
}

function renderProjectDetailPage(data) {
  const root = document.getElementById("projectPageRoot");
  if (!root || !data || !Array.isArray(data.projects)) return;

  const { profile, projects } = data;
  const reqId = getProjectIdFromUrl();
  let idx = projects.findIndex((item) => item.id === reqId);
  if (idx === -1) idx = 0;

  const p = projects[idx];
  const prevP = projects[(idx - 1 + projects.length) % projects.length];
  const nextP = projects[(idx + 1) % projects.length];

  document.title = `${p.title} | ${profile.handle}`;
  const isPlayInternal = p.playUrl && p.playUrl.startsWith("#");
  const hasLab = Boolean(p.labType && p.labType !== "specs");

  root.innerHTML = `
    <div class="studio-shell">
      <header class="site-header">
        <div class="wrap">
          <a href="../#projects" class="brand-mark" style="display: inline-flex; align-items: center; gap: 8px;">
            ${iconSvg("arrowLeft", 16)}
            <span>${esc(profile.handle)}</span>
          </a>

          <nav class="nav-pill-dock" id="detailNav" aria-label="Project navigation">
            <a href="../#projects">All Projects</a>
            <a href="#overview" class="active"><span class="nav-dot" aria-hidden="true"></span><span>Overview</span></a>
            <a href="#breakdown">4-Block Specs</a>
            ${hasLab ? `<a href="#lab">Interactive Lab</a>` : ""}
          </nav>

          <div class="header-cta-group">
            ${
              p.repoUrl
                ? `<a href="${esc(p.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">
                    ${iconSvg("code", 15)}
                    <span>Repo</span>
                  </a>`
                : ""
            }
            <button type="button" class="menu-toggle" id="detailMenuToggle" aria-label="Toggle menu" aria-expanded="false" aria-controls="detailNav">
              ${iconSvg("menu", 20)}
            </button>
          </div>
        </div>
      </header>

      <main id="projectMain">
        <section class="detail-hero-band" id="overview">
          <div class="wrap">
            <div class="detail-crumb-row">
              <a href="../#projects" class="detail-back-link">
                ${iconSvg("arrowLeft", 14)}
                <span>Back to Portfolio Grid</span>
              </a>
              <span class="card-cat-tag" style="position: static;">CATEGORY // ${esc(p.category)}</span>
            </div>

            <div class="detail-hero-grid">
              <div class="detail-hero-copy">
                <h1 class="detail-title">${esc(p.title)}</h1>
                <p class="detail-hook">${esc(p.hook)}</p>

                <div class="stack-row" style="margin-bottom: 24px;">
                  ${(p.stack || []).map((t) => `<span class="stack-chip">${esc(t)}</span>`).join("")}
                </div>

                <div class="hero-cta-row">
                  ${
                    p.playUrl
                      ? `<a href="${esc(p.playUrl)}" ${isPlayInternal ? "" : 'target="_blank" rel="noopener noreferrer"'} class="btn btn-primary">
                          ${iconSvg("play", 16)}
                          <span>${p.category === "2D" || p.category === "3D" ? "Launch Playable Build" : "Open Live Build"}</span>
                        </a>`
                      : ""
                  }
                  ${
                    p.repoUrl
                      ? `<a href="${esc(p.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">
                          ${iconSvg("code", 16)}
                          <span>View Source Repository</span>
                        </a>`
                      : ""
                  }
                </div>
              </div>

              <div class="detail-hero-media">
                <img src="${esc(resolveMediaPath(p.previewGif))}" alt="${esc(p.title)} showcase preview" />
              </div>
            </div>

            ${
              Array.isArray(p.metrics) && p.metrics.length > 0
                ? `<div class="detail-metrics-grid" style="margin-top: 32px;">
                    ${p.metrics
                      .map(
                        (m) => `
                        <div class="detail-metric-card">
                          <div class="detail-metric-val">${esc(m.val)}</div>
                          <div class="detail-metric-lbl">${esc(m.lbl)}</div>
                        </div>`
                      )
                      .join("")}
                  </div>`
                : ""
            }
          </div>
        </section>

        <!-- FIXED 4-BLOCK TECHNICAL BREAKDOWN -->
        <section class="studio-section" id="breakdown">
          <div class="wrap">
            <div class="section-head">
              <div>
                <h2>Engineering Breakdown</h2>
                <p>Four-part summary of architecture, role, problem solved, and build links.</p>
              </div>
            </div>

            <div class="detail-four-grid">
              <article class="detail-block-card">
                <div class="drawer-block-label">01 // WHAT IT IS</div>
                <p>${esc(p.whatItIs || p.hook)}</p>
                ${
                  Array.isArray(p.highlights) && p.highlights.length > 0
                    ? `<ul class="detail-highlight-list">
                        ${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}
                      </ul>`
                    : ""
                }
              </article>

              <article class="detail-block-card">
                <div class="drawer-block-label">02 // MY ROLE &amp; TECH STACK</div>
                <p style="margin-bottom: 16px;">${esc(p.role || "Creator, Architect & Developer")}</p>
                <div class="stack-row" style="margin-bottom: 0;">
                  ${(p.stack || []).map((t) => `<span class="stack-chip">${esc(t)}</span>`).join("")}
                </div>
              </article>

              <article class="detail-block-card">
                <div class="drawer-block-label">03 // HARDEST BUG &amp; DESIGN FIX</div>
                <p>${esc(p.devNote)}</p>
              </article>

              <article class="detail-block-card">
                <div class="drawer-block-label">04 // PLAYABLE LINK / CONTROLS &amp; REPO</div>
                <p style="margin-bottom: 16px;">${esc(p.controls || "Source inspection and interactive links below.")}</p>
                <div class="drawer-actions">
                  ${
                    p.playUrl
                      ? `<a href="${esc(p.playUrl)}" ${isPlayInternal ? "" : 'target="_blank" rel="noopener noreferrer"'} class="btn btn-primary btn-sm">
                          ${iconSvg("play", 15)}
                          <span>Play / Open</span>
                        </a>`
                      : ""
                  }
                  ${
                    p.repoUrl
                      ? `<a href="${esc(p.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">
                          ${iconSvg("code", 15)}
                          <span>Source Repo</span>
                        </a>`
                      : ""
                  }
                </div>
              </article>
            </div>
          </div>
        </section>

        ${renderInteractiveBench(p)}

        <!-- PREVIOUS / NEXT BUILD NAVIGATION -->
        <section class="studio-section">
          <div class="wrap">
            <div class="detail-pager">
              <a href="?id=${esc(prevP.id)}" class="btn btn-ghost">
                ${iconSvg("arrowLeft", 16)}
                <span>Prev: ${esc(prevP.title)}</span>
              </a>
              <a href="../#projects" class="btn btn-primary">
                <span>All Projects</span>
              </a>
              <a href="?id=${esc(nextP.id)}" class="btn btn-ghost">
                <span>Next: ${esc(nextP.title)}</span>
                ${iconSvg("arrowRight", 16)}
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer class="site-footer">
        <div class="wrap">
          <div class="footer-bottom" style="padding-top: 0; border-top: none;">
            <span>${esc(profile.handle)} · Indie Game Dev &amp; AI Systems</span>
            <span>${esc(profile.email)}</span>
          </div>
        </div>
      </footer>
    </div>
  `;

  // Mobile menu wiring
  const nav = document.getElementById("detailNav");
  const toggle = document.getElementById("detailMenuToggle");
  if (nav && toggle) {
    toggle.addEventListener("click", () => {
      const on = !nav.classList.contains("open");
      nav.classList.toggle("open", on);
      toggle.setAttribute("aria-expanded", on ? "true" : "false");
      toggle.innerHTML = iconSvg(on ? "close" : "menu", 20);
    });
  }

  wireInteractiveBench(p);
}

async function bootProjectPage() {
  const initial = getInitialData();
  renderProjectDetailPage(initial.data);

  if (!initial.fromDraft) {
    const remote = await fetchRemoteData();
    if (remote && JSON.stringify(remote) !== JSON.stringify(initial.data)) {
      renderProjectDetailPage(remote);
    }
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootProjectPage);
} else {
  bootProjectPage();
}
