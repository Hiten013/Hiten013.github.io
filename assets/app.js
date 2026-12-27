/**
 * Hiten Solanki — Exact Editorial Motion Portfolio (Matched to here.mp4)
 * Stages:
 * 1. Blinking Eyes Preloader (#030304 -> aperture wipe)
 * 2. Light Stone Paper Hero (#EAE8E3): 4-Photo Collage + Hover Wave-Dot Dissolve + Giant Cropped Wordmark + WORK Pill Zoom Portal
 * 3. Pure Obsidian 3D Curved Cylindrical Drum Showcase (#040405): Scroll-linked barrel + Filter Tabs + Direct Godot 2D Modal + Veil Fade
 * 4. Kinetic Inline-Image Statement (#EAE8E3): Staggered Light/Bold Condensed Type Illuminating on Scroll
 * 5. Sticky SERVICES Wordmark + Sliding Frosted Glass Cards (#EAE8E3)
 * 6. "LET'S COOK" Center Image Zoom -> Blurred Studio Backdrop + GET IN TOUCH Underline Form + GitHub Commits
 * 7. Rounded Light Paper Footer + Serif Tagline + Giant Edge-Cropped HITEN Wordmark
 */

const iconSvg = (name, size = 16) => {
  const paths = {
    arrowRight: `<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>`,
    arrowLeft: `<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>`,
    copy: `<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>`,
    play: `<polygon points="6 4 20 12 6 20 6 4"/>`,
    code: `<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>`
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
let godotModalMounted = false;
let barrelController = null;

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
    const res = await fetch("./data/projects.json?v=19.0", { cache: "no-store" });
    if (res.ok) data = await res.json();
  } catch {
    /* keep synchronous fallback */
  }
  return data;
}

// ============================================================
// MAIN SHELL RENDER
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
    <div class="vh-shell">
      ${
        shouldPlayIntro
          ? `
      <div class="vh-eyes-preloader" id="eyesPreloader" role="dialog" aria-label="Intro animation — click to skip">
        <svg class="vh-eyes-svg" viewBox="0 0 280 96" aria-hidden="true">
          <g class="vh-eye-lid">
            <path d="M12 48 Q66 8 122 48 Q66 88 12 48 Z" fill="#FFFFFF" />
            <g class="vh-eye-pupil">
              <circle cx="67" cy="48" r="17" fill="#08080A"/>
              <circle cx="72" cy="42" r="4" fill="#FFFFFF"/>
            </g>
          </g>
          <g class="vh-eye-lid">
            <path d="M158 48 Q212 8 268 48 Q212 88 158 48 Z" fill="#FFFFFF" />
            <g class="vh-eye-pupil">
              <circle cx="213" cy="48" r="17" fill="#08080A"/>
              <circle cx="218" cy="42" r="4" fill="#FFFFFF"/>
            </g>
          </g>
        </svg>
        <span class="vh-skip-hint">Click anywhere to skip</span>
      </div>`
          : ""
      }

      <!-- STAGE 1 & 2: WARM PAPER HERO -> PORTAL PILL ZOOM -->
      <section class="vh-hero-runway" id="heroRunway" aria-label="Introduction and hero showcase">
        <div class="vh-hero-sticky">
          <header class="vh-top-bar" id="vhTopBar">
            <span class="vh-brand-micro">HITEN // ${String(projects.length).padStart(2, "0")}</span>
            <nav class="vh-top-links" aria-label="Primary links">
              <a href="${esc(profile.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>
              <a href="${esc(profile.youtubeUrl)}" target="_blank" rel="noopener noreferrer">YouTube</a>
              <a href="#contact">Contact</a>
              <button type="button" id="openGodotQuickBtn" style="font-size:0.8125rem;color:var(--vp-ink);font-weight:500;">Play 2D ↗</button>
            </nav>
          </header>

          <div class="vh-hero-center-stage">
            <div class="vh-hero-center-inner" id="vhHeroCenterInner">
              <span class="vh-hero-micro-left" aria-hidden="true">SCROLL TO EXPLORE THE FRAMES</span>

              <div class="vh-portrait-wrap" id="heroPortraitBox">
                <svg class="vh-portrait-brackets" viewBox="0 0 368 368" fill="none" aria-hidden="true">
                  <rect x="6" y="180" width="96" height="96" stroke="rgba(20,20,20,0.22)" stroke-width="1"/>
                  <rect x="148" y="218" width="92" height="92" stroke="rgba(20,20,20,0.18)" stroke-width="1"/>
                  <rect x="262" y="196" width="98" height="98" stroke="rgba(20,20,20,0.22)" stroke-width="1"/>
                </svg>

                <div class="vh-portrait-box">
                  <img
                    src="assets/images/profile/hero-portrait.jpg"
                    alt="Hiten Solanki four-exposure stone-paper portrait collage"
                    class="vh-portrait-img"
                    id="heroPortraitImg"
                    width="960"
                    height="960"
                  />
                  <canvas class="vh-portrait-wave-canvas" id="heroPortraitDots" aria-hidden="true"></canvas>
                </div>
              </div>

              <span class="vh-hero-index-right" id="vhHeroIndex" aria-hidden="true">01 — ${String(projects.length).padStart(2, "0")}</span>
            </div>
          </div>

          <div class="vh-hero-wordmark-stage">
            <h1 class="vh-giant-wordmark" id="heroWordmarkBleed" aria-label="Hiten Solanki">HITEN</h1>
          </div>

          <a
            href="#cylinder-showcase"
            class="vh-portal-pill"
            id="heroPortalPill"
            aria-label="Scroll or jump to 3D Selected Work Showcase"
          >
            <span class="vh-portal-pill-letters" id="heroPillLetters" aria-hidden="true">
              <span>W</span>
              <span>O</span>
              <span>R</span>
              <span>K</span>
            </span>
          </a>
        </div>
      </section>

      <main id="main-content">
        <!-- STAGE 3: PURE OBSIDIAN STICKY 3D CURVED CYLINDRICAL PROJECT DRUM -->
        <section class="vh-cyl-runway" id="cylinder-showcase" aria-label="Selected builds curved 3D showcase">
          <div class="vh-cyl-sticky">
            <canvas class="vh-cyl-ambient" id="cylAmbientCanvas" aria-hidden="true"></canvas>

            <div class="vh-cyl-hud-top">
              <div class="vh-echo-brand">
                <div class="vh-echo-col" aria-hidden="true">
                  <span>HITEN</span>
                  <span>HITEN</span>
                  <span>HITEN</span>
                </div>
                <div>
                  <div style="font-family: var(--font-mono); font-size: 0.72rem; letter-spacing: 0.14em; color: rgba(255,255,255,0.62);">
                    SELECTED BUILDS
                  </div>
                  <div id="cylActiveTitleNote" style="font-size: 0.86rem; color: #ffffff;">${esc(projects[0]?.title || "")}</div>
                </div>
              </div>

              <div class="vh-cyl-filters" id="cylFilterBar" role="group" aria-label="Filter 3D barrel projects">
                ${CATEGORY_TABS.map(
                  (t, idx) => `
                  <button
                    type="button"
                    class="vh-cyl-filter-btn ${idx === 0 ? "active" : ""}"
                    data-filter="${esc(t.id)}"
                    aria-pressed="${idx === 0 ? "true" : "false"}"
                  >
                    ${esc(t.label)}
                  </button>`
                ).join("")}
              </div>
            </div>

            <div class="vh-cyl-drum-viewport" id="cylViewport" tabindex="0" aria-roledescription="carousel">
              <div class="vh-cyl-golden-ribbon" id="cylGoldenRibbon" aria-hidden="true">
                <span class="vh-cyl-golden-ribbon-line"></span>
                <span class="vh-cyl-golden-ribbon-tag">FINAL BUILD · BALANCE LAB SYSTEMS ENGINE</span>
                <span class="vh-cyl-golden-ribbon-line"></span>
              </div>
              <div class="vh-cyl-track" id="cylTrack"></div>
            </div>

            <div class="vh-cyl-hud-bottom">
              <span class="vh-cyl-step-group">
                <button type="button" class="vh-pill-cta-outline" id="cylPrevBtn" aria-label="Previous build">
                  ${iconSvg("arrowLeft", 14)}
                  <span>Prev</span>
                </button>
                <span style="font-family: var(--font-mono); font-size: 0.76rem; color: rgba(255,255,255,0.75); white-space: nowrap;" id="cylCounter">01 / ${String(projects.length).padStart(2, "0")}</span>
                <button type="button" class="vh-pill-cta-outline" id="cylNextBtn" aria-label="Next build">
                  <span>Next</span>
                  ${iconSvg("arrowRight", 14)}
                </button>
              </span>

              <span style="font-family: var(--font-mono); font-size: 0.72rem; letter-spacing: 0.12em; color: rgba(255,255,255,0.52);">
                SCROLL TO ROTATE · CLICK ANY CARD TO OPEN
              </span>
            </div>

            <div class="vh-cyl-bright-veil" id="cylBrightVeil" aria-hidden="true"></div>
          </div>
        </section>

        <!-- STAGE 4: KINETIC INLINE-IMAGE CONDENSED STATEMENT (EXACT z_044) -->
        <section class="vh-kinetic-section" id="kinetic-statement">
          <div class="vh-kinetic-wrap">
            <div class="vh-kinetic-display" id="kineticWordsBlock">
              <span class="vh-k-line">
                <span class="vh-k-word">I</span> <span class="vh-k-word">BUILD</span> <span class="vh-k-word">AND</span> <span class="vh-k-word">SHIP</span>
                <span class="vh-k-pill-img"><img src="assets/images/projects/godot-games/hero.png" alt="Godot 2D build preview" /></span>
              </span>
              <span class="vh-k-line">
                <span class="vh-k-word vh-k-strong">INTERACTIVE</span> <span class="vh-k-word vh-k-strong">WORLDS</span> <span class="vh-k-word">FROM</span>
              </span>
              <span class="vh-k-line">
                <span class="vh-k-pill-img"><img src="assets/images/projects/iot-automation/hardware-setup.jpg" alt="Arduino Nano kit" /></span>
                <span class="vh-k-word vh-k-strong">ARDUINO</span> <span class="vh-k-word vh-k-strong">SYSTEMS</span> <span class="vh-k-word">TO</span>
              </span>
              <span class="vh-k-line">
                <span class="vh-k-word vh-k-strong">KEYSTROKE</span> <span class="vh-k-word vh-k-strong">SECURITY</span>
              </span>
              <span class="vh-k-line">
                <span class="vh-k-word">TURNING</span> <span class="vh-k-word vh-k-strong">COMPLEX</span> <span class="vh-k-word vh-k-strong">IDEAS</span>
                <span class="vh-k-pill-img"><img src="assets/images/projects/hitu-champs/screenshot-1.png" alt="Hitu Champs Python desktop app" /></span>
              </span>
              <span class="vh-k-line vh-k-line-right">
                <span class="vh-k-word">INTO</span> <span class="vh-k-word">REAL</span>
              </span>
              <span class="vh-k-line vh-k-line-right">
                <span class="vh-k-word">SOFTWARE</span>
              </span>
            </div>

            <div class="vh-kinetic-bottom-meta">
              <p class="vh-kinetic-micro-copy">
                Godot 2D platformers &amp; 3D level blocks, Python desktop workflow tools with read-only gates,
                dwell/flight keystroke authentication, embedded Arduino Nano sensors, and the multi-season ANANTA fiction universe.
              </p>
              <span class="vh-kinetic-aside">Innovation matters, see the work come true</span>
            </div>
          </div>
        </section>

        <!-- STAGE 5: STICKY SERVICES WORDMARK + SLIDING FROSTED HAIRLINE CARDS (EXACT z_051) -->
        <section class="vh-services-runway" id="capabilities">
          <div class="vh-services-sticky">
            <div class="vh-services-top-row">
              <span></span>
              <span>What I build — focused engineering paired with clean interfaces across web, Python, and engines.</span>
              <span>Practical tools, playable worlds, and hardware prototypes built cleanly from first principles.</span>
            </div>

            <div class="vh-services-stage">
              <div class="vh-services-word" aria-hidden="true">SERVICES</div>

              <div class="vh-services-rail-wrap">
                <div class="vh-services-rail" id="servicesRail">
                  <a href="projects/godot-games/" class="vh-svc-card">
                    <div class="vh-svc-head">
                      <h3>Godot 2D &amp; 3D Game Dev</h3>
                      <div class="vh-svc-num">( 01 — 04 )</div>
                      <p class="vh-svc-desc">Responsive 2D character states, patrol raycasts, zoom cameras, modular 3D town pieces &amp; Terrain3D.</p>
                    </div>
                    <div>
                      <img src="assets/images/projects/godot-games/2d-development.png" alt="Godot 2D scene editor" class="vh-svc-thumb" />
                      <span class="vh-svc-more">Explore project ${iconSvg("arrowRight", 13)}</span>
                    </div>
                  </a>

                  <a href="projects/wardrobe-ai/" class="vh-svc-card">
                    <div class="vh-svc-head">
                      <h3>AI Prompting &amp; Workflows</h3>
                      <div class="vh-svc-num">( 02 — 04 )</div>
                      <p class="vh-svc-desc">Structured AI prompting, digital wardrobe curation concepts, and automated creator metadata drafting.</p>
                    </div>
                    <div>
                      <img src="assets/images/projects/hitu-champs/screenshot-4.png" alt="Workflow automation screen" class="vh-svc-thumb" />
                      <span class="vh-svc-more">Explore project ${iconSvg("arrowRight", 13)}</span>
                    </div>
                  </a>

                  <a href="projects/keystroke-auth/" class="vh-svc-card">
                    <div class="vh-svc-head">
                      <h3>Biometrics &amp; Python GUIs</h3>
                      <div class="vh-svc-num">( 03 — 04 )</div>
                      <p class="vh-svc-desc">Millisecond keystroke dwell/flight authentication, Z-score tolerance tuning, SQLite &amp; CustomTkinter.</p>
                    </div>
                    <div>
                      <img src="assets/images/projects/hitu-champs/screenshot-3.png" alt="Python desktop lock UI" class="vh-svc-thumb" />
                      <span class="vh-svc-more">Explore project ${iconSvg("arrowRight", 13)}</span>
                    </div>
                  </a>

                  <a href="projects/iot-automation/" class="vh-svc-card">
                    <div class="vh-svc-head">
                      <h3>IoT Hardware &amp; Web Utilities</h3>
                      <div class="vh-svc-num">( 04 — 04 )</div>
                      <p class="vh-svc-desc">Arduino Nano ultrasonic, IR, LDR &amp; touch-servo security paired with focused browser calculators.</p>
                    </div>
                    <div>
                      <img src="assets/images/projects/iot-automation/touch-servo.jpg" alt="Arduino Nano breadboard setup" class="vh-svc-thumb" />
                      <span class="vh-svc-more">Explore project ${iconSvg("arrowRight", 13)}</span>
                    </div>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- STAGE 6: "LET'S COOK" ZOOM -> BLURRED EDITORIAL STUDIO SCENE + GET IN TOUCH -->
        <section class="vh-cook-runway" id="contact">
          <div class="vh-cook-sticky">
            <div class="vh-cook-media-box" id="cookMediaBox" aria-hidden="true">
              <img src="assets/images/profile/lets-cook-studio.jpg" alt="" class="vh-cook-img" id="cookBgImg" />
              <div class="vh-cook-scrim" id="cookScrim"></div>
            </div>

            <div class="vh-cook-side-words" aria-hidden="true">
              <span class="vh-cook-word" id="cookWordLeft">LET&rsquo;S</span>
              <span class="vh-cook-word" id="cookWordRight">COOK</span>
            </div>

            <div class="vh-cook-form-layer" id="cookFormLayer">
              <div class="vh-cook-kicker">LET&rsquo;S WORK TOGETHER</div>
              <h2 class="vh-cook-h2">GET IN TOUCH</h2>

              <form id="contactForm">
                <div class="vh-cook-grid">
                  <div>
                    <label class="vh-cook-field-label" for="contactName">NAME</label>
                    <input type="text" id="contactName" class="vh-cook-input" placeholder="Your name" required />
                  </div>
                  <div>
                    <label class="vh-cook-field-label" for="contactEmail">EMAIL</label>
                    <input type="email" id="contactEmail" class="vh-cook-input" placeholder="you@example.com" required />
                  </div>
                  <div class="full-span">
                    <label class="vh-cook-field-label" for="contactMsg">MESSAGE</label>
                    <textarea id="contactMsg" class="vh-cook-input" rows="2" placeholder="Tell me about your idea..." required></textarea>
                  </div>
                </div>

                <div class="vh-cook-footer-row">
                  <div style="display:flex;flex-wrap:wrap;gap:10px;">
                    <button type="submit" class="vh-pill-cta-white">Send Message ${iconSvg("arrowRight", 13)}</button>
                    <button type="button" class="vh-pill-cta-outline" id="copyEmailBtn">
                      ${iconSvg("copy", 13)}
                      <span>Copy Email</span>
                    </button>
                  </div>

                  <div style="display:flex;gap:14px;font-family:var(--font-mono);font-size:0.74rem;">
                    <a href="${esc(profile.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a>
                    <a href="${esc(profile.youtubeUrl)}" target="_blank" rel="noopener noreferrer">YouTube</a>
                    <a href="projects/ananta/">ANANTA</a>
                  </div>
                </div>
              </form>

              <div class="vh-cook-github-row" id="githubFeed" aria-label="Latest GitHub repositories">
                <span class="vh-cook-repo-pill">Syncing @${esc(profile.githubUsername)} commits...</span>
              </div>
            </div>
          </div>
        </section>
      </main>

      <!-- STAGE 7: ROUNDED-TOP WARM PAPER FOOTER + GIANT CROPPED HITEN WORDMARK -->
      <footer class="vh-footer">
        <div class="vh-footer-top">
          <div class="vh-footer-serif">Interactive worlds, tools &amp; systems</div>
          <a href="#contact" class="vh-footer-contact-pill">Contact</a>
        </div>

        <div class="vh-footer-dirs">
          <div>
            <div class="vh-footer-col-label">Projects</div>
            <div class="vh-footer-col-links">
              <a href="projects/godot-games/">Godot Game Development</a>
              <a href="projects/balance-lab/">BalanceLab Workbench</a>
              <a href="projects/keystroke-auth/">Keystroke Biometrics</a>
              <a href="projects/iot-automation/">Arduino IoT Security</a>
              <a href="projects/smart-attendance/">Smart Attendance Tracker</a>
            </div>
          </div>

          <div>
            <div class="vh-footer-col-label">Explore</div>
            <div class="vh-footer-col-links">
              <a href="#cylinder-showcase">Selected Builds Drum</a>
              <a href="#capabilities">Services &amp; Stack</a>
              <a href="projects/hitu-champs/">Hitu Champs Desktop</a>
              <a href="projects/wardrobe-ai/">Wardrobe AI Concept</a>
              <a href="projects/ananta/">ANANTA Story Universe</a>
            </div>
          </div>

          <div>
            <div class="vh-footer-col-label">Say hello!</div>
            <div class="vh-footer-pills">
              <a href="${esc(profile.githubUrl)}" target="_blank" rel="noopener noreferrer" class="vh-footer-mini-pill">@Hiten013</a>
              <a href="${esc(profile.youtubeUrl)}" target="_blank" rel="noopener noreferrer" class="vh-footer-mini-pill">@hituchamps</a>
              <a href="mailto:${esc(profile.email)}" class="vh-footer-mini-pill">${esc(profile.email)}</a>
            </div>
          </div>
        </div>

        <div class="vh-footer-bleed" aria-hidden="true">HITEN</div>
      </footer>

      <!-- Playable Godot 2D Modal Launcher -->
      <div class="vh-godot-modal" id="godotPlayModal" hidden role="dialog" aria-modal="true" aria-label="Playable Godot 2D Knight Level">
        <div class="vh-godot-modal-inner">
          <button type="button" class="vh-godot-modal-close" id="closeGodotModalBtn">Close [ESC]</button>
          <div class="hero-cartridge" id="heroPlayCartridge">
            <div class="cartridge-topbar">
              <span class="cartridge-label">NEW-GAME.GODOT · 2D PLAYABLE BUILD</span>
              <span id="heroCanvasState">IDLE · 0/30 COINS</span>
            </div>
            <canvas
              class="hero-canvas"
              id="heroPlayCanvas"
              width="960"
              height="448"
              aria-label="Playable Godot 4.7 Knight 2D Platformer canvas"
            ></canvas>
            <div class="cartridge-controls">
              <div class="cartridge-pad">
                <button type="button" class="pad-btn" id="heroPadLeft">Left</button>
                <button type="button" class="pad-btn" id="heroPadRight">Right</button>
                <button type="button" class="pad-btn" id="heroPadJump">Jump</button>
                <button type="button" class="pad-btn" id="heroPadReset">Reset</button>
                <button type="button" class="pad-btn" id="heroPadSound" aria-pressed="false">SFX: OFF</button>
                <button type="button" class="pad-btn" id="heroPadFullscreen" aria-pressed="false" aria-label="Enter fullscreen mode">Fullscreen</button>
              </div>
              <span class="cartridge-hint">A/D + Space</span>
            </div>
          </div>
        </div>
      </div>

      <div class="studio-toast" id="studioToast" role="status" aria-live="polite">Email copied!</div>
    </div>
  `;

  initEyesPreloader();
  initPortraitWaveDissolve();
  barrelController = initCylinderDrumShowcase();
  initCylinderAmbientDust();
  initVideoScrollChoreography();
  initContactAndModal();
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
    window.setTimeout(() => loader.classList.add("is-done"), 580);
  };

  loader.addEventListener("click", dismiss);
  window.addEventListener("keydown", (e) => {
    if (!dismissed && (e.key === "Escape" || e.key === "Enter" || e.key === " ")) dismiss();
  });
  window.setTimeout(dismiss, 1650);
}

// ============================================================
// 2. HERO PORTRAIT WAVE + DOT DISSOLVE (z_011)
// ============================================================
function initPortraitWaveDissolve() {
  const box = document.getElementById("heroPortraitBox");
  const img = document.getElementById("heroPortraitImg");
  const canvas = document.getElementById("heroPortraitDots");
  if (!box || !img || !canvas || !canvas.getContext) return;

  const sample = 48;
  let dots = [];
  let pointer = { x: 0, y: 0, active: false };
  let pinned = false;
  let phase = 0;

  const sampleImg = () => {
    if (!img.complete || img.naturalWidth === 0) return;
    const off = document.createElement("canvas");
    off.width = sample;
    off.height = sample;
    const octx = off.getContext("2d");
    octx.drawImage(img, 0, 0, sample, sample);
    const data = octx.getImageData(0, 0, sample, sample).data;
    dots = [];
    for (let y = 0; y < sample; y++) {
      for (let x = 0; x < sample; x++) {
        const i = (y * sample + x) * 4;
        const lum = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
        if (lum < 0.72) {
          dots.push({
            nx: (x + 0.5) / sample,
            ny: (y + 0.5) / sample,
            r: Math.max(1.1, (1 - lum) * 3.1)
          });
        }
      }
    }
  };

  if (img.complete) sampleImg();
  else img.addEventListener("load", sampleImg, { once: true });

  const reduced = prefersReducedMotion();
  const draw = () => {
    const w = box.clientWidth || 340;
    const h = box.clientHeight || 340;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);

    if ((pointer.active || pinned) && dots.length > 0 && !reduced) {
      phase += 0.08;
      const rad = Math.min(w, h) * 0.46;

      ctx.save();
      ctx.beginPath();
      for (let a = 0; a <= 48; a++) {
        const th = (a / 48) * Math.PI * 2;
        const wobble = rad + Math.sin(th * 4 + phase) * 14 + Math.cos(th * 3 - phase * 0.8) * 9;
        const vx = pointer.x + Math.cos(th) * wobble;
        const vy = pointer.y + Math.sin(th) * wobble;
        if (a === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      ctx.fillStyle = "rgba(214, 211, 203, 0.94)";
      ctx.fill();
      ctx.clip();

      // Organic contour ribbon wave pattern matching video dissolve
      ctx.strokeStyle = "rgba(20, 20, 20, 0.2)";
      ctx.lineWidth = 1;
      for (let row = 0; row < h; row += 10) {
        ctx.beginPath();
        for (let col = 0; col <= w; col += 14) {
          const wy = row + Math.sin(col * 0.03 + phase) * 6;
          if (col === 0) ctx.moveTo(col, wy);
          else ctx.lineTo(col, wy);
        }
        ctx.stroke();
      }

      for (const d of dots) {
        const px = d.nx * w;
        const py = d.ny * h;
        const dist = Math.hypot(px - pointer.x, py - pointer.y);
        if (dist > rad + 20) continue;
        const waveShift = Math.sin(py * 0.04 + phase) * 6;
        ctx.fillStyle = "rgba(20, 20, 20, 0.82)";
        ctx.beginPath();
        ctx.arc(px + waveShift, py, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (!reduced) window.requestAnimationFrame(draw);
  };

  if (!reduced) window.requestAnimationFrame(draw);

  box.addEventListener("mousemove", (e) => {
    const r = box.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.active = true;
  });
  box.addEventListener("mouseleave", () => { pointer.active = false; });
  box.addEventListener("click", () => {
    pinned = !pinned;
    if (pinned) {
      const r = box.getBoundingClientRect();
      pointer.x = r.width * 0.54;
      pointer.y = r.height * 0.44;
    }
  });
}

// ============================================================
// 3. OBSIDIAN FLOATING DUST + STICKY 3D CYLINDRICAL DRUM
// ============================================================
function initCylinderAmbientDust() {
  const canvas = document.getElementById("cylAmbientCanvas");
  const runway = document.getElementById("cylinder-showcase");
  if (!canvas || !runway || !canvas.getContext || prefersReducedMotion()) return;

  const motes = Array.from({ length: 42 }, (_, i) => ({
    x: (i * 0.6180339) % 1,
    y: (i * 0.381966) % 1,
    r: 0.9 + (i % 3) * 0.55,
    vx: (i % 2 === 0 ? 1 : -1) * (0.006 + (i % 4) * 0.003),
    vy: -(0.009 + (i % 5) * 0.003)
  }));

  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const w = runway.clientWidth || 1280;
    const h = window.innerHeight || 860;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
    for (const m of motes) {
      m.x = (m.x + m.vx * dt + 1) % 1;
      m.y = (m.y + m.vy * dt + 1) % 1;
      ctx.beginPath();
      ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    window.requestAnimationFrame(loop);
  };
  window.requestAnimationFrame(loop);
}

function initCylinderDrumShowcase() {
  const track = document.getElementById("cylTrack");
  const filterBar = document.getElementById("cylFilterBar");
  const counterEl = document.getElementById("cylCounter");
  const activeNote = document.getElementById("cylActiveTitleNote");
  const prevBtn = document.getElementById("cylPrevBtn");
  const nextBtn = document.getElementById("cylNextBtn");
  const runway = document.getElementById("cylinder-showcase");
  if (!track || !appState?.projects?.length) return null;

  let filtered = appState.projects.slice();
  let slides = [];
  let manualOffset = 0;

  const renderSlides = (filterId) => {
    filtered = appState.projects.filter((p) => (filterId === "all" ? true : p.category === filterId));
    if (!filtered.length) filtered = appState.projects.slice();
    manualOffset = 0;

    track.innerHTML = filtered
      .map((p) => {
        const href = p.route ? esc(p.route) : `project/?id=${encodeURIComponent(p.id)}`;
        const media = p.previewGif
          ? `<img src="${esc(p.previewGif)}" alt="${esc(p.title)} visual" class="vh-cyl-slide-bg" />`
          : `<div class="vh-cyl-slide-bg" style="background: radial-gradient(circle at 50% 42%, #24242a 0%, #09090b 75%);"></div>`;

        const godotBtn = p.id === "godot-games"
          ? `<button type="button" class="vh-pill-cta-outline js-open-godot-btn">${iconSvg("play", 13)} <span>Play 2D Demo</span></button>`
          : "";

        const liveAppBtn = p.id === "balance-lab" && p.playUrl
          ? `<a href="${esc(p.playUrl)}" target="_blank" rel="noopener noreferrer" class="vh-pill-cta-outline js-open-balancelab-btn">${iconSvg("play", 13)} <span>Open Live App ↗</span></a>`
          : "";

        const goldStrips = p.id === "balance-lab"
          ? `<span class="vh-cyl-gold-strip vh-cyl-gold-strip-top" aria-hidden="true"></span><span class="vh-cyl-gold-strip vh-cyl-gold-strip-bottom" aria-hidden="true"></span>`
          : "";

        return `
          <article class="vh-cyl-slide" data-id="${esc(p.id)}" data-href="${href}">
            ${media}
            ${goldStrips}
            <a href="${href}" class="vh-cyl-slide-hit" aria-label="Open ${esc(p.title)} project page"></a>
            <div class="vh-cyl-slide-overlay">
              <span class="vh-cyl-kicker">${esc(p.categoryTag || p.category)}</span>
              <h3 class="vh-cyl-title">${esc(p.title)}</h3>
              <p class="vh-cyl-hook">${esc(p.hook)}</p>
              <div class="vh-cyl-actions">
                <span class="vh-pill-cta-white" aria-hidden="true">VIEW PROJECT ↗</span>
                ${godotBtn}${liveAppBtn}
              </div>
            </div>
          </article>`;
      })
      .join("");

    slides = Array.from(track.querySelectorAll(".vh-cyl-slide"));
    track.querySelectorAll(".js-open-godot-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openGodotModal();
      });
    });
  };

  const applyDrumPosition = (floatIdx) => {
    const total = filtered.length;
    if (!total) return;
    const clamped = Math.max(0, Math.min(total - 1, floatIdx));
    const active = Math.min(total - 1, Math.max(0, Math.round(clamped)));

    if (counterEl) {
      counterEl.textContent = `${String(active + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
    }
    if (activeNote && filtered[active]) {
      activeNote.textContent = filtered[active].title;
    }
    if (runway) {
      runway.classList.toggle("is-balancelab-active", filtered[active]?.id === "balance-lab");
    }

    slides.forEach((slide, i) => {
      const delta = i - clamped;
      const abs = Math.abs(delta);
      const visible = abs <= 2.1;
      const clickable = visible && abs <= 1.75;
      const ty = delta * 360;
      const tz = -abs * 180;
      const rotX = -delta * 30;
      const sc = Math.max(0.72, 1 - abs * 0.14);

      slide.style.transform = `translate3d(0, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      slide.style.opacity = visible ? String(Math.max(0.18, 1 - abs * 0.36).toFixed(2)) : "0";
      slide.style.zIndex = String(30 - Math.round(abs * 10));
      slide.style.pointerEvents = clickable ? "auto" : "none";
      slide.classList.toggle("is-clickable", clickable);
      slide.classList.toggle("is-center", abs < 0.45);
    });
  };

  const jumpToSlide = (targetIdx) => {
    const total = filtered.length;
    if (!runway || total <= 1) return;
    const safeIdx = ((targetIdx % total) + total) % total;
    const span = Math.max(1, runway.offsetHeight - window.innerHeight);
    const pTarget = (safeIdx / Math.max(1, total - 1)) * 0.84;
    const targetY = runway.offsetTop + pTarget * span;
    if (prefersReducedMotion()) {
      manualOffset = safeIdx;
      applyDrumPosition(manualOffset);
    } else {
      window.scrollTo({ top: targetY, behavior: "smooth" });
    }
  };

  prevBtn?.addEventListener("click", () => {
    const total = filtered.length;
    const cur = getCurrentApproxIndex();
    jumpToSlide(cur - 1 < 0 ? total - 1 : cur - 1);
  });

  nextBtn?.addEventListener("click", () => {
    const total = filtered.length;
    const cur = getCurrentApproxIndex();
    jumpToSlide((cur + 1) % total);
  });

  function getCurrentApproxIndex() {
    if (!runway || prefersReducedMotion()) return manualOffset;
    const span = Math.max(1, runway.offsetHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, (window.scrollY - runway.offsetTop) / span));
    const idxFloat = Math.min(1, p / 0.84) * Math.max(0, filtered.length - 1);
    return Math.round(idxFloat);
  }

  filterBar?.addEventListener("click", (e) => {
    const btn = e.target.closest(".vh-cyl-filter-btn");
    if (!btn || btn.classList.contains("active")) return;
    filterBar.querySelectorAll(".vh-cyl-filter-btn").forEach((b) => {
      const on = b === btn;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    renderSlides(btn.dataset.filter || "all");
    applyDrumPosition(0);
    if (runway && !prefersReducedMotion()) {
      window.scrollTo({ top: runway.offsetTop + 16, behavior: "smooth" });
    }
  });

  renderSlides("all");
  applyDrumPosition(0);

  return {
    getCount: () => filtered.length,
    applyDrumPosition
  };
}

// ============================================================
// 4, 5 & 6. UNIFIED 60FPS VIDEO CHOREOGRAPHY
// ============================================================
function initVideoScrollChoreography() {
  const heroRunway = document.getElementById("heroRunway");
  const topBar = document.getElementById("vhTopBar");
  const heroCenter = document.getElementById("vhHeroCenterInner");
  const heroWordmark = document.getElementById("heroWordmarkBleed");
  const portalPill = document.getElementById("heroPortalPill");
  const pillLetters = document.getElementById("heroPillLetters");

  const cylRunway = document.getElementById("cylinder-showcase");
  const cylVeil = document.getElementById("cylBrightVeil");

  const kineticBlock = document.getElementById("kineticWordsBlock");
  const words = kineticBlock ? Array.from(kineticBlock.querySelectorAll(".vh-k-word")) : [];
  const pillImgs = kineticBlock ? Array.from(kineticBlock.querySelectorAll(".vh-k-pill-img")) : [];

  const svcRunway = document.getElementById("capabilities");
  const svcRail = document.getElementById("servicesRail");

  const cookRunway = document.getElementById("contact");
  const cookBox = document.getElementById("cookMediaBox");
  const cookImg = document.getElementById("cookBgImg");
  const cookScrim = document.getElementById("cookScrim");
  const cookLeft = document.getElementById("cookWordLeft");
  const cookRight = document.getElementById("cookWordRight");
  const cookFormLayer = document.getElementById("cookFormLayer");

  if (prefersReducedMotion()) return;

  const progressOf = (el) => {
    if (!el) return 0;
    const span = Math.max(1, el.offsetHeight - window.innerHeight);
    return Math.min(1, Math.max(0, (window.scrollY - el.offsetTop) / span));
  };

  let smHero = 0;
  let smCyl = 0;
  let smKin = 0.2;
  let smSvc = 0;
  let smCook = 0;

  const tick = () => {
    const vh = window.innerHeight || 860;
    const vw = window.innerWidth || 1280;

    // STAGE 2: Hero Wordmark lift + WORK Portal Pill scale exponential zoom -> pitch black
    if (heroRunway) {
      smHero += (progressOf(heroRunway) - smHero) * 0.2;
      const t1 = Math.min(1, smHero / 0.48);
      const t2 = Math.max(0, (smHero - 0.48) / 0.52);

      if (heroCenter) {
        heroCenter.style.transform = `translate3d(0, ${(-t1 * 18).toFixed(2)}vh, 0)`;
        heroCenter.style.opacity = String(Math.max(0, 1 - t1 * 1.25).toFixed(3));
      }
      if (topBar) {
        topBar.style.opacity = String(Math.max(0, 1 - t1 * 1.9).toFixed(3));
      }
      if (heroWordmark) {
        heroWordmark.style.transform = `translate3d(0, ${(-t1 * 56).toFixed(2)}vh, 0) rotate(${(-t1 * 2.1).toFixed(2)}deg)`;
      }
      if (portalPill) {
        const pillTopPct = 104 - t1 * 48;
        const scale = 1 + Math.pow(t2, 1.4) * 40;
        portalPill.style.top = `${pillTopPct.toFixed(1)}%`;
        portalPill.style.opacity = t1 < 0.08 ? "0" : "1";
        portalPill.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(3)})`;
      }
      if (pillLetters) {
        pillLetters.style.opacity = String(Math.max(0, 1 - t2 * 3.8).toFixed(2));
      }
    }

    // STAGE 3: Sticky 3D Cylindrical Drum Rotation + Tail Light Veil Fade
    if (cylRunway && barrelController) {
      smCyl += (progressOf(cylRunway) - smCyl) * 0.18;
      const total = barrelController.getCount();
      const drumFloat = Math.min(1, smCyl / 0.84) * Math.max(0, total - 1);
      barrelController.applyDrumPosition(drumFloat);

      if (cylVeil) {
        const veilP = Math.max(0, (smCyl - 0.84) / 0.16);
        cylVeil.style.opacity = String(veilP.toFixed(3));
      }
    }

    // STAGE 4: Kinetic Statement word-by-word darkening
    if (kineticBlock && words.length > 0) {
      const r = kineticBlock.getBoundingClientRect();
      const tgtK = Math.min(1, Math.max(0.16, (vh * 0.9 - r.top) / Math.max(220, r.height * 0.95)));
      smKin += (tgtK - smKin) * 0.16;
      const lit = Math.ceil(smKin * words.length);
      words.forEach((w, idx) => w.classList.toggle("is-lit", idx < lit));
      pillImgs.forEach((img, idx) => {
        const sc = (0.92 + smKin * 0.1).toFixed(3);
        const rot = ((idx % 2 === 0 ? -1 : 1) * (1 - smKin) * 4).toFixed(2);
        img.style.transform = `translateY(-0.08em) rotate(${rot}deg) scale(${sc})`;
      });
    }

    // STAGE 5: Sticky SERVICES Wordmark + Sliding Frosted Glass Cards Over Letters
    if (svcRunway && svcRail) {
      if (vw <= 900) {
        svcRail.style.transform = "";
      } else {
        smSvc += (progressOf(svcRunway) - smSvc) * 0.16;
        const startX = vw * 0.52;
        const endX = -(Math.max(400, svcRail.scrollWidth - vw * 0.82));
        const curX = startX + smSvc * (endX - startX);
        svcRail.style.transform = `translate3d(${curX.toFixed(1)}px, 0, 0)`;
      }
    }

    // STAGE 6: "LET'S COOK" Center Image Zoom -> Blurred Studio Backdrop + Form Fade
    if (cookRunway && cookBox) {
      smCook += (progressOf(cookRunway) - smCook) * 0.16;
      const zP = Math.min(1, smCook / 0.58);
      const bP = Math.max(0, (smCook - 0.56) / 0.36);
      const scale = vw > 900 ? 0.34 + zP * 0.72 : 0.65 + zP * 0.4;

      cookBox.style.transform = `scale(${scale.toFixed(3)})`;
      if (cookImg) {
        const blurPx = bP * 14;
        const bright = 1 - bP * 0.28;
        cookImg.style.filter = `blur(${blurPx.toFixed(1)}px) brightness(${bright.toFixed(2)})`;
      }
      if (cookScrim) {
        cookScrim.style.opacity = String(bP.toFixed(3));
      }
      const wordPush = zP * 220;
      const wordFade = Math.max(0, 1 - zP * 1.45);
      if (cookLeft) {
        cookLeft.style.transform = `translate3d(${(-wordPush).toFixed(1)}px, 0, 0)`;
        cookLeft.style.opacity = String(wordFade.toFixed(2));
      }
      if (cookRight) {
        cookRight.style.transform = `translate3d(${wordPush.toFixed(1)}px, 0, 0)`;
        cookRight.style.opacity = String(wordFade.toFixed(2));
      }
      if (cookFormLayer) {
        const fOp = Math.min(1, Math.max(0, bP * 1.15));
        cookFormLayer.style.opacity = String(fOp.toFixed(3));
        cookFormLayer.style.transform = `translate3d(0, ${((1 - fOp) * 24).toFixed(1)}px, 0)`;
        cookFormLayer.classList.toggle("is-active", fOp > 0.35);
      }
    }

    window.requestAnimationFrame(tick);
  };

  window.requestAnimationFrame(tick);
}

// ============================================================
// CONTACT FORM, PORTAL CLICK JUMP & GODOT 2D MODAL
// ============================================================
function openGodotModal() {
  const modal = document.getElementById("godotPlayModal");
  if (!modal) return;
  modal.hidden = false;
  if (!godotModalMounted && typeof window.mountGodotKnightGame === "function") {
    godotModalMounted = true;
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

function initContactAndModal() {
  document.getElementById("openGodotQuickBtn")?.addEventListener("click", openGodotModal);
  document.getElementById("closeGodotModalBtn")?.addEventListener("click", () => {
    const m = document.getElementById("godotPlayModal");
    if (m) m.hidden = true;
  });

  document.getElementById("heroPortalPill")?.addEventListener("click", (e) => {
    e.preventDefault();
    const cyl = document.getElementById("cylinder-showcase");
    if (cyl) {
      window.scrollTo({ top: cyl.offsetTop + 120, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    }
  });

  document.getElementById("copyEmailBtn")?.addEventListener("click", () => {
    const email = appState?.profile?.email || "hitensolanki1018@gmail.com";
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(() => showToast(`Copied: ${email}`)).catch(() => showToast(email));
    } else {
      showToast(email);
    }
  });

  document.getElementById("contactForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("contactName")?.value?.trim() || "";
    const email = document.getElementById("contactEmail")?.value?.trim() || "";
    const msg = document.getElementById("contactMsg")?.value?.trim() || "";
    const targetEmail = appState?.profile?.email || "hitensolanki1018@gmail.com";
    const subject = encodeURIComponent(`Portfolio Inquiry from ${name || "Visitor"}`);
    const body = encodeURIComponent(`From: ${name} (${email})\n\n${msg}`);
    showToast("Opening email client...");
    window.location.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
  });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      const m = document.getElementById("godotPlayModal");
      if (m && !m.hidden) m.hidden = true;
    }
  });
}

async function fetchGithubActivity(username, fallbackUrl) {
  const container = document.getElementById("githubFeed");
  if (!container || !username) return;
  try {
    const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=4`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const repos = await res.json();
    if (!Array.isArray(repos) || !repos.length) return;
    container.innerHTML = repos
      .map((r) => `<a href="${esc(r.html_url)}" target="_blank" rel="noopener noreferrer" class="vh-cook-repo-pill">${esc(r.name)} · ${esc(r.language || "Code")}</a>`)
      .join("");
  } catch {
    container.innerHTML = `<a href="${esc(fallbackUrl)}" target="_blank" rel="noopener noreferrer" class="vh-cook-repo-pill">@${esc(username)}</a>`;
  }
}

function showToast(text) {
  const t = document.getElementById("studioToast");
  if (!t) return;
  t.textContent = text;
  t.classList.add("show");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 2600);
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
