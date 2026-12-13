/**
 * Hiten Solanki — Dark Studio / Indie Cartridge Portfolio
 * Loads single source of truth from data/projects.json (+ optional Firestore / localStorage /admin draft),
 * runs playable 2D hero canvas, hover-animated showcase cards, links to dedicated project pages, and GitHub REST auto-freshness.
 */

const iconSvg = (name, size = 18) => {
  const paths = {
    arrowRight: `<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>`,
    close: `<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`,
    copy: `<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`,
    play: `<polygon points="6 4 20 12 6 20 6 4"/>`,
    code: `<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>`,
    menu: `<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>`,
    terminal: `<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>`,
    award: `<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>`,
    cpu: `<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/>`,
    youtube: `<path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>`
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ""}</svg>`;
};

const esc = (s) =>
  String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const CATEGORY_TABS = [
  { id: "all", label: "All" },
  { id: "Games", label: "Games" },
  { id: "Apps & AI", label: "Apps & AI" },
  { id: "IoT & Security", label: "IoT & Security" },
  { id: "Story", label: "Story" }
];

let appState = null;
let toastTimer = null;

// ============================================================
// DATA LOADER (Sync instant boot + background JSON / Firestore check)
// ============================================================
function getInitialPortfolioData() {
  try {
    const draftRaw = window.localStorage.getItem("hiten_portfolio_draft");
    if (draftRaw) {
      const parsed = JSON.parse(draftRaw);
      if (parsed && Array.isArray(parsed.projects)) {
        return { data: parsed, fromDraft: true };
      }
    }
  } catch {
    /* ignore storage issues */
  }
  return { data: window.FALLBACK_PORTFOLIO_DATA, fromDraft: false };
}

async function fetchRemotePortfolioData() {
  let data = null;
  try {
    const res = await fetch("./data/projects.json?v=11.0", { cache: "no-store" });
    if (res.ok) {
      data = await res.json();
    }
  } catch {
    /* offline or file:// fallback handled seamlessly */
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
      /* gracefully keep JSON file data */
    }
  }

  return data;
}

// ============================================================
// UI RENDERING
// ============================================================
function renderPortfolioShell() {
  const root = document.getElementById("root");
  if (!root || !appState) return;

  const { profile, projects } = appState;

  root.innerHTML = `
    <div class="studio-shell">
      <header class="site-header">
        <div class="wrap">
          <a href="#top" class="brand-mark">${esc(profile.handle)}</a>

          <nav class="nav-pill-dock" id="mainNav" aria-label="Primary navigation">
            <a href="#games-anchor" class="active" data-nav="games">
              <span class="nav-dot" aria-hidden="true"></span>
              <span>Games</span>
            </a>
            <a href="#projects" data-nav="projects">Projects</a>
            <a href="#track-record" data-nav="track">Skills &amp; Channels</a>
            <a href="#contact" data-nav="contact">Contact</a>
          </nav>

          <div class="header-cta-group">
            <a href="${esc(profile.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">
              ${iconSvg("code", 15)}
              <span>GitHub</span>
            </a>
            <button
              type="button"
              class="menu-toggle"
              id="menuToggle"
              aria-label="Toggle menu"
              aria-expanded="false"
              aria-controls="mainNav"
            >
              ${iconSvg("menu", 20)}
            </button>
          </div>
        </div>
      </header>

      <main id="main-content">
        <!-- HERO: TIDEWELL-INSPIRED FLUTED BACKDROP + 60/40 PLAYABLE CARTRIDGE -->
        <section class="hero-fluted-stage" id="top">
          <canvas class="hero-flute-canvas" id="heroFluteCanvas" aria-hidden="true"></canvas>
          <div class="wrap">
            <div class="hero-split">
              <div class="hero-left">
                <div class="status-badge">
                  <span class="status-dot" aria-hidden="true"></span>
                  <span>Building: ${esc(profile.statusProject)}</span>
                </div>

                <h1 class="hero-headline">${esc(profile.fullName)}</h1>
                <p class="hero-subline">
                  ${esc(profile.headline)}
                </p>

                <div class="hero-cta-row">
                  <a href="#projects" class="btn btn-primary" id="playMyGamesBtn">
                    ${iconSvg("play", 16)}
                    <span>Play My Games</span>
                  </a>
                  <a href="${esc(profile.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">
                    ${iconSvg("code", 16)}
                    <span>GitHub</span>
                  </a>
                </div>
              </div>

              <!-- Right 40%: Live Playable Godot 2D Mini-Canvas -->
              <div class="hero-cartridge" id="heroPlayCartridge">
                <div class="cartridge-topbar">
                  <span class="cartridge-label">NEW-GAME.GODOT · 2D</span>
                  <span id="heroCanvasState">IDLE · 0/30 COINS</span>
                </div>
                <canvas
                  class="hero-canvas"
                  id="heroPlayCanvas"
                  width="480"
                  height="224"
                  aria-label="Playable Godot 4.7 Knight 2D Platformer canvas"
                ></canvas>
                <div class="cartridge-controls">
                  <div class="cartridge-pad">
                    <button type="button" class="pad-btn" id="heroPadLeft">Left</button>
                    <button type="button" class="pad-btn" id="heroPadRight">Right</button>
                    <button type="button" class="pad-btn" id="heroPadJump">Jump</button>
                    <button type="button" class="pad-btn" id="heroPadReset">Reset</button>
                    <button type="button" class="pad-btn" id="heroPadSound" aria-pressed="false">SFX: OFF</button>
                    <button
                      type="button"
                      class="pad-btn"
                      id="heroPadFullscreen"
                      aria-pressed="false"
                      aria-label="Enter fullscreen mode"
                    >
                      Fullscreen
                    </button>
                  </div>
                  <span class="cartridge-hint">A/D + Space</span>
                </div>
              </div>
            </div>

            <!-- Compact Bottom Hero Focus Strip -->
            <div class="hero-horizon-strip" aria-label="Core studio focus">
              <div class="horizon-item">
                <span class="horizon-icon">${iconSvg("cpu", 18)}</span>
                <div>
                  <div class="horizon-title">AI Prompting &amp; Workflows</div>
                  <div class="horizon-sub">Prompt Engineering &amp; LLM Tooling</div>
                </div>
              </div>
              <div class="horizon-item">
                <span class="horizon-icon">${iconSvg("award", 18)}</span>
                <div>
                  <div class="horizon-title">Godot 2D &amp; 3D Game Dev</div>
                  <div class="horizon-sub">Playable Levels &amp; Worldbuilding</div>
                </div>
              </div>
              <div class="horizon-item">
                <span class="horizon-icon">${iconSvg("terminal", 18)}</span>
                <div>
                  <div class="horizon-title">Python &amp; IoT Security</div>
                  <div class="horizon-sub">Keystroke Biometrics &amp; Embedded Builds</div>
                </div>
              </div>
              <div class="horizon-item">
                <span class="horizon-icon">${iconSvg("youtube", 18)}</span>
                <div>
                  <div class="horizon-title">Hituchamps &amp; ANANTA</div>
                  <div class="horizon-sub">Devlogs, Video Tools &amp; Sci-Fi Fiction</div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- INTERACTIVE SHOWCASE GRID -->
        <section class="section" id="projects">
          <span id="games-anchor"></span>
          <div class="wrap">
            <div class="section-header-bar">
              <div>
                <h2 class="section-title">Projects, Systems &amp; Worlds</h2>
                <p class="section-sub">Each card links directly to a dedicated project experience; real captures appear where uploaded, and neutral slots mark upcoming media.</p>
              </div>

              <div class="filter-dock" id="filterBar" role="group" aria-label="Filter projects">
                ${CATEGORY_TABS.map(
                  (t, idx) => `
                  <button
                    type="button"
                    class="filter-tab ${idx === 0 ? "active" : ""}"
                    data-filter="${esc(t.id)}"
                    aria-pressed="${idx === 0 ? "true" : "false"}"
                  >
                    ${esc(t.label)}
                  </button>
                `
                ).join("")}
              </div>
            </div>

            <div class="showcase-grid" id="showcaseGrid"></div>
          </div>
        </section>

        <!-- CORE STRENGTHS & CHANNELS (COMPACT LIST, NO SKILL BARS) -->
        <section class="section" id="track-record">
          <div class="wrap">
            <div class="section-header-bar">
              <div>
                <h2 class="section-title">Capabilities &amp; Live Activity</h2>
                <p class="section-sub">Core development strengths, creative channels, and recent public commits.</p>
              </div>
            </div>

            <div class="track-grid">
              <div>
                <div class="track-group">
                  <div class="track-group-heading">01 // CORE SKILLS &amp; WORKFLOWS</div>
                  <div class="ledger-list">
                    <div class="ledger-item">
                      <span class="ledger-primary">AI Prompting &amp; Rapid System Design</span>
                      <span class="ledger-meta">LLM Workflows</span>
                    </div>
                    <div class="ledger-item">
                      <span class="ledger-primary">Godot 2D/3D Gameplay &amp; Level Flow</span>
                      <span class="ledger-meta">GDScript · Terrain3D</span>
                    </div>
                    <div class="ledger-item">
                      <span class="ledger-primary">Keystroke Biometrics &amp; Python Desktop GUIs</span>
                      <span class="ledger-meta">Security &amp; Automation</span>
                    </div>
                    <div class="ledger-item">
                      <span class="ledger-primary">Embedded IoT Sensor &amp; Actuator Systems</span>
                      <span class="ledger-meta">Arduino Nano · C++</span>
                    </div>
                  </div>
                </div>

                <div class="track-group">
                  <div class="track-group-heading">02 // CHANNELS &amp; UNIVERSE</div>
                  <div class="ledger-list">
                    <div class="ledger-item">
                      <a href="${esc(profile.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="ledger-primary">Hituchamps YouTube Channel</a>
                      <span class="ledger-meta">Gaming &amp; Devlogs</span>
                    </div>
                    <div class="ledger-item">
                      <a href="projects/ananta/" class="ledger-primary">ANANTA — The Eternal of Love</a>
                      <span class="ledger-meta">Original Sci-Fi</span>
                    </div>
                    <div class="ledger-item">
                      <span class="ledger-primary">Dedicated Full Resume Page</span>
                      <span class="ledger-meta">Separate Page Planned</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Auto-Freshness: GitHub REST API -->
              <aside class="github-box" aria-label="Latest GitHub repository activity">
                <div class="github-box-head">
                  <h3>GitHub Activity Feed</h3>
                  <span class="ledger-meta">@${esc(profile.githubUsername)}</span>
                </div>
                <div id="githubFeed">
                  <div class="repo-meta-line">Syncing latest public commits via GitHub REST API...</div>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <!-- MINIMAL FOOTER -->
      <footer class="site-footer" id="contact">
        <div class="wrap">
          <div class="footer-top">
            <div class="footer-copy">
              <h2>Direct Contact &amp; Source Links</h2>
              <p>Reach out for game design, 3D modeling, embedded IoT, or systems engineering work.</p>
            </div>

            <div class="footer-actions">
              <button type="button" class="btn btn-primary" id="copyEmailBtn">
                ${iconSvg("copy", 16)}
                <span>Copy Email</span>
              </button>
              <a href="${esc(profile.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">
                ${iconSvg("code", 16)}
                <span>GitHub</span>
              </a>
              <a href="${esc(profile.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">
                ${iconSvg("youtube", 16)}
                <span>YouTube</span>
              </a>
            </div>
          </div>

          <div class="footer-bottom">
            <span>${esc(profile.handle)} · Indie Game Dev &amp; AI Systems</span>
            <span>${esc(profile.email)}</span>
          </div>
        </div>
      </footer>

      <!-- TOAST -->
      <div class="studio-toast" id="studioToast" role="status" aria-live="polite">Email copied!</div>
    </div>
  `;

  renderShowcase("all");
  wireEvents();
  initHeroFluteBackdrop();
  initHeroMiniCanvas();
  fetchGithubActivity(profile.githubUsername, profile.githubUrl);
}

async function bootApp() {
  const initial = getInitialPortfolioData();
  appState = initial.data;
  renderPortfolioShell();

  if (!initial.fromDraft) {
    const remote = await fetchRemotePortfolioData();
    if (remote && JSON.stringify(remote) !== JSON.stringify(appState)) {
      appState = remote;
      renderPortfolioShell();
    }
  }
}

// ============================================================
// FILTERABLE SHOWCASE GRID + HOVER ANIMATION LOOP
// ============================================================
function matchesFilter(project, filterId) {
  if (filterId === "all") return true;
  return project.category === filterId;
}

function getPlaceholderSvgArt(kind) {
  switch (kind) {
    case "godot":
      return `<svg class="ph-schematic" viewBox="0 0 320 140" fill="none" aria-hidden="true">
        <path d="M20 112 Q80 56 144 92 T296 48" stroke="currentColor" stroke-width="1.25" stroke-dasharray="4 4"/>
        <rect x="64" y="62" width="44" height="36" rx="2" stroke="currentColor" stroke-width="1.25"/>
        <polygon points="184,84 218,38 252,84" stroke="currentColor" stroke-width="1.25"/>
        <line x1="16" y1="118" x2="304" y2="118" stroke="currentColor" stroke-width="1" stroke-opacity="0.4"/>
      </svg>`;
    case "wardrobe":
      return `<svg class="ph-schematic" viewBox="0 0 320 140" fill="none" aria-hidden="true">
        <rect x="44" y="24" width="68" height="92" rx="6" stroke="currentColor" stroke-width="1.25"/>
        <rect x="126" y="24" width="68" height="42" rx="6" stroke="currentColor" stroke-width="1.25"/>
        <rect x="126" y="74" width="68" height="42" rx="6" stroke="currentColor" stroke-width="1.25"/>
        <circle cx="242" cy="70" r="34" stroke="currentColor" stroke-width="1.25" stroke-dasharray="4 4"/>
        <circle cx="242" cy="70" r="10" stroke="currentColor" stroke-width="1.25"/>
      </svg>`;
    case "security":
      return `<svg class="ph-schematic" viewBox="0 0 320 140" fill="none" aria-hidden="true">
        <polyline points="20,90 56,90 70,42 88,104 106,62 128,90 172,90 186,34 204,108 224,66 244,90 300,90" stroke="currentColor" stroke-width="1.4"/>
        <line x1="20" y1="52" x2="300" y2="52" stroke="currentColor" stroke-width="1" stroke-dasharray="3 4" stroke-opacity="0.45"/>
      </svg>`;
    case "ananta":
      return `<svg class="ph-schematic" viewBox="0 0 320 140" fill="none" aria-hidden="true">
        <circle cx="160" cy="70" r="46" stroke="currentColor" stroke-width="1.25"/>
        <circle cx="160" cy="70" r="30" stroke="currentColor" stroke-width="1" stroke-dasharray="4 3"/>
        <line x1="160" y1="14" x2="160" y2="126" stroke="currentColor" stroke-width="1" stroke-opacity="0.45"/>
        <line x1="94" y1="70" x2="226" y2="70" stroke="currentColor" stroke-width="1" stroke-opacity="0.45"/>
      </svg>`;
    default:
      return `<svg class="ph-schematic" viewBox="0 0 320 140" fill="none" aria-hidden="true">
        <rect x="48" y="28" width="224" height="84" rx="4" stroke="currentColor" stroke-width="1.25" stroke-dasharray="5 4"/>
      </svg>`;
  }
}

function renderShowcase(filterId = "all", useFlip = false) {
  const grid = document.getElementById("showcaseGrid");
  if (!grid || !appState) return;

  const canAnimate = useFlip && !prefersReducedMotion() && typeof Element.prototype.animate === "function";
  const prevBoxes = new Map();
  if (canAnimate) {
    grid.querySelectorAll(".project-card").forEach((el) => prevBoxes.set(el.dataset.id, el.getBoundingClientRect()));
  }

  const list = appState.projects.filter((p) => matchesFilter(p, filterId));

  grid.innerHTML = list
    .map((p) => {
      const pageHref = p.route ? esc(p.route) : `project/?id=${encodeURIComponent(p.id)}`;
      const hasRealImage = Boolean(p.previewGif);
      const hasPlay = Boolean(p.playUrl);
      const playLabel = p.id === "ananta" ? "Enter Story" : p.category === "Games" ? "Play Game" : "Interactive";
      const badgeText = hasRealImage
        ? Array.isArray(p.screenshots) && p.screenshots.length > 1
          ? `${p.screenshots.length} REAL FRAMES`
          : "REAL ASSET"
        : "MEDIA PLACEHOLDER";

      const visualInner = hasRealImage
        ? `<img
            src="${esc(p.previewGif)}"
            alt="${esc(p.title)} visual"
            class="card-media-img"
            width="640"
            height="360"
          />`
        : `<div class="card-placeholder-box" role="img" aria-label="${esc(p.placeholderTag || "Project media placeholder")}">
            ${getPlaceholderSvgArt(p.placeholderKind)}
            <div class="ph-copy-stack">
              <span class="ph-slot-tag">${esc(p.placeholderTag || "[PROJECT HERO IMAGE]")}</span>
              <span class="ph-sub">${esc(p.placeholderSub || "Visual preview pending upload")}</span>
            </div>
          </div>`;

      return `
      <article class="project-card" data-id="${esc(p.id)}" data-route="${pageHref}">
        <a href="${pageHref}" class="card-media-box" aria-label="Open ${esc(p.title)} dedicated page">
          ${visualInner}
          <span class="card-cat-tag">${esc(p.categoryTag || p.category)}</span>
          <span class="card-hover-flag">${badgeText}</span>
        </a>

        <div class="card-content">
          <h3 class="card-title"><a href="${pageHref}" class="card-title-link">${esc(p.title)}</a></h3>
          <p class="card-hook">${esc(p.hook)}</p>

          <div class="stack-row">
            ${(p.stack || []).slice(0, 4).map((t) => `<span class="stack-chip">${esc(t)}</span>`).join("")}
          </div>

          <div class="card-footer-actions">
            <div class="card-direct-links">
              ${
                hasPlay
                  ? `<a href="${esc(p.playUrl)}" class="btn btn-primary btn-sm card-action-link">
                      ${iconSvg("play", 14)}
                      <span>${playLabel}</span>
                    </a>`
                  : ""
              }
              ${
                p.repoUrl
                  ? `<a href="${esc(p.repoUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm card-action-link">
                      ${iconSvg("code", 14)}
                      <span>Code</span>
                    </a>`
                  : ""
              }
            </div>

            <a href="${pageHref}" class="card-inspect-btn">
              <span>${p.id === "ananta" ? "Enter Story" : "Open Page"}</span>
              ${iconSvg("arrowRight", 14)}
            </a>
          </div>
        </div>
      </article>
    `;
    })
    .join("");

  if (canAnimate) {
    grid.querySelectorAll(".project-card").forEach((card, i) => {
      const old = prevBoxes.get(card.dataset.id);
      const next = card.getBoundingClientRect();
      if (old) {
        const dx = old.left - next.left;
        const dy = old.top - next.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
          card.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "translate(0,0)" }], {
            duration: 280,
            easing: "cubic-bezier(0.16, 1, 0.3, 1)"
          });
        }
      } else {
        card.animate([{ opacity: 0.65, transform: "translateY(8px)" }, { opacity: 1, transform: "translate(0,0)" }], {
          duration: 240,
          delay: Math.min(i * 30, 120),
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "backwards"
        });
      }
    });
  }

  // Hover screenshot frame cycle for projects with multiple screenshots (hover-only animation)
  grid.querySelectorAll(".project-card").forEach((card) => {
    const p = appState.projects.find((item) => item.id === card.dataset.id);
    if (!p) return;

    if (p.screenshots && p.screenshots.length > 1 && !prefersReducedMotion()) {
      let cycleTimer = null;
      let frameIdx = 0;
      const img = card.querySelector(".card-media-img");

      card.addEventListener("mouseenter", () => {
        cycleTimer = setInterval(() => {
          frameIdx = (frameIdx + 1) % p.screenshots.length;
          if (img) img.src = p.screenshots[frameIdx];
        }, 900);
      });
      card.addEventListener("mouseleave", () => {
        if (cycleTimer) clearInterval(cycleTimer);
        cycleTimer = null;
        frameIdx = 0;
        if (img) img.src = p.previewGif;
      });
    }

    card.addEventListener("click", (e) => {
      if (e.target.closest("a")) return;
      if (window.getSelection && window.getSelection().toString().length > 0) return;
      window.location.href = p.route ? p.route : `project/?id=${encodeURIComponent(p.id)}`;
    });
  });
}

// ============================================================
// ARCHITECTURAL FLUTED STUDIO WALL (REFRACTIVE OPTICAL RIBS)
// ============================================================
function initHeroFluteBackdrop() {
  const canvas = document.getElementById("heroFluteCanvas");
  const section = document.getElementById("top");
  if (!canvas || !section || !canvas.getContext) return;

  const paint = () => {
    const w = section.clientWidth || 1280;
    const h = section.clientHeight || 680;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    const bgGrad = ctx.createLinearGradient(0, 0, w, h);
    bgGrad.addColorStop(0, "#161d28");
    bgGrad.addColorStop(0.62, "#191513");
    bgGrad.addColorStop(1, "#111111");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm backlit glow anchored behind right-center optical glass wall
    const warm = ctx.createRadialGradient(w * 0.62, h * 0.44, 16, w * 0.62, h * 0.44, Math.max(w * 0.46, 320));
    warm.addColorStop(0, "rgba(255, 85, 0, 0.22)");
    warm.addColorStop(0.55, "rgba(180, 62, 24, 0.08)");
    warm.addColorStop(1, "rgba(17, 17, 17, 0)");
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, w, h);

    // Vertical convex fluted lens columns
    const ribW = 14;
    for (let x = 0; x < w; x += ribW) {
      const g = ctx.createLinearGradient(x, 0, x + ribW, 0);
      g.addColorStop(0, "rgba(255, 255, 255, 0.042)");
      g.addColorStop(0.28, "rgba(255, 255, 255, 0.012)");
      g.addColorStop(0.7, "rgba(0, 0, 0, 0.26)");
      g.addColorStop(1, "rgba(0, 0, 0, 0.36)");
      ctx.fillStyle = g;
      ctx.fillRect(x, 0, ribW, h);
    }

    // Smooth vignette into #111111 studio ground along the bottom horizon
    const fade = ctx.createLinearGradient(0, h * 0.58, 0, h);
    fade.addColorStop(0, "rgba(17, 17, 17, 0)");
    fade.addColorStop(1, "#111111");
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, w, h);
  };

  paint();
  let t = null;
  window.addEventListener("resize", () => {
    if (t) window.clearTimeout(t);
    t = window.setTimeout(paint, 120);
  });
}

// ============================================================
// LIVE PLAYABLE GODOT 2D PLATFORMER IN HERO DISPLAY (NO AI AVATAR)
// ============================================================
function initHeroMiniCanvas() {
  if (typeof window.mountGodotKnightGame === "function") {
    window.mountGodotKnightGame({
      cartridgeId: "heroPlayCartridge",
      canvasId: "heroPlayCanvas",
      stateLabelId: "heroCanvasState",
      basePath: "",
      zoomScale: 0.47,
      controls: {
        leftId: "heroPadLeft",
        rightId: "heroPadRight",
        jumpId: "heroPadJump",
        resetId: "heroPadReset",
        soundId: "heroPadSound",
        fullscreenId: "heroPadFullscreen"
      }
    });
  }
}

// ============================================================
// GITHUB REST API AUTO-FRESHNESS
// ============================================================
async function fetchGithubActivity(username, fallbackUrl) {
  const container = document.getElementById("githubFeed");
  if (!container || !username) return;

  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=4`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const repos = await res.json();

    if (!Array.isArray(repos) || repos.length === 0) {
      container.innerHTML = `<div class="repo-meta-line">No public repositories returned. <a href="${esc(fallbackUrl)}" target="_blank" rel="noopener noreferrer" class="repo-name-link">Open GitHub Profile</a></div>`;
      return;
    }

    container.innerHTML = repos
      .map((r) => {
        const date = r.pushed_at ? r.pushed_at.slice(0, 10) : "Recent";
        const lang = r.language || "Code";
        return `
        <div class="repo-feed-row">
          <a href="${esc(r.html_url)}" target="_blank" rel="noopener noreferrer" class="repo-name-link">${esc(r.name)}</a>
          <span class="repo-meta-line">${esc(lang)} · Updated ${esc(date)}</span>
        </div>
      `;
      })
      .join("");
  } catch {
    container.innerHTML = `
      <div class="repo-feed-row">
        <a href="${esc(fallbackUrl)}" target="_blank" rel="noopener noreferrer" class="repo-name-link">${esc(fallbackUrl)}</a>
        <span class="repo-meta-line">Live GitHub REST sync paused offline or rate-limited. Visit profile directly for commits.</span>
      </div>
    `;
  }
}

// ============================================================
// EVENTS & TOAST
// ============================================================
function showToast(text) {
  const t = document.getElementById("studioToast");
  if (!t) return;
  t.textContent = text;
  t.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
}

function wireEvents() {
  const filterBar = document.getElementById("filterBar");
  if (filterBar) {
    filterBar.addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-tab");
      if (!btn || btn.classList.contains("active")) return;
      filterBar.querySelectorAll(".filter-tab").forEach((b) => {
        const on = b === btn;
        b.classList.toggle("active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderShowcase(btn.dataset.filter, true);
    });
  }

  document.getElementById("copyEmailBtn")?.addEventListener("click", () => {
    const email = appState.profile.email;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(email)
        .then(() => showToast(`Copied: ${email}`))
        .catch(() => showToast(`Email: ${email}`));
    } else {
      showToast(`Email: ${email}`);
    }
  });

  // Nav pill click handling + Games shortcut activates 2D/All cleanly
  const nav = document.getElementById("mainNav");
  const toggle = document.getElementById("menuToggle");
  if (nav && toggle) {
    const setOpen = (on) => {
      nav.classList.toggle("open", on);
      toggle.setAttribute("aria-expanded", on ? "true" : "false");
      toggle.innerHTML = iconSvg(on ? "close" : "menu", 20);
    };
    toggle.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        setOpen(false);
        nav.querySelectorAll("a").forEach((x) => x.classList.remove("active"));
        a.classList.add("active");
      });
    });
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav && nav.classList.contains("open") && toggle) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.innerHTML = iconSvg("menu", 20);
      toggle.focus();
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootApp);
} else {
  bootApp();
}
