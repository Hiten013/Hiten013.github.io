/**
 * Hiten Solanki — Dark Studio / Indie Cartridge Portfolio
 * Preserves the #111111 + #EAEAEA + #FF5500 palette while upgrading the homepage with:
 * Blinking Eyes Preloader, Tilted Hero Collage + Dot-Matrix Dissolve, Vertical WORK Pill,
 * 3D Curved Cylindrical Project Showcase, Kinetic Inline-Image Statement, Frosted Capabilities Deck,
 * "LET'S COOK" Blurred Photo Contact Overlay, Playable Godot 2D Cartridge, Filter Grid & GitHub Feed.
 */

const iconSvg = (name, size = 18) => {
  const paths = {
    arrowRight: `<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>`,
    arrowLeft: `<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>`,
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
let cylinderIdx = 0;

// ============================================================
// DATA LOADER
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
    const res = await fetch("./data/projects.json?v=12.0", { cache: "no-store" });
    if (res.ok) {
      data = await res.json();
    }
  } catch {
    /* offline fallback handled seamlessly */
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
      /* keep JSON data */
    }
  }

  return data;
}

// ============================================================
// RENDER HOMEPAGE SHELL
// ============================================================
function renderPortfolioShell() {
  const root = document.getElementById("root");
  if (!root || !appState) return;

  const { profile, projects } = appState;
  const shouldPlayIntro = (() => {
    if (prefersReducedMotion()) return false;
    try {
      return window.sessionStorage.getItem("hiten_eyes_done") !== "1";
    } catch {
      return false;
    }
  })();

  root.innerHTML = `
    <div class="studio-shell">
      ${
        shouldPlayIntro
          ? `
      <div class="eyes-preloader" id="eyesPreloader" role="dialog" aria-label="Intro animation — click to skip">
        <svg class="eyes-svg" viewBox="0 0 260 96" aria-hidden="true">
          <g class="eye-lid">
            <path d="M16 48 Q64 10 112 48 Q64 86 16 48 Z" fill="#EAEAEA" stroke="#EAEAEA" stroke-width="2"/>
            <g class="eye-pupil">
              <circle cx="64" cy="48" r="15" fill="#111111"/>
              <circle cx="69" cy="43" r="4" fill="#EAEAEA"/>
              <circle cx="57" cy="52" r="2.2" fill="#FF5500"/>
            </g>
          </g>
          <g class="eye-lid">
            <path d="M148 48 Q196 10 244 48 Q196 86 148 48 Z" fill="#EAEAEA" stroke="#EAEAEA" stroke-width="2"/>
            <g class="eye-pupil">
              <circle cx="196" cy="48" r="15" fill="#111111"/>
              <circle cx="201" cy="43" r="4" fill="#EAEAEA"/>
              <circle cx="189" cy="52" r="2.2" fill="#FF5500"/>
            </g>
          </g>
        </svg>
        <span class="preloader-skip-hint">Click anywhere to skip</span>
      </div>`
          : ""
      }

      <header class="site-header">
        <div class="wrap">
          <a href="#top" class="brand-mark">${esc(profile.handle)}</a>

          <nav class="nav-pill-dock" id="mainNav" aria-label="Primary navigation">
            <a href="#cylinder-showcase" class="active" data-nav="work">
              <span class="nav-dot" aria-hidden="true"></span>
              <span>Work</span>
            </a>
            <a href="#projects" data-nav="projects">Projects</a>
            <a href="#capabilities" data-nav="capabilities">Capabilities</a>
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
        <!-- HERO: DARK STUDIO COLLAGE + INTERACTIVE DOT MESH + GODOT PLAYABLE CARTRIDGE -->
        <section class="hero-fluted-stage hero-editorial-wrap" id="top">
          <canvas class="hero-flute-canvas" id="heroFluteCanvas" aria-hidden="true"></canvas>
          <div class="wrap">
            <div class="hero-top-grid">
              <div class="hero-left">
                <div class="status-badge">
                  <span class="status-dot" aria-hidden="true"></span>
                  <span>Building: ${esc(profile.statusProject)}</span>
                </div>

                <h1 class="hero-headline">${esc(profile.fullName)}</h1>
                <p class="hero-subline">${esc(profile.headline)}</p>

                <div class="hero-cta-row">
                  <a href="#cylinder-showcase" class="btn btn-primary" id="playMyGamesBtn">
                    ${iconSvg("play", 16)}
                    <span>Explore Selected Work</span>
                  </a>
                  <a href="#heroPlayCartridge" class="btn btn-ghost">
                    <span>Play Godot 2D</span>
                  </a>
                  <a href="${esc(profile.githubUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">
                    ${iconSvg("code", 16)}
                    <span>GitHub</span>
                  </a>
                </div>
              </div>

              <!-- Tilted Portrait Card + Hover Wireframe-Dot Dissolve -->
              <div class="hero-portrait-stage">
                <span class="hero-scroll-micro" aria-hidden="true">SCROLL TO EXPLORE THE FRAMES</span>
                <div style="position: relative;">
                  <svg class="portrait-bracket-layer" viewBox="0 0 360 360" fill="none" aria-hidden="true">
                    <rect x="14" y="18" width="92" height="92" stroke="rgba(255,85,0,0.38)" stroke-width="1"/>
                    <rect x="246" y="246" width="98" height="98" stroke="rgba(234,234,234,0.2)" stroke-width="1"/>
                  </svg>
                  <div class="hero-portrait-frame" id="heroPortraitBox">
                    <img
                      src="assets/images/profile/hero-portrait.jpg"
                      alt="Hiten Solanki dark-studio double-exposure portrait"
                      class="hero-portrait-img"
                      id="heroPortraitImg"
                      width="960"
                      height="960"
                    />
                    <canvas class="hero-portrait-dots" id="heroPortraitDots" aria-hidden="true"></canvas>
                    <span class="portrait-mesh-hint" id="meshHintBtn">HOVER · WIREFRAME MESH</span>
                  </div>
                </div>
                <span class="hero-index-micro" aria-hidden="true">01 — 07</span>
              </div>
            </div>

            <!-- Playable Godot 2D Mini-Cartridge Preserved Directly Inside Hero -->
            <div class="hero-cartridge-dock" id="games-anchor">
              <div class="hero-cartridge" id="heroPlayCartridge">
                <div class="cartridge-topbar">
                  <span class="cartridge-label">NEW-GAME.GODOT · 2D PLAYABLE BUILD</span>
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

            <!-- Giant Cropped Bottom Wordmark + Vertical Stacked WORK Pill -->
            <div class="hero-wordmark-row">
              <div class="hero-wordmark-bleed" id="heroWordmarkBleed" aria-hidden="true">HITEN</div>
              <a href="#cylinder-showcase" class="work-pill-trigger" aria-label="Jump to 3D Selected Work Showcase">
                <span>W</span>
                <span>O</span>
                <span>R</span>
                <span>K</span>
              </a>
              <span class="work-pill-caption">A COLLECTION BY ${esc(profile.fullName.toUpperCase())}</span>
            </div>
          </div>
        </section>

        <!-- SECTION 2: 3D CURVED CYLINDRICAL PROJECT SHOWCASE -->
        <section class="cyl-section" id="cylinder-showcase" aria-label="Selected builds curved 3D showcase">
          <div class="wrap">
            <div class="cyl-hud-bar">
              <div class="cyl-echo-mark">
                <div class="cyl-echo-stack" aria-hidden="true">
                  <span>HITEN</span>
                  <span>HITEN</span>
                  <span>HITEN</span>
                </div>
                <div>
                  <div class="drawer-block-label" style="margin-bottom: 2px;">3D BARREL ARCHIVE</div>
                  <div class="repo-meta-line">Scroll inside frame, drag vertically, or step slides to rotate builds</div>
                </div>
              </div>

              <div class="footer-actions">
                <button type="button" class="btn btn-ghost btn-sm" id="cylPrevBtn" aria-label="Previous build">
                  ${iconSvg("arrowLeft", 15)}
                  <span>Prev</span>
                </button>
                <span class="stack-chip" id="cylCounter">01 / ${String(projects.length).padStart(2, "0")}</span>
                <button type="button" class="btn btn-ghost btn-sm" id="cylNextBtn" aria-label="Next build">
                  <span>Next</span>
                  ${iconSvg("arrowRight", 15)}
                </button>
              </div>
            </div>

            <div class="cyl-viewport" id="cylViewport" tabindex="0" aria-roledescription="carousel">
              <div class="cyl-track" id="cylTrack"></div>
            </div>

            <div class="cyl-controls-bar">
              <div class="cyl-dots" id="cylDots"></div>
              <a href="#projects" class="card-inspect-btn">
                <span>Jump to Full Filter Grid</span>
                ${iconSvg("arrowRight", 14)}
              </a>
            </div>
          </div>
        </section>

        <!-- SECTION 3: KINETIC INLINE-IMAGE STATEMENT BLOCK -->
        <section class="kinetic-section" id="kinetic-statement">
          <div class="wrap">
            <div class="kinetic-statement" id="kineticWordsBlock">
              <span class="k-word">I</span> <span class="k-word">DESIGN</span> <span class="k-word">AND</span> <span class="k-word">BUILD</span>
              <span class="k-inline-pill"><img src="assets/images/projects/godot-games/hero.png" alt="Godot platformer snippet" /></span>
              <span class="k-word k-accent">INTERACTIVE</span> <span class="k-word k-accent">WORLDS</span> <span class="k-word">FROM</span>
              <span class="k-inline-pill"><img src="assets/images/projects/iot-automation/hardware-setup.jpg" alt="Arduino Nano hardware kit" /></span>
              <span class="k-word">ARDUINO</span> <span class="k-word">CIRCUITS</span> <span class="k-word">TO</span>
              <span class="k-word k-accent">KEYSTROKE</span> <span class="k-word k-accent">BIOMETRICS</span>
              <span class="k-inline-pill"><img src="assets/images/projects/hitu-champs/screenshot-1.png" alt="Hitu Champs Python GUI" /></span>
              <span class="k-word">WORKFLOW</span> <span class="k-word">TOOLS</span> <span class="k-word">&amp;</span>
              <span class="k-word k-accent">AI</span> <span class="k-word k-accent">SYSTEMS</span>
            </div>

            <p class="kinetic-footnote">
              Game developer, Python toolmaker &amp; AI workflow builder focused on practical interactive mechanics,
              non-destructive desktop tools, embedded hardware prototypes, and the original multi-season ANANTA narrative.
            </p>
          </div>
        </section>

        <!-- SECTION 4: CAPABILITIES GIANT BACKDROP + SLIDING FROSTED CARDS -->
        <section class="cap-stage" id="capabilities">
          <div class="wrap">
            <div class="cap-bg-word" id="capBgWord" aria-hidden="true">CAPABILITIES</div>
            <div class="cap-track-outer">
              <div class="cap-cards-row" id="capCardsRow">
                <a href="projects/godot-games/" class="cap-card">
                  <div>
                    <div class="cap-card-num">( 01 — 04 )</div>
                    <h3>Godot 2D &amp; 3D Dev</h3>
                    <p>Platformer controllers, patrol raycasts, dynamic Camera2D zoom zones, modular 3D towns &amp; Terrain3D experiments.</p>
                    <img src="assets/images/projects/godot-games/2d-development.png" alt="Godot 2D development frame" class="cap-thumb-mini" />
                  </div>
                  <span class="cap-read-more">Explore Godot ${iconSvg("arrowRight", 14)}</span>
                </a>

                <a href="projects/wardrobe-ai/" class="cap-card">
                  <div>
                    <div class="cap-card-num">( 02 — 04 )</div>
                    <h3>AI Prompting &amp; Workflows</h3>
                    <p>Designing structured system prompts, fallback LLM pipelines, and practical user tools like Wardrobe AI &amp; metadata drafting.</p>
                    <img src="assets/images/projects/hitu-champs/screenshot-4.png" alt="Workflow automation calendar frame" class="cap-thumb-mini" />
                  </div>
                  <span class="cap-read-more">Open Wardrobe AI ${iconSvg("arrowRight", 14)}</span>
                </a>

                <a href="projects/keystroke-auth/" class="cap-card">
                  <div>
                    <div class="cap-card-num">( 03 — 04 )</div>
                    <h3>Biometrics &amp; Python GUIs</h3>
                    <p>Millisecond dwell/flight typing rhythm verification, Z-score thresholds, SQLite persistence, and read-only safety gates.</p>
                    <img src="assets/images/projects/hitu-champs/screenshot-3.png" alt="Python approval lock interface" class="cap-thumb-mini" />
                  </div>
                  <span class="cap-read-more">Test Unlock Lab ${iconSvg("arrowRight", 14)}</span>
                </a>

                <a href="projects/iot-automation/" class="cap-card">
                  <div>
                    <div class="cap-card-num">( 04 — 04 )</div>
                    <h3>IoT Hardware &amp; Web UI</h3>
                    <p>Arduino Nano multi-sensor C++ builds (ultrasonic, IR, LDR, touch-servo) paired with crisp single-purpose web tools.</p>
                    <img src="assets/images/projects/iot-automation/touch-servo.jpg" alt="Touch sensor and servo breadboard" class="cap-thumb-mini" />
                  </div>
                  <span class="cap-read-more">Test Sensor Bench ${iconSvg("arrowRight", 14)}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <!-- SECTION 5: FILTERABLE ALL-PROJECTS ARCHIVE GRID -->
        <section class="section" id="projects">
          <div class="wrap">
            <div class="section-header-bar">
              <div>
                <h2 class="section-title">All Projects &amp; Worlds</h2>
                <p class="section-sub">Filter by discipline or open any dedicated build experience directly.</p>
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

        <!-- COMPACT LIVE GITHUB ACTIVITY STRIP (@Hiten013) -->
        <section class="section" id="track-record">
          <div class="wrap">
            <div class="section-header-bar">
              <div>
                <h2 class="section-title">Live Repositories &amp; Channels</h2>
                <p class="section-sub">Synced from public GitHub commits alongside ANANTA &amp; Hituchamps links.</p>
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
                  </div>
                </div>
              </div>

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

        <!-- SECTION 6: "LET'S COOK" ZOOM -> FULLSCREEN BLURRED STUDIO CONTACT -->
        <section class="cook-section" id="contact">
          <div class="cook-bg-stage" aria-hidden="true">
            <img src="assets/images/profile/studio-cook-bg.jpg" alt="" class="cook-bg-img" id="cookBgImg" />
            <div class="cook-scrim"></div>
          </div>

          <div class="wrap" style="position: relative; z-index: 4;">
            <div class="cook-side-words" id="cookSideWords" aria-hidden="true">
              <span class="cook-word">LET&rsquo;S</span>
              <span class="cook-word">COOK</span>
            </div>

            <div class="cook-contact-overlay">
              <div class="cook-kicker">LET&rsquo;S BUILD SOMETHING REAL</div>
              <div class="cook-title-row">
                <h2>GET IN TOUCH</h2>
                <button type="button" class="btn btn-ghost btn-sm" id="toggleCookPeekBtn">Peek Scene</button>
              </div>

              <form id="contactForm">
                <div class="cook-form-grid">
                  <div>
                    <label class="field-label" for="contactName">NAME</label>
                    <input type="text" id="contactName" class="cook-underline-input" placeholder="Your name" required />
                  </div>
                  <div>
                    <label class="field-label" for="contactEmail">EMAIL</label>
                    <input type="email" id="contactEmail" class="cook-underline-input" placeholder="you@example.com" required />
                  </div>
                  <div class="field-group full-span">
                    <label class="field-label" for="contactMsg">MESSAGE</label>
                    <textarea id="contactMsg" class="cook-underline-input" rows="2" placeholder="Tell me what you want to build..." required></textarea>
                  </div>
                </div>

                <div class="cook-form-footer">
                  <div class="footer-actions">
                    <button type="submit" class="btn btn-primary">Send Message</button>
                    <button type="button" class="btn btn-ghost" id="copyEmailBtn">
                      ${iconSvg("copy", 15)}
                      <span>Copy Email</span>
                    </button>
                  </div>

                  <div class="cook-quick-links">
                    <a href="${esc(profile.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>
                    <a href="${esc(profile.youtubeUrl)}" target="_blank" rel="noopener noreferrer">YouTube</a>
                    <a href="projects/ananta/">ANANTA</a>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>

      <!-- SECTION 7: ROUNDED DARK PAPER FOOTER + GIANT CROPPED HITEN WORDMARK -->
      <footer class="home-editorial-footer">
        <div class="wrap">
          <div class="footer-editorial-top">
            <div class="footer-serif-tagline">Interactive worlds, tools &amp; systems</div>
            <a href="#contact" class="footer-social-pill" style="padding: 10px 26px; font-size: 0.9rem;">Contact</a>
          </div>

          <div class="footer-dir-grid">
            <div>
              <div class="footer-col-title">Projects</div>
              <div class="footer-col-links">
                <a href="projects/godot-games/">Godot Game Development</a>
                <a href="projects/keystroke-auth/">Keystroke Biometrics</a>
                <a href="projects/iot-automation/">Arduino IoT Security</a>
                <a href="projects/smart-attendance/">Smart Attendance Tracker</a>
              </div>
            </div>

            <div>
              <div class="footer-col-title">Explore</div>
              <div class="footer-col-links">
                <a href="#cylinder-showcase">3D Selected Work</a>
                <a href="#capabilities">Capabilities</a>
                <a href="projects/hitu-champs/">Hitu Champs Desktop</a>
                <a href="projects/ananta/">ANANTA Universe</a>
              </div>
            </div>

            <div>
              <div class="footer-col-title">Say hello!</div>
              <div class="footer-pill-group">
                <a href="${esc(profile.githubUrl)}" target="_blank" rel="noopener noreferrer" class="footer-social-pill">@Hiten013</a>
                <a href="${esc(profile.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="footer-social-pill">@hituchamps</a>
                <a href="mailto:${esc(profile.email)}" class="footer-social-pill">${esc(profile.email)}</a>
              </div>
            </div>
          </div>
        </div>
        <div class="footer-wordmark-bleed" aria-hidden="true">HITEN</div>
      </footer>

      <div class="studio-toast" id="studioToast" role="status" aria-live="polite">Email copied!</div>
    </div>
  `;

  initEyesPreloader();
  initHeroFluteBackdrop();
  initPortraitDotDissolve();
  initHeroMiniCanvas();
  initCylinderShowcase();
  initKineticStatement();
  initCapabilitiesDeck();
  initCookContactStage();
  renderShowcase("all");
  wireEvents();
  fetchGithubActivity(profile.githubUsername, profile.githubUrl);
}

// ============================================================
// 1. BLINKING EYES PRELOADER
// ============================================================
function initEyesPreloader() {
  const loader = document.getElementById("eyesPreloader");
  if (!loader) return;

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    try { window.sessionStorage.setItem("hiten_eyes_done", "1"); } catch {}
    loader.classList.add("is-opening");
    window.setTimeout(() => loader.classList.add("is-done"), 560);
  };

  loader.addEventListener("click", dismiss);
  window.addEventListener("keydown", (e) => {
    if (!dismissed && (e.key === "Escape" || e.key === "Enter" || e.key === " ")) {
      dismiss();
    }
  });
  window.setTimeout(dismiss, 1650);
}

// ============================================================
// 2. HERO PORTRAIT INTERACTIVE WIREFRAME-DOT DISSOLVE
// ============================================================
function initPortraitDotDissolve() {
  const frame = document.getElementById("heroPortraitBox");
  const img = document.getElementById("heroPortraitImg");
  const canvas = document.getElementById("heroPortraitDots");
  const wordmark = document.getElementById("heroWordmarkBleed");
  if (!frame || !img || !canvas || !canvas.getContext) return;

  const sampleSize = 54;
  let points = [];
  let pointer = { x: -999, y: -999, active: false };
  let autoSweep = false;
  let rafId = null;

  const extractDots = () => {
    if (!img.complete || img.naturalWidth === 0) return;
    const off = document.createElement("canvas");
    off.width = sampleSize;
    off.height = sampleSize;
    const octx = off.getContext("2d");
    octx.drawImage(img, 0, 0, sampleSize, sampleSize);
    const data = octx.getImageData(0, 0, sampleSize, sampleSize).data;

    points = [];
    for (let y = 0; y < sampleSize; y++) {
      for (let x = 0; x < sampleSize; x++) {
        const i = (y * sampleSize + x) * 4;
        const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
        const rightIdx = (y * sampleSize + Math.min(sampleSize - 1, x + 1)) * 4;
        const rightLum = (0.299 * data[rightIdx] + 0.587 * data[rightIdx + 1] + 0.114 * data[rightIdx + 2]) / 255;
        const edge = Math.abs(lum - rightLum);
        if (lum > 0.14 || edge > 0.06) {
          points.push({
            nx: (x + 0.5) / sampleSize,
            ny: (y + 0.5) / sampleSize,
            r: Math.max(1.0, lum * 2.8 + edge * 2.2),
            isEdge: edge > 0.085
          });
        }
      }
    }
  };

  if (img.complete) extractDots();
  else img.addEventListener("load", extractDots, { once: true });

  const renderFrame = () => {
    const w = frame.clientWidth || 330;
    const h = frame.clientHeight || 330;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);

    if (!pointer.active || points.length === 0) {
      rafId = null;
      return;
    }

    const maskRadius = Math.min(w, h) * 0.44;
    ctx.fillStyle = "rgba(12, 12, 14, 0.92)";
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, maskRadius, 0, Math.PI * 2);
    ctx.fill();

    for (const pt of points) {
      const px = pt.nx * w;
      const py = pt.ny * h;
      const dx = px - pointer.x;
      const dy = py - pointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist > maskRadius) continue;

      const falloff = 1 - dist / maskRadius;
      const push = falloff * 5;
      const ox = dist > 1 ? px + (dx / dist) * push : px;
      const oy = dist > 1 ? py + (dy / dist) * push : py;

      ctx.fillStyle = pt.isEdge
        ? `rgba(255, 108, 40, ${(0.55 + falloff * 0.45).toFixed(2)})`
        : `rgba(234, 234, 234, ${(0.4 + falloff * 0.55).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ox, oy, pt.r * (0.7 + falloff * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(255, 85, 0, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(pointer.x, pointer.y, maskRadius, 0, Math.PI * 2);
    ctx.stroke();

    rafId = window.requestAnimationFrame(renderFrame);
  };

  const kick = () => {
    frame.classList.add("is-mesh-active");
    if (!rafId) rafId = window.requestAnimationFrame(renderFrame);
  };

  frame.addEventListener("mousemove", (e) => {
    const rect = frame.getBoundingClientRect();
    pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top, active: true };
    kick();
  });

  frame.addEventListener("mouseleave", () => {
    if (!autoSweep) {
      pointer.active = false;
      frame.classList.remove("is-mesh-active");
    }
  });

  // Tap toggle for mobile / quick inspect
  frame.addEventListener("click", () => {
    autoSweep = !autoSweep;
    if (autoSweep) {
      const rect = frame.getBoundingClientRect();
      pointer = { x: rect.width * 0.52, y: rect.height * 0.44, active: true };
      kick();
    } else {
      pointer.active = false;
      frame.classList.remove("is-mesh-active");
    }
  });

  // Subtle hero bottom wordmark skew on scroll
  if (wordmark && !prefersReducedMotion()) {
    window.addEventListener(
      "scroll",
      () => {
        const ratio = Math.min(1, window.scrollY / 500);
        wordmark.style.transform = `skewY(${(-ratio * 2.2).toFixed(2)}deg) scale(${(1 + ratio * 0.04).toFixed(3)})`;
      },
      { passive: true }
    );
  }
}

// ============================================================
// 3. 3D CURVED CYLINDRICAL PROJECT SHOWCASE
// ============================================================
function initCylinderShowcase() {
  const viewport = document.getElementById("cylViewport");
  const track = document.getElementById("cylTrack");
  const dotsWrap = document.getElementById("cylDots");
  const counterEl = document.getElementById("cylCounter");
  const prevBtn = document.getElementById("cylPrevBtn");
  const nextBtn = document.getElementById("cylNextBtn");
  if (!viewport || !track || !appState?.projects?.length) return;

  const projects = appState.projects;
  const total = projects.length;

  track.innerHTML = projects
    .map((p) => {
      const href = p.route ? esc(p.route) : `project/?id=${encodeURIComponent(p.id)}`;
      const bgVisual = p.previewGif
        ? `<img src="${esc(p.previewGif)}" alt="${esc(p.title)} background preview" class="cyl-slide-media" />`
        : `<div class="cyl-slide-media" style="background: radial-gradient(circle at 50% 42%, rgba(255, 85, 0, 0.24), #111115 72%);"></div>`;
      return `
        <article class="cyl-slide" data-cyl-url="${href}">
          ${bgVisual}
          <div class="cyl-slide-scrim">
            <span class="cyl-slide-cat">${esc(p.categoryTag || p.category)}</span>
            <h3 class="cyl-slide-title">${esc(p.title)}</h3>
            <p class="cyl-slide-hook">${esc(p.hook)}</p>
            <a href="${href}" class="btn btn-primary btn-sm">VIEW PROJECT ↗</a>
          </div>
        </article>`;
    })
    .join("");

  if (dotsWrap) {
    dotsWrap.innerHTML = projects
      .map(
        (p, idx) =>
          `<button type="button" class="cyl-dot-btn ${idx === 0 ? "active" : ""}" data-cyl-idx="${idx}" aria-label="Show ${esc(p.title)}"></button>`
      )
      .join("");
  }

  const slides = Array.from(track.querySelectorAll(".cyl-slide"));
  const dotBtns = dotsWrap ? Array.from(dotsWrap.querySelectorAll(".cyl-dot-btn")) : [];

  const layoutSlides = () => {
    slides.forEach((slide, i) => {
      let delta = i - cylinderIdx;
      if (delta > total / 2) delta -= total;
      if (delta < -total / 2) delta += total;

      const abs = Math.abs(delta);
      const visible = abs <= 2;
      const rotX = -delta * 26;
      const tz = -abs * 110;
      const ty = delta * 215;
      const sc = Math.max(0.72, 1 - abs * 0.14);

      slide.style.transform = `translate3d(0, ${ty}px, ${tz}px) rotateX(${rotX}deg) scale(${sc})`;
      slide.style.opacity = visible ? String(Math.max(0.22, 1 - abs * 0.36)) : "0";
      slide.style.zIndex = String(10 - Math.round(abs));
      slide.style.pointerEvents = abs < 0.5 ? "auto" : "none";
      slide.classList.toggle("is-center", abs < 0.5);
    });

    dotBtns.forEach((b, i) => b.classList.toggle("active", i === cylinderIdx));
    if (counterEl) {
      counterEl.textContent = `${String(cylinderIdx + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    }
  };

  const step = (dir) => {
    cylinderIdx = (cylinderIdx + dir + total) % total;
    layoutSlides();
  };

  prevBtn?.addEventListener("click", () => step(-1));
  nextBtn?.addEventListener("click", () => step(1));
  dotsWrap?.addEventListener("click", (e) => {
    const b = e.target.closest(".cyl-dot-btn");
    if (!b) return;
    cylinderIdx = Number(b.dataset.cylIdx || 0);
    layoutSlides();
  });

  // Wheel rotation when hovering inside the 3D cylinder (never traps top/bottom boundary)
  let wheelLock = false;
  viewport.addEventListener(
    "wheel",
    (e) => {
      if (Math.abs(e.deltaY) < 12) return;
      const down = e.deltaY > 0;
      if ((down && cylinderIdx < total - 1) || (!down && cylinderIdx > 0)) {
        e.preventDefault();
        if (wheelLock) return;
        wheelLock = true;
        step(down ? 1 : -1);
        window.setTimeout(() => { wheelLock = false; }, 280);
      }
    },
    { passive: false }
  );

  // Touch / drag vertical swipe
  let dragStartY = null;
  viewport.addEventListener("pointerdown", (e) => { dragStartY = e.clientY; });
  viewport.addEventListener("pointerup", (e) => {
    if (dragStartY === null) return;
    const dy = e.clientY - dragStartY;
    dragStartY = null;
    if (Math.abs(dy) > 36) step(dy < 0 ? 1 : -1);
  });

  viewport.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  });

  layoutSlides();
}

// ============================================================
// 4. KINETIC INLINE-IMAGE STATEMENT (SCROLL-SCRUB ILLUMINATION)
// ============================================================
function initKineticStatement() {
  const block = document.getElementById("kineticWordsBlock");
  if (!block) return;
  const words = Array.from(block.querySelectorAll(".k-word"));

  if (prefersReducedMotion()) {
    words.forEach((w) => w.classList.add("is-lit"));
    return;
  }

  const update = () => {
    const rect = block.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const raw = (vh * 0.94 - rect.top) / Math.max(220, rect.height * 0.95);
    const progress = Math.min(1, Math.max(0.28, raw));
    const litCount = Math.ceil(progress * words.length);
    words.forEach((w, idx) => w.classList.toggle("is-lit", idx < litCount));
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
}

// ============================================================
// 5. CAPABILITIES SLIDING FROSTED CARDS OVER WORDMARK
// ============================================================
function initCapabilitiesDeck() {
  const stage = document.getElementById("capabilities");
  const row = document.getElementById("capCardsRow");
  if (!stage || !row || prefersReducedMotion()) return;

  const update = () => {
    if (window.innerWidth <= 980) {
      row.style.transform = "";
      return;
    }
    const rect = stage.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    if (rect.bottom > 0 && rect.top < vh) {
      const p = (vh - rect.top) / (vh + rect.height);
      const shift = (0.5 - p) * 44;
      row.style.transform = `translate3d(${shift.toFixed(1)}px, 0, 0)`;
    }
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
}

// ============================================================
// 6. "LET'S COOK" ZOOM & CONTACT FORM INTERACTION
// ============================================================
function initCookContactStage() {
  const sec = document.getElementById("contact");
  const peekBtn = document.getElementById("toggleCookPeekBtn");
  const form = document.getElementById("contactForm");
  if (!sec) return;

  peekBtn?.addEventListener("click", () => {
    const on = !sec.classList.contains("is-unblurred");
    sec.classList.toggle("is-unblurred", on);
    peekBtn.textContent = on ? "Back to Form" : "Peek Scene";
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contactName")?.value?.trim() || "";
    const email = document.getElementById("contactEmail")?.value?.trim() || "";
    const msg = document.getElementById("contactMsg")?.value?.trim() || "";
    const targetEmail = appState?.profile?.email || "hitensolanki1018@gmail.com";
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name || "Visitor"}`);
    const body = encodeURIComponent(`From: ${name} (${email})\n\n${msg}`);
    showToast("Opening your email client with drafted message...");
    window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
  });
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
// ARCHITECTURAL FLUTED STUDIO WALL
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

    const warm = ctx.createRadialGradient(w * 0.62, h * 0.44, 16, w * 0.62, h * 0.44, Math.max(w * 0.46, 320));
    warm.addColorStop(0, "rgba(255, 85, 0, 0.22)");
    warm.addColorStop(0.55, "rgba(180, 62, 24, 0.08)");
    warm.addColorStop(1, "rgba(17, 17, 17, 0)");
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, w, h);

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
// LIVE PLAYABLE GODOT 2D PLATFORMER IN HERO DISPLAY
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

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootApp);
} else {
  bootApp();
}
