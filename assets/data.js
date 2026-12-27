/**
 * Synchronous offline fallback & remote schema seed matching data/projects.json verbatim.
 */
window.FALLBACK_PORTFOLIO_DATA = {
  profile: {
    handle: "HITEN // HITU",
    fullName: "Hiten Solanki",
    headline: "Game developer, Python toolmaker & AI workflow builder creating interactive Godot worlds, keystroke biometrics, IoT systems, and original fiction.",
    statusProject: "Godot 2D/3D, BalanceLab & ANANTA",
    location: "Remote",
    email: "hitensolanki1018@gmail.com",
    githubUsername: "Hiten013",
    githubUrl: "https://github.com/Hiten013",
    youtubeUrl: "https://www.youtube.com/@hituchamps",
    itchUrl: "https://itch.io",
    firebaseConfig: null
  },
  projects: [
    {
      id: "godot-games",
      route: "projects/godot-games/",
      title: "Godot Game Development",
      category: "Games",
      categoryTag: "Game Dev · 2D & 3D",
      previewGif: "assets/images/projects/godot-games/hero.png",
      stack: ["Godot 4.7", "GDScript", "2D Platformer", "Terrain3D", "3D Town Assembly"],
      playUrl: "projects/godot-games/#gameplay-demo",
      repoUrl: "https://github.com/Hiten013/knight-platformer-godot",
      hook: "Playable Godot 4.7 Knight 2D platformer alongside modular 3D environment blocks and Terrain3D landscapes.",
      devNote: "Built an original sunset-vista 2D platformer level with 30 collectible coins, patrolling slimes, orbiting platforms, and automatic SunsetZoomZone camera scaling.",
      whatItIs: "An active Godot development showcase featuring a live playable 2D platformer alongside ongoing 3D worldbuilding and Terrain3D terrain experiments.",
      role: "Game Designer & Developer (2D Systems, Level Flow, 3D Worldbuilding)",
      screenshots: [
        "assets/images/projects/godot-games/hero.png",
        "assets/images/projects/godot-games/2d-development.png"
      ]
    },
    {
      id: "keystroke-auth",
      route: "projects/keystroke-auth/",
      title: "Keystroke Biometric Authentication",
      category: "IoT & Security",
      categoryTag: "Cybersecurity · Biometrics",
      previewGif: "",
      placeholderTag: "[AUTHENTICATION UNLOCK ENGINE]",
      placeholderSub: "Dwell Time, Flight Latency & Rhythm Unlock",
      placeholderKind: "security",
      stack: ["Python", "Tkinter", "Dwell & Flight Timing", "Z-Score Gate", "SHA-256"],
      playUrl: "projects/keystroke-auth/#timing-lab",
      repoUrl: "https://github.com/Hiten013/keystroke-dynamics-auth",
      hook: "Behavioral biometric lock authenticating and unlocking accounts by individual typing cadence (dwell hold & inter-key flight timing).",
      devNote: "Developed dual Python unlock prototypes—one pairing SHA-256 verification with a Z-score tolerance gate, and a multi-user RhythmLock system comparing enrolled mean timing profiles.",
      whatItIs: "A behavioral security project that verifies how someone types—measuring millisecond hold and transition rhythms—to unlock protected profiles beyond password matching alone.",
      role: "System Architect & Python Developer"
    },
    {
      id: "iot-automation",
      route: "projects/iot-automation/",
      title: "Smart Security & Home Automation (IoT)",
      category: "IoT & Security",
      categoryTag: "Embedded Hardware · Arduino Nano",
      previewGif: "assets/images/projects/iot-automation/hardware-setup.jpg",
      stack: ["Arduino Nano", "C / C++", "HC-SR04 Ultrasonic", "SG90 Servo Lock", "IR & LDR Sensors"],
      playUrl: "projects/iot-automation/#sensor-sim",
      repoUrl: "https://github.com/Hiten013/arduino-smart-security-iot",
      hook: "Multi-sensor Arduino Nano automation kit combining ultrasonic distance detection, LDR night lighting, IR intrusion alarm, clap relay, and touch-servo door lock.",
      devNote: "Progressed across 11 embedded hardware experiments into one unified security & home controller linking analog/digital sensor interrupts with physical actuator responses.",
      whatItIs: "An integrated Arduino Nano smart home and perimeter security hardware system integrating 5 sensor inputs with LED, buzzer, and motorized servo outputs.",
      role: "Embedded Hardware Builder & Firmware Programmer",
      screenshots: [
        "assets/images/projects/iot-automation/hardware-setup.jpg",
        "assets/images/projects/iot-automation/touch-servo.jpg",
        "assets/images/projects/iot-automation/ir-sensor.jpg",
        "assets/images/projects/iot-automation/ldr-auto.jpg",
        "assets/images/projects/iot-automation/clap-led.jpg"
      ]
    },
    {
      id: "smart-attendance",
      route: "projects/smart-attendance/",
      title: "Smart Attendance System",
      category: "Apps & AI",
      categoryTag: "Web UI · Analytics Dashboard",
      previewGif: "assets/images/projects/smart-attendance/tracker-dashboard.jpg",
      stack: ["HTML & CSS", "UI Wireframing", "75% Threshold Calculator", "Subject Analytics"],
      playUrl: "projects/smart-attendance/#calculator-lab",
      repoUrl: "https://github.com/Hiten013/smart-attendance-tracker",
      hook: "Clean student web utility computing subject-wise attendance ratios, exam eligibility, safe skip margin, or consecutive lectures required to hit 75%.",
      devNote: "Designed a 5-view information architecture (Home, Subjects, Attendance Tracker, Statistics, About) focused on instant visual clarity before exam cutoffs.",
      whatItIs: "A responsive web dashboard and lecture-projection planner helping students calculate per-subject and lab attendance thresholds accurately without spreadsheet friction.",
      role: "UI Planner & Web Front-End Developer",
      screenshots: [
        "assets/images/projects/smart-attendance/tracker-dashboard.jpg",
        "assets/images/projects/smart-attendance/home-overview.jpg"
      ]
    },
    {
      id: "hitu-champs",
      route: "projects/hitu-champs/",
      title: "Hitu Champs: YouTube Vlog Manager",
      category: "Apps & AI",
      categoryTag: "Python · Desktop GUI",
      previewGif: "assets/images/projects/hitu-champs/screenshot-1.png",
      stack: ["Python", "CustomTkinter", "SQLite", "Media Pair Scanner", "SHA-256 Gate"],
      playUrl: "",
      repoUrl: "https://github.com/Hiten013/hitu-champs-vlog-manager",
      hook: "Dark purple and cyan CustomTkinter desktop app safely indexing recorded vlog videos and companion note files without altering originals.",
      devNote: "Separated non-destructive media discovery, SQLite state persistence, SHA-256 manual approval verification, and metadata synthesis behind explicit safety gates.",
      whatItIs: "A local desktop production manager built in Python to organize recorded video folders, draft metadata cleanly, and require manual approval before any upload scheduling.",
      role: "System Architect & Desktop Developer",
      screenshots: [
        "assets/images/projects/hitu-champs/screenshot-1.png",
        "assets/images/projects/hitu-champs/screenshot-2.png",
        "assets/images/projects/hitu-champs/screenshot-3.png",
        "assets/images/projects/hitu-champs/screenshot-4.png"
      ]
    },
    {
      id: "wardrobe-ai",
      route: "projects/wardrobe-ai/",
      title: "Wardrobe AI",
      category: "Apps & AI",
      categoryTag: "AI · Mobile Concept",
      previewGif: "",
      placeholderTag: "[APP CAPTURES PENDING]",
      placeholderSub: "Digital Closet Organizer & AI Outfit Concept",
      placeholderKind: "wardrobe",
      stack: ["Flutter Prototype", "Android Studio (Planned)", "Gemini API (Planned)", "Outfit Rating"],
      playUrl: "",
      repoUrl: "https://github.com/Hiten013/wardrobe-ai-flutter",
      hook: "Concept for a digital wardrobe manager enabling garment organization, outfit generation, custom naming, and rating-based evaluation.",
      devNote: "Originated as a Flutter prototype organizing shirts, T-shirts, pants, shoes, and accessories, with Android Studio and Gemini API pairing planned next.",
      whatItIs: "An AI-assisted personal wardrobe organizer built to turn uploaded garments into structured daily outfits you can rate, save, and revisit.",
      role: "App Designer & Mobile Prototyper"
    },
    {
      id: "ananta",
      route: "projects/ananta/",
      title: "ANANTA — The Eternal of Love",
      category: "Story",
      categoryTag: "Sci-Fi Universe · 4 Seasons",
      previewGif: "assets/images/projects/ananta/ananta-cover.jpg",
      stack: ["Original Fiction", "4 Seasons · 20 Chapters", "Astimost Mill", "World Splitter"],
      playUrl: "projects/ananta/",
      repoUrl: "https://github.com/Hiten013/Hiten013.github.io",
      hook: "An original 4-season science-fiction universe spanning Astimost Mill, Diya/Diyana, the World Splitter, and the Ashford bloodline across time.",
      devNote: "Engineered a multi-season interactive digital reader preserving all 20 chapters verbatim inside bespoke environmental atmospheres beginning with Season 01: The Mill.",
      whatItIs: "An original four-season science-fiction mystery narrative presented inside its own atmospheric reading experience.",
      role: "Creator, Author & Worldbuilder",
      screenshots: [
        "assets/images/projects/ananta/ananta-cover.jpg",
        "assets/images/projects/ananta/mill-environment.jpg",
        "assets/images/projects/ananta/season-1-visual.jpg",
        "assets/images/projects/ananta/season-2-visual.jpg",
        "assets/images/projects/ananta/season-3-visual.jpg",
        "assets/images/projects/ananta/season-4-visual.jpg"
      ]
    },
    {
      id: "balance-lab",
      route: "projects/balance-lab/",
      title: "BalanceLab — Game Balance Workbench",
      category: "Games",
      categoryTag: "Systems Design · Economy & Combat Sim",
      previewGif: "assets/images/projects/balance-lab/dashboard.png",
      stack: ["React 19", "TypeScript", "Vite 8", "Recharts 3", "Zod 4", "Mulberry32"],
      playUrl: "https://hiten013.github.io/balance-lab/",
      repoUrl: "https://github.com/Hiten013/balance-lab",
      hook: "Browser stress-test workbench for catching burst TTK exploits, currency hyperinflation, slot bottlenecks, and round-economy snowballs before launch.",
      devNote: "Built a pure TypeScript math engine with seeded 10,000-run Monte Carlo TTK histograms, daily wealth-tax equilibrium caps, and strict Zod JSON sharing.",
      whatItIs: "A zero-backend systems-design sandbox letting developers tweak combat mitigation, drop-pity streaks, builder timers, and tactical comeback economies side by side.",
      role: "Systems Designer & TypeScript Developer",
      screenshots: [
        "assets/images/projects/balance-lab/dashboard.png",
        "assets/images/projects/balance-lab/combat-ttk.png",
        "assets/images/projects/balance-lab/personas.png",
        "assets/images/projects/balance-lab/rounds.png"
      ]
    }
  ]
};
