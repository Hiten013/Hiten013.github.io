/**
 * Shared Project Navigation Shell, Placeholder Slot Renderer, Scroll Reveals & Related Switcher
 * Used across independent /projects/<slug>/ pages without exposing local paths or school/city strings.
 */

window.ProjectShell = (() => {
  const PROJECTS_INDEX = [
    {
      id: "godot-games",
      title: "Godot Game Development",
      route: "../godot-games/",
      tag: "Game Dev · 2D & 3D",
      repo: "https://github.com/Hiten013/knight-platformer-godot"
    },
    {
      id: "balance-lab",
      title: "BalanceLab — Game Balance Workbench",
      route: "../balance-lab/",
      tag: "Systems Design · Economy & Combat Sim",
      repo: "https://github.com/Hiten013/balance-lab"
    },
    {
      id: "keystroke-auth",
      title: "Keystroke Biometric Authentication",
      route: "../keystroke-auth/",
      tag: "Cybersecurity · Unlock Auth",
      repo: "https://github.com/Hiten013/keystroke-dynamics-auth"
    },
    {
      id: "iot-automation",
      title: "Smart Security & Home Automation (IoT)",
      route: "../iot-automation/",
      tag: "Embedded Hardware · Arduino Nano",
      repo: "https://github.com/Hiten013/arduino-smart-security-iot"
    },
    {
      id: "smart-attendance",
      title: "Smart Attendance System",
      route: "../smart-attendance/",
      tag: "Web Design · Analytics UI",
      repo: "https://github.com/Hiten013/smart-attendance-tracker"
    },
    {
      id: "hitu-champs",
      title: "Hitu Champs: YouTube Vlog Manager",
      route: "../hitu-champs/",
      tag: "Python · Desktop GUI",
      repo: "https://github.com/Hiten013/hitu-champs-vlog-manager"
    },
    {
      id: "wardrobe-ai",
      title: "Wardrobe AI",
      route: "../wardrobe-ai/",
      tag: "AI · Mobile Concept",
      repo: "https://github.com/Hiten013/wardrobe-ai-flutter"
    },
    {
      id: "ananta",
      title: "ANANTA — The Eternal of Love",
      route: "../ananta/",
      tag: "Sci-Fi Universe · 4 Seasons",
      repo: "https://github.com/Hiten013/Hiten013.github.io"
    }
  ];

  const iconSvg = (name, size = 16) => {
    const paths = {
      arrowLeft: `<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>`,
      arrowRight: `<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>`,
      code: `<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>`,
      menu: `<line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/>`,
      close: `<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>`
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ""}</svg>`;
  };

  function setupScrollReveals() {
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = document.querySelectorAll(
      ".detail-block-card, .paper-block, .journal-entry, .detail-gallery-shell, .detail-metric-card"
    );
    if (!targets.length || prefersReduced || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("reveal-pending");
            entry.target.classList.add("reveal-ready");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px 40px 0px" }
    );

    const vh = window.innerHeight || 900;
    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > vh * 1.05) {
        el.classList.add("reveal-pending");
        io.observe(el);
      } else {
        el.classList.add("reveal-ready");
      }
    });

    // Guarantee visibility if instant scrolling skips IntersectionObserver frames
    window.setTimeout(() => {
      targets.forEach((el) => {
        if (el.classList.contains("reveal-pending")) {
          el.classList.remove("reveal-pending");
          el.classList.add("reveal-ready");
        }
      });
    }, 650);
  }

  function mountHeaderFooter(currentId, navItems = [], repoUrl = "") {
    const idx = Math.max(0, PROJECTS_INDEX.findIndex((p) => p.id === currentId));
    const resolvedRepoUrl = repoUrl || PROJECTS_INDEX[idx]?.repo || "https://github.com/Hiten013";
    const prevP = PROJECTS_INDEX[(idx - 1 + PROJECTS_INDEX.length) % PROJECTS_INDEX.length];
    const nextP = PROJECTS_INDEX[(idx + 1) % PROJECTS_INDEX.length];

    const headerTarget = document.getElementById("sharedProjectHeader");
    if (headerTarget) {
      headerTarget.innerHTML = `
        <header class="site-header">
          <div class="wrap">
            <a href="../../#projects" class="brand-mark" style="display: inline-flex; align-items: center; gap: 8px;">
              ${iconSvg("arrowLeft", 16)}
              <span>HITEN // HITU</span>
            </a>

            <nav class="nav-pill-dock" id="projectPageNav" aria-label="Project sections">
              <a href="../../#projects">Home Grid</a>
              ${navItems
                .map(
                  (item, nIdx) =>
                    `<a href="${item.href}" class="${nIdx === 0 ? "active" : ""}">
                      ${nIdx === 0 ? '<span class="nav-dot" aria-hidden="true"></span>' : ""}
                      <span>${item.label}</span>
                    </a>`
                )
                .join("")}
            </nav>

            <div class="header-cta-group">
              <a href="${resolvedRepoUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">
                ${iconSvg("code", 15)}
                <span>GitHub</span>
              </a>
              <button type="button" class="menu-toggle" id="projectMenuToggle" aria-label="Toggle menu" aria-expanded="false" aria-controls="projectPageNav">
                ${iconSvg("menu", 20)}
              </button>
            </div>
          </div>
        </header>
      `;

      const nav = document.getElementById("projectPageNav");
      const toggle = document.getElementById("projectMenuToggle");
      if (nav && toggle) {
        toggle.addEventListener("click", () => {
          const on = !nav.classList.contains("open");
          nav.classList.toggle("open", on);
          toggle.setAttribute("aria-expanded", on ? "true" : "false");
          toggle.innerHTML = iconSvg(on ? "close" : "menu", 20);
        });
        nav.querySelectorAll("a").forEach((a) => {
          a.addEventListener("click", () => {
            nav.classList.remove("open");
            toggle.setAttribute("aria-expanded", "false");
            toggle.innerHTML = iconSvg("menu", 20);
          });
        });
      }
    }

    const pagerTarget = document.getElementById("sharedProjectFooter");
    if (pagerTarget) {
      const related = PROJECTS_INDEX.filter((p) => p.id !== currentId).slice(0, 3);
      pagerTarget.innerHTML = `
        <section class="studio-section" aria-label="Related and adjacent projects">
          <div class="wrap">
            <div class="section-head">
              <div>
                <h2>Related Projects</h2>
                <p>Explore other systems, tools, and stories inside the portfolio.</p>
              </div>
            </div>
            <div class="detail-metrics-grid" style="margin-bottom: 32px;">
              ${related
                .map(
                  (r) => `
                  <a href="${r.route}" class="detail-metric-card" style="display: block;">
                    <div class="detail-metric-val" style="font-size: 1.0625rem;">${r.title}</div>
                    <div class="detail-metric-lbl">${r.tag} · Open Page -></div>
                  </a>`
                )
                .join("")}
            </div>
            <div class="detail-pager">
              <a href="${prevP.route}" class="btn btn-ghost">
                ${iconSvg("arrowLeft", 16)}
                <span>Prev: ${prevP.title}</span>
              </a>
              <a href="../../#projects" class="btn btn-primary">
                <span>Return to Portfolio</span>
              </a>
              <a href="${nextP.route}" class="btn btn-ghost">
                <span>Next: ${nextP.title}</span>
                ${iconSvg("arrowRight", 16)}
              </a>
            </div>
          </div>
        </section>
        <footer class="site-footer">
          <div class="wrap">
            <div class="footer-bottom" style="padding-top: 0; border-top: none;">
              <span>HITEN // HITU · Indie Game Dev &amp; AI Systems</span>
              <span>hitensolanki1018@gmail.com</span>
            </div>
          </div>
        </footer>
      `;
    }

    setupScrollReveals();
  }

  function hydratePlaceholders() {
    document.querySelectorAll("[data-media-slot]").forEach((el) => {
      const tag = el.dataset.slotTag || "[PROJECT MEDIA]";
      const title = el.dataset.slotTitle || "Visual Preview Slot";
      const desc = el.dataset.slotDesc || "Neutral frame ready for uploaded screenshots, demos, or recordings.";
      const kind = el.dataset.slotKind || "Upcoming visual";
      el.className = "media-slot-frame";
      el.innerHTML = `
        <div class="media-slot-head">
          <span class="media-slot-badge">${tag}</span>
          <span class="media-slot-status">${kind}</span>
        </div>
        <div class="media-slot-body">
          <div class="media-slot-title">${title}</div>
          <p>${desc}</p>
        </div>
      `;
    });
  }

  return {
    mountHeaderFooter,
    hydratePlaceholders
  };
})();
