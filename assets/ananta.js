/**
 * ANANTA — Complete 4-Season Interactive Storytelling Experience (/projects/ananta/)
 * Loads verbatim manuscript paragraphs from ../../data/ananta-manuscript.json,
 * renders a Mittaria-inspired 4-column Season Landing view, distinct environmental layers
 * (especially Season 1: The Mill), and a high-contrast Chapter Reading interface.
 */

const esc = (s) =>
  String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

let manuscript = null;
let calmMode = false;

function buildPlaceholderSlotHtml(tag, title, desc) {
  return `
    <div class="media-slot-frame">
      <div class="media-slot-head">
        <span class="media-slot-badge">${esc(tag)}</span>
        <span class="media-slot-status">Artwork Slot</span>
      </div>
      <div class="media-slot-body">
        <div class="media-slot-title">${esc(title)}</div>
        <p>${esc(desc)}</p>
      </div>
    </div>
  `;
}

function getAmbientSvg(seasonId) {
  if (seasonId === "season-1") {
    // Season One: The Mill — slow rotating gears, timber silhouettes, dust motes
    return `
      <svg class="an-ambient-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g class="env-mill-wheel" stroke="#ff7c3a" stroke-width="1.4" fill="none">
          <circle cx="240" cy="260" r="190" />
          <circle cx="240" cy="260" r="132" stroke-dasharray="12 10" />
          <circle cx="240" cy="260" r="36" />
          <line x1="50" y1="260" x2="430" y2="260" />
          <line x1="240" y1="70" x2="240" y2="450" />
          <line x1="106" y1="126" x2="374" y2="394" />
          <line x1="106" y1="394" x2="374" y2="126" />
        </g>
        <g class="env-mill-wheel-2" stroke="#939db4" stroke-width="1.2" fill="none">
          <circle cx="1260" cy="620" r="240" />
          <circle cx="1260" cy="620" r="170" stroke-dasharray="8 14" />
          <line x1="1020" y1="620" x2="1500" y2="620" />
          <line x1="1260" y1="380" x2="1260" y2="860" />
        </g>
        <g fill="#ff7c3a">
          <circle class="env-mote" cx="140" cy="520" r="2" />
          <circle class="env-mote" cx="1290" cy="180" r="2.5" />
          <circle class="env-mote" cx="980" cy="740" r="2" />
          <circle class="env-mote" cx="310" cy="790" r="2" />
        </g>
      </svg>
    `;
  }
  if (seasonId === "season-2") {
    // Season Two: The Bloodline Loop — 14 concentric temporal rings
    return `
      <svg class="an-ambient-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g class="env-loop-orbit" stroke="#68a8ff" stroke-width="1.1" fill="none">
          <circle cx="720" cy="440" r="420" stroke-dasharray="6 14" />
          <circle cx="720" cy="440" r="340" />
          <circle cx="720" cy="440" r="260" stroke-dasharray="12 8" />
          <circle cx="720" cy="440" r="180" />
        </g>
      </svg>
    `;
  }
  if (seasonId === "season-3") {
    // Season Three: The Lost Girl — calm rain & nocturnal meridian lines
    return `
      <svg class="an-ambient-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g stroke="#7cc6ba" stroke-width="1" stroke-dasharray="18 28">
          <line x1="160" y1="0" x2="120" y2="900" />
          <line x1="290" y1="0" x2="250" y2="900" />
          <line x1="1160" y1="0" x2="1120" y2="900" />
          <line x1="1310" y1="0" x2="1270" y2="900" />
        </g>
      </svg>
    `;
  }
  // Season Four: World 3 — 1850 origin horizon lines
  return `
    <svg class="an-ambient-svg" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g stroke="#e4a853" stroke-width="1.1" fill="none">
        <line x1="0" y1="680" x2="1440" y2="680" stroke-dasharray="6 10" />
        <circle cx="720" cy="680" r="320" />
      </g>
    </svg>
  `;
}

function getPillarBackground(seasonNum) {
  return `
    <svg class="an-pillar-bg-svg" viewBox="0 0 280 380" fill="none" aria-hidden="true">
      <circle cx="140" cy="190" r="${60 + seasonNum * 18}" stroke="currentColor" stroke-width="1.2" stroke-dasharray="4 6"/>
      <line x1="140" y1="20" x2="140" y2="360" stroke="currentColor" stroke-width="0.9"/>
      <polygon points="140,68 188,190 140,312 92,190" stroke="currentColor" stroke-width="1"/>
    </svg>
  `;
}

function renderTopBar(routeState) {
  return `
    <header class="ananta-topbar">
      <div class="wrap">
        <div class="an-top-links">
          <a href="../../#projects" class="an-nav-link">Portfolio</a>
          <a href="#landing" class="an-nav-link ${routeState.mode === "landing" ? "active" : ""}">Overview</a>
          <a href="#season-1" class="an-nav-link ${routeState.mode === "season" ? "active" : ""}">Seasons</a>
          <a href="#s1-ch1" class="an-nav-link ${routeState.mode === "chapter" ? "active" : ""}">Read</a>
        </div>

        <a href="#landing" class="an-crest" aria-label="ANANTA Landing Home">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true">
            <circle cx="12" cy="12" r="8" />
            <circle cx="12" cy="12" r="2.5" />
          </svg>
          <span>ANANTA</span>
        </a>

        <div class="an-top-tools">
          <button type="button" class="an-calm-btn ${calmMode ? "on" : ""}" id="toggleCalmModeBtn" aria-pressed="${calmMode ? "true" : "false"}">
            <span>${calmMode ? "Calm Mode: ON" : "Calm Mode: OFF"}</span>
          </button>
          <a href="../../#projects" class="btn btn-ghost btn-sm">Back</a>
        </div>
      </div>
    </header>
  `;
}

function renderLandingView() {
  const firstSeason = manuscript.seasons[0];
  const firstChapter = firstSeason?.chapters?.[0];

  return `
    ${renderTopBar({ mode: "landing" })}
    <main>
      <section class="ananta-hero">
        <div class="wrap">
          <div class="ananta-hero-grid">
            <div>
              <h1 class="an-main-title">${esc(manuscript.title)}</h1>
              <div class="an-subtagline">An original science-fiction narrative · 4 Seasons · ${esc(manuscript.author)}</div>
              ${manuscript.synopsis.map((p) => `<p class="an-synopsis-text">${esc(p)}</p>`).join("")}
              <div class="hero-cta-row" style="margin-top: 24px;">
                <a href="#${esc(firstChapter?.id || "s1-ch1")}" class="btn btn-primary">ENTER THE STORY</a>
                <a href="#seasons-directory" class="btn btn-ghost">Explore All 4 Seasons</a>
              </div>
            </div>

            <div class="an-emblem-card">
              <div class="media-slot-head">
                <span class="media-slot-badge">CENTRAL MYSTERY SCHEMATIC</span>
                <span class="media-slot-status">13 Splits -> 14th Circle</span>
              </div>
              <svg class="an-emblem-svg" viewBox="0 0 360 180" fill="none" aria-label="World Splitter Astrolabe Emblem">
                <circle cx="180" cy="90" r="72" stroke="currentColor" stroke-width="1.2" stroke-opacity="0.45" />
                <circle class="an-ring-spin" cx="180" cy="90" r="56" stroke="#ff7c3a" stroke-width="1.5" stroke-dasharray="10 8" />
                <circle class="an-ring-spin-rev" cx="180" cy="90" r="38" stroke="#68a8ff" stroke-width="1.3" stroke-dasharray="5 6" />
                <circle cx="180" cy="90" r="14" stroke="#e4a853" stroke-width="1.6" />
              </svg>
              <div class="media-slot-body">
                <div class="media-slot-title">Astimost Mill · Diya / Diyana · World Splitter</div>
                <p>Select any season below to enter its dedicated reading environment with the complete, unedited manuscript.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4-COLUMN VERTICAL SEASON DIRECTORY (MITTARIA-INSPIRED ARCHITECTURE) -->
      <section class="ananta-seasons-band" id="seasons-directory">
        <div class="wrap">
          <div class="section-head">
            <div>
              <h2>Season Directory</h2>
              <p>Four interconnected seasons preserved verbatim from the manuscript.</p>
            </div>
          </div>

          <div class="an-seasons-columns">
            ${manuscript.seasons
              .map(
                (s, idx) => `
                <a href="#${esc(s.id)}" class="an-season-pillar" data-season="${esc(s.id)}">
                  ${getPillarBackground(idx + 1)}
                  <div class="an-pillar-top">
                    <div class="an-pillar-num">SEASON ${esc(s.number)} · ${s.chapters.length} CHAPTERS</div>
                    <h3 class="an-pillar-title">${esc(s.title)}</h3>
                    <p class="an-pillar-sub">${esc(s.heading)}</p>
                    <div class="an-pillar-setting">${esc(s.setting)}</div>
                  </div>
                  <div class="an-pillar-foot">
                    <span>ENTER SEASON</span>
                    <span>-></span>
                  </div>
                </a>`
              )
              .join("")}
          </div>

          <div class="an-pillar-slot-strip">
            ${buildPlaceholderSlotHtml(
              "[ANANTA COVER ART]",
              "Main Novel / Key Art Slot",
              "Reserved for bespoke cover art for ANANTA — The Eternal of Love."
            )}
            ${buildPlaceholderSlotHtml(
              "[THE MILL ENVIRONMENT]",
              "Astimost Mill Visual Slot",
              "Reserved for Season 01 industrial mill illustration or Godot 3D scene capture."
            )}
            ${buildPlaceholderSlotHtml(
              "[CHAPTER ILLUSTRATIONS]",
              "Season & Scene Illustration Slots",
              "Reserved for uploaded chapter keyframe scenes and character portraits."
            )}
          </div>
        </div>
      </section>
    </main>
  `;
}

function renderSeasonOverview(season) {
  const firstChap = season.chapters[0];
  const sIdx = manuscript.seasons.findIndex((x) => x.id === season.id);
  const nextSeason = manuscript.seasons[(sIdx + 1) % manuscript.seasons.length];

  return `
    ${renderTopBar({ mode: "season" })}
    <div class="ananta-stage-wrap">
      <div class="an-ambient-layer">${getAmbientSvg(season.id)}</div>
      <div class="wrap an-stage-content">
        <div class="an-season-overview-box">
          <div class="detail-crumb-row">
            <a href="#landing" class="detail-back-link"><- ANANTA Landing Overview</a>
            <span class="card-cat-tag" style="position: static;">SEASON ${esc(season.number)} · ${esc(season.setting)}</span>
          </div>

          <h1 class="detail-title" style="margin-bottom: 8px;">${esc(season.heading)}: ${esc(season.title)}</h1>
          <p class="detail-hook" style="margin-bottom: 24px;">
            ${season.id === "season-1"
              ? "Set in the cold stillness outside Astimost Mill, where thirteen dormant reactors flicker in the dark and Het Solanki begins a new chapter in March 2027."
              : season.id === "season-2"
              ? "Henry Solanki steps out of the azure sphere into Astimost 1900 — uncovering an unbroken bloodline loop connecting thirteen fractured realities."
              : season.id === "season-3"
              ? "Across 1898 floods, 1924 disappearances, and 1945 reunions, Noa's desperate tampering creates the exact cycle he tried to escape."
              : "Uncovering Scientist Xavier's 1850 autobiography and returning along a rain-slicked bridge road before reality ever splintered."}
          </p>

          <div class="hero-cta-row">
            ${firstChap ? `<a href="#${esc(firstChap.id)}" class="btn btn-primary">Start ${esc(firstChap.label)}</a>` : ""}
            <a href="#${esc(nextSeason.id)}" class="btn btn-ghost">Next: ${esc(nextSeason.heading)} -></a>
          </div>
        </div>

        <div style="margin-bottom: 24px;">
          ${buildPlaceholderSlotHtml(
            season.id === "season-1" ? "[SEASON ONE VISUAL · THE MILL]" : `[SEASON ${season.number} VISUAL]`,
            `${season.heading} · Atmospheric Scene Illustration Slot`,
            `Reserved for future illustration matching "${season.setting}". Ambient backdrop shifts subtly without obstructing reader legibility.`
          )}
        </div>

        <div class="an-season-overview-box">
          <div class="drawer-block-label">CHAPTER DIRECTORY // ${season.chapters.length} CHAPTERS</div>
          <div class="an-chapter-grid">
            ${season.chapters
              .map(
                (ch) => `
                <a href="#${esc(ch.id)}" class="an-chapter-card">
                  <span class="an-chapter-num">CHAPTER ${esc(ch.number)}</span>
                  <span class="an-chapter-title">${esc(ch.title)}</span>
                  <span class="an-chapter-excerpt">${esc((ch.paragraphs[0] || "").slice(0, 128))}...</span>
                </a>`
              )
              .join("")}
          </div>
        </div>
      </div>
    </div>
  `;
}

function getFlattenedChapters() {
  const all = [];
  for (const s of manuscript.seasons) {
    for (const c of s.chapters) {
      all.push({ season: s, chapter: c });
    }
  }
  return all;
}

function renderChapterReader(season, chapter) {
  const flat = getFlattenedChapters();
  const flatIdx = flat.findIndex((item) => item.chapter.id === chapter.id);
  const prevItem = flatIdx > 0 ? flat[flatIdx - 1] : null;
  const nextItem = flatIdx >= 0 && flatIdx < flat.length - 1 ? flat[flatIdx + 1] : null;
  const isVeryLast = flatIdx === flat.length - 1;

  return `
    ${renderTopBar({ mode: "chapter" })}
    <div class="ananta-stage-wrap">
      <div class="an-ambient-layer">${getAmbientSvg(season.id)}</div>
      <div class="wrap an-stage-content">
        <div class="an-reader-layout">
          <aside class="an-reader-sidebar" aria-label="Chapter directory">
            <div class="drawer-block-label">${esc(season.heading.toUpperCase())}</div>
            <div style="font-size: 0.9375rem; font-weight: 700; margin-bottom: 12px;">${esc(season.title)}</div>
            <a href="#${esc(season.id)}" class="btn btn-ghost btn-sm" style="width: 100%; margin-bottom: 12px;">Season Overview</a>
            <div class="an-dir-list">
              ${season.chapters
                .map(
                  (c) => `
                  <a href="#${esc(c.id)}" class="an-dir-btn ${c.id === chapter.id ? "active" : ""}">
                    ${esc(c.number)}. ${esc(c.title)}
                  </a>`
                )
                .join("")}
            </div>
            <div style="margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--an-border);">
              <div class="drawer-block-label" style="margin-bottom: 8px;">ALL SEASONS</div>
              <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                ${manuscript.seasons
                  .map(
                    (s) =>
                      `<a href="#${esc(s.id)}" class="pad-btn" style="text-decoration: none; ${s.id === season.id ? "border-color: var(--an-s1); color: var(--an-s1);" : ""}">S${esc(s.number)}</a>`
                  )
                  .join("")}
              </div>
            </div>
          </aside>

          <article class="an-reader-article">
            <div class="an-progress-bar" aria-label="Reading scroll progress">
              <div class="an-progress-fill" id="anProgressFill"></div>
            </div>

            <div class="an-reader-meta-row">
              <span class="an-kicker" style="margin-bottom: 0;">${esc(season.heading)} · ${esc(season.title)}</span>
              <span class="an-pillar-setting">${esc(chapter.label)} · Part ${flatIdx + 1} of ${flat.length}</span>
            </div>

            <h1 class="an-chapter-h1">${esc(chapter.title)}</h1>

            <div class="an-prose-body">
              ${chapter.paragraphs.map((para) => `<p>${esc(para)}</p>`).join("")}
            </div>

            ${
              isVeryLast
                ? `<div class="an-epilogue-card">
                    <strong>${esc(manuscript.epilogueTitle)}</strong> — ${esc(manuscript.epilogueNote)}
                  </div>`
                : ""
            }

            <nav class="an-reader-nav" aria-label="Chapter pagination">
              ${
                prevItem
                  ? `<a href="#${esc(prevItem.chapter.id)}" class="btn btn-ghost">
                      <- Prev: ${esc(prevItem.chapter.title)}
                    </a>`
                  : `<a href="#${esc(season.id)}" class="btn btn-ghost"><- Season Overview</a>`
              }
              <a href="#${esc(season.id)}" class="btn btn-ghost">Season Directory</a>
              ${
                nextItem
                  ? `<a href="#${esc(nextItem.chapter.id)}" class="btn btn-primary">
                      Next: ${esc(nextItem.chapter.title)} ->
                    </a>`
                  : `<a href="#landing" class="btn btn-primary">Return to ANANTA Overview</a>`
              }
            </nav>
          </article>
        </div>
      </div>
    </div>
  `;
}

function resolveRoute() {
  const hash = (window.location.hash || "#landing").replace(/^#/, "").trim();
  if (!hash || hash === "landing" || hash === "seasons-directory" || hash === "anantaApp") {
    return { type: "landing" };
  }
  const season = manuscript.seasons.find((s) => s.id === hash);
  if (season) return { type: "season", season };

  for (const s of manuscript.seasons) {
    const ch = s.chapters.find((c) => c.id === hash);
    if (ch) return { type: "chapter", season: s, chapter: ch };
  }
  return { type: "landing" };
}

function wireCommonControls() {
  const calmBtn = document.getElementById("toggleCalmModeBtn");
  calmBtn?.addEventListener("click", () => {
    calmMode = !calmMode;
    document.body.classList.toggle("calm-mode", calmMode);
    calmBtn.classList.toggle("on", calmMode);
    calmBtn.setAttribute("aria-pressed", calmMode ? "true" : "false");
    calmBtn.innerHTML = `<span>${calmMode ? "Calm Mode: ON" : "Calm Mode: OFF"}</span>`;
  });

  const fill = document.getElementById("anProgressFill");
  if (fill) {
    const syncScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 1;
      fill.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };
    window.addEventListener("scroll", syncScroll, { passive: true });
    syncScroll();
  }
}

function renderCurrentRoute() {
  const root = document.getElementById("anantaApp");
  if (!root || !manuscript) return;

  const route = resolveRoute();
  if (route.type === "season") {
    document.title = `${route.season.heading}: ${route.season.title} | ANANTA`;
    root.innerHTML = `<div class="ananta-shell">${renderSeasonOverview(route.season)}</div>`;
  } else if (route.type === "chapter") {
    document.title = `${route.chapter.label} · ${route.season.heading} | ANANTA`;
    root.innerHTML = `<div class="ananta-shell">${renderChapterReader(route.season, route.chapter)}</div>`;
  } else {
    document.title = `ANANTA : The Eternal of Love | Original Sci-Fi Universe`;
    root.innerHTML = `<div class="ananta-shell">${renderLandingView()}</div>`;
  }

  wireCommonControls();
  window.scrollTo({ top: 0, behavior: "auto" });
}

async function bootAnanta() {
  const root = document.getElementById("anantaApp");
  try {
    const res = await fetch("../../data/ananta-manuscript.json?v=9.2", { cache: "no-store" });
    if (!res.ok) throw new Error("Failed to load manuscript");
    manuscript = await res.json();
    renderCurrentRoute();
    window.addEventListener("hashchange", renderCurrentRoute);
  } catch (err) {
    if (root) {
      root.innerHTML = `<div class="noscript-notice"><h1>Unable to load ANANTA Manuscript</h1><p>Please open over HTTP or visit <a href="../../">Portfolio Home</a>.</p></div>`;
    }
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootAnanta);
} else {
  bootAnanta();
}
