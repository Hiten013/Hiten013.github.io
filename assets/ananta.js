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
let largeText = (() => {
  try { return window.localStorage.getItem("ananta_large_text") === "1"; } catch { return false; }
})();

const SEASON_BG_MAP = {
  "season-1": {
    img: "../../assets/images/projects/ananta/season-1-visual.jpg",
    title: "Season 01 · The Silent Mill (2027)",
    caption: "Nocturnal silhouette of Astimost Mill under three-sided pines, waking reactor glow & tree-line watcher."
  },
  "season-2": {
    img: "../../assets/images/projects/ananta/season-2-visual.jpg",
    title: "Season 02 · The Bloodline Loop (1900–1924)",
    caption: "The Ashford genealogy orbits: 13 failed temporal rings converging around the 14th Perfect circle."
  },
  "season-3": {
    img: "../../assets/images/projects/ananta/season-3-visual.jpg",
    title: "Season 03 · The Lost Girl & Parallel Swap (1898–1945)",
    caption: "Dual-world mirrored reflection splitting World 1 and World 2 across riverside copper dusk."
  },
  "season-4": {
    img: "../../assets/images/projects/ananta/season-4-visual.jpg",
    title: "Season 04 · World 3 Origin & Bridge Collapse (1850–1885)",
    caption: "Rain-mist bridge approach before Xavier's reactor split — dissolving all thirteen splinters back to one."
  }
};

function getSeasonBgLayer(seasonId) {
  const info = SEASON_BG_MAP[seasonId] || SEASON_BG_MAP["season-1"];
  return `
    <img src="${esc(info.img)}" alt="" class="an-bg-shadow-plate" aria-hidden="true" />
    <div class="an-bg-shadow-veil" aria-hidden="true"></div>
    ${getAmbientSvg(seasonId)}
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
          <a href="../../#cylinder-showcase" class="an-nav-link">Portfolio</a>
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
          <button type="button" class="an-calm-btn ${largeText ? "on" : ""}" id="toggleTextSizeBtn" aria-pressed="${largeText ? "true" : "false"}">
            <span>${largeText ? "Text: A+" : "Text: A"}</span>
          </button>
          <button type="button" class="an-calm-btn ${calmMode ? "on" : ""}" id="toggleCalmModeBtn" aria-pressed="${calmMode ? "true" : "false"}">
            <span>${calmMode ? "Calm Mode: ON" : "Calm Mode: OFF"}</span>
          </button>
          <a href="../../#cylinder-showcase" class="btn btn-ghost btn-sm">Back</a>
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
        <img src="../../assets/images/projects/ananta/ananta-cover.jpg" alt="" class="an-hero-shadow-bg" aria-hidden="true" />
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
                <span class="media-slot-badge">WORLD SPLITTER · CANONICAL KEY ART</span>
                <span class="media-slot-status">13 Splits -> 14th Circle</span>
              </div>
              <img src="../../assets/images/projects/ananta/ananta-cover.jpg" alt="Astimost Mill beneath 13 temporal orbits and the 14th sphere" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:8px;display:block;" />
              <div class="media-slot-body">
                <div class="media-slot-title">Astimost Mill · Diya / Diyana · Ashford Bloodline</div>
                <p>Select any season below to enter its dedicated reading atmosphere with subtle shadow artwork and clean typography.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4-COLUMN VERTICAL SEASON DIRECTORY -->
      <section class="ananta-seasons-band" id="seasons-directory">
        <div class="wrap">
          <div class="section-head">
            <div>
              <h2>Season Directory</h2>
              <p>Four interconnected seasons anchored by Astimost Mill and the Ashford paradox.</p>
            </div>
          </div>

          <div class="an-seasons-columns">
            ${manuscript.seasons
              .map((s, idx) => {
                const bg = SEASON_BG_MAP[s.id]?.img || "../../assets/images/projects/ananta/mill-environment.jpg";
                return `
                <a href="#${esc(s.id)}" class="an-season-pillar" data-season="${esc(s.id)}">
                  <img src="${esc(bg)}" alt="" class="an-pillar-bg-img" aria-hidden="true" />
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
                </a>`;
              })
              .join("")}
          </div>

          <div class="an-pillar-slot-strip">
            <div class="an-lore-panel">
              <div class="media-slot-head" style="margin-bottom:10px;">
                <span class="media-slot-badge">CANONICAL STRUCTURE</span>
                <span class="media-slot-status">All 4 Seasons</span>
              </div>
              <img src="../../assets/images/projects/ananta/mill-environment.jpg" alt="Canonical industrial architecture of Astimost Mill surrounded by forest" class="an-lore-thumb" />
              <div style="font-weight:700;font-size:1rem;margin-bottom:4px;">The Astimost Mill</div>
              <p style="font-size:0.88rem;color:var(--an-muted);line-height:1.5;">
                Standing at the town perimeter on three forest sides: the clockless sawtooth headhouse, 13 underground reactors, and twin smokestacks present across every timeline.
              </p>
            </div>

            <div class="an-lore-panel">
              <div class="media-slot-head" style="margin-bottom:10px;">
                <span class="media-slot-badge">STORY LORE · SPOILER VAULT</span>
                <span class="media-slot-status">3 Worlds · 1850–2027</span>
              </div>
              <div style="font-weight:700;font-size:1rem;margin-bottom:6px;">Ashford Bloodline Paradox &amp; Multiverse Map</div>
              <p style="font-size:0.88rem;color:var(--an-muted);line-height:1.5;margin-bottom:12px;">
                Inspect how World 3 (Xavier, 1850/1885), World 1 (Het &amp; Henry Ashford), and World 2 (Diyana swap) lock into a closed loop. Recommended after reading Season 4.
              </p>
              <button type="button" class="btn btn-ghost btn-sm" id="toggleLoreSpoilerBtn" aria-expanded="false">
                Reveal Family Tree &amp; Timeline
              </button>

              <div class="an-spoiler-box" id="anLoreSpoilerBox" hidden>
                <img src="../../assets/images/projects/ananta/ananta-family-timeline.png" alt="Complete ANANTA bloodline paradox tree and 3-world map" style="width:100%;height:auto;border-radius:6px;display:block;border:1px solid var(--an-border);" />
                <div class="an-worlds-mini-grid">
                  <div class="an-world-pill-box">
                    <strong style="color:var(--an-s4);display:block;margin-bottom:3px;">World 3 · Origin</strong>
                    Scientist Xavier ("Sci X") loses his son, daughter-in-law &amp; grandson on the 1885 bridge and fractures reality with 13 reactors.
                  </div>
                  <div class="an-world-pill-box">
                    <strong style="color:var(--an-s1);display:block;margin-bottom:3px;">World 1 · Splinter</strong>
                    Henry Ashford lands in 1900 → Polly → Arthur (Parker → Ashford in 1945) + Lily → Henry. Noa steals baby Diyana in 1924 → 2010 Soni camp.
                  </div>
                  <div class="an-world-pill-box">
                    <strong style="color:var(--an-s2);display:block;margin-bottom:3px;">World 2 · Swap</strong>
                    Het &amp; Diyana grow up soulmates; the 14th Circle exchanges her into World 1 → 1898 → John &amp; David (Man in Black Coat).
                  </div>
                </div>
              </div>
            </div>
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
  const bgMeta = SEASON_BG_MAP[season.id] || SEASON_BG_MAP["season-1"];

  return `
    ${renderTopBar({ mode: "season" })}
    <div class="ananta-stage-wrap">
      <div class="an-ambient-layer">${getSeasonBgLayer(season.id)}</div>
      <div class="wrap an-stage-content">
        <div class="an-season-overview-box">
          <div class="detail-crumb-row">
            <a href="#landing" class="detail-back-link"><- ANANTA Landing Overview</a>
            <span class="card-cat-tag" style="position: static;">SEASON ${esc(season.number)} · ${esc(season.setting)}</span>
          </div>

          <h1 class="detail-title" style="margin-bottom: 8px;">${esc(season.heading)}: ${esc(season.title)}</h1>
          <p class="detail-hook" style="margin-bottom: 24px;">
            ${season.id === "season-1"
              ? "Set in the cold stillness outside Astimost Mill, where thirteen dormant reactors flicker in the dark and Het Ashford begins at Astimost National University in March 2027."
              : season.id === "season-2"
              ? "Henry Ashford steps out of the azure sphere into Astimost 1900 — uncovering an unbroken bloodline loop connecting thirteen fractured realities."
              : season.id === "season-3"
              ? "Across 1898 floods, 1924 disappearances, and 1945 reunions, Noa's desperate tampering creates the exact cycle he tried to escape."
              : "Uncovering Scientist Xavier's 1850 autobiography and returning along a rain-slicked bridge road in 1885 before reality ever splintered."}
          </p>

          <div class="hero-cta-row">
            ${firstChap ? `<a href="#${esc(firstChap.id)}" class="btn btn-primary">Start ${esc(firstChap.label)}</a>` : ""}
            <a href="#${esc(nextSeason.id)}" class="btn btn-ghost">Next: ${esc(nextSeason.heading)} -></a>
          </div>
        </div>

        <div class="an-season-banner-card">
          <img src="${esc(bgMeta.img)}" alt="${esc(bgMeta.title)}" class="an-season-banner-img" />
          <div class="an-season-banner-caption">
            <span>${esc(bgMeta.title)}</span>
            <span>${esc(bgMeta.caption)}</span>
          </div>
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
      <div class="an-ambient-layer">${getSeasonBgLayer(season.id)}</div>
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
              ${chapter.paragraphs
                .map((para) => {
                  const isStamp = /^(Astimost|Bocso|World 2),?\s*\d{4}/i.test(para.trim());
                  return `<p class="${isStamp ? "an-era-stamp" : ""}">${esc(para)}</p>`;
                })
                .join("")}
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
  document.body.classList.toggle("large-text", largeText);

  const calmBtn = document.getElementById("toggleCalmModeBtn");
  calmBtn?.addEventListener("click", () => {
    calmMode = !calmMode;
    document.body.classList.toggle("calm-mode", calmMode);
    calmBtn.classList.toggle("on", calmMode);
    calmBtn.setAttribute("aria-pressed", calmMode ? "true" : "false");
    calmBtn.innerHTML = `<span>${calmMode ? "Calm Mode: ON" : "Calm Mode: OFF"}</span>`;
  });

  const textBtn = document.getElementById("toggleTextSizeBtn");
  textBtn?.addEventListener("click", () => {
    largeText = !largeText;
    try { window.localStorage.setItem("ananta_large_text", largeText ? "1" : "0"); } catch {}
    document.body.classList.toggle("large-text", largeText);
    textBtn.classList.toggle("on", largeText);
    textBtn.setAttribute("aria-pressed", largeText ? "true" : "false");
    textBtn.innerHTML = `<span>${largeText ? "Text: A+" : "Text: A"}</span>`;
  });

  const loreBtn = document.getElementById("toggleLoreSpoilerBtn");
  const loreBox = document.getElementById("anLoreSpoilerBox");
  loreBtn?.addEventListener("click", () => {
    if (!loreBox) return;
    const opening = loreBox.hidden;
    loreBox.hidden = !opening;
    loreBtn.setAttribute("aria-expanded", opening ? "true" : "false");
    loreBtn.textContent = opening ? "Hide Family Tree & Timeline" : "Reveal Family Tree & Timeline";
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
    const res = await fetch("../../data/ananta-manuscript.json?v=15.0", { cache: "no-store" });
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
