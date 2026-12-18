---
name: "Hiten Solanki Portfolio : Dark Studio / Indie Cartridge"
description: "Dark matte charcoal studio showcase (#111111 ground, #161616 flat cards, 1px #2A2A2A borders, #FF5500 industrial orange accent) with project-specific sidecar accents (emerald/amber/red IoT LEDs, telemetry cyan/blue, desktop violet, teal biometrics, and ANANTA gold), interactive sims, filterable grid linking to dedicated multi-page project experiences, custom ANANTA reader, and Space Grotesk + Karla + JetBrains Mono typography."
colors:
  studio-charcoal: "#111111"
  rib-slate: "#161d28"
  section-alt: "#141416"
  surface-card: "#161616"
  surface-raised: "#1d1d20"
  border-crisp: "#2a2a2a"
  border-bright: "#3c3c42"
  ink-primary: "#eaeaea"
  ink-soft: "#d2d2d8"
  ink-muted: "#9c9ca6"
  ink-dark: "#111111"
  accent-orange: "#ff5500"
  accent-orange-hover: "#ff6e26"
  accent-orange-ink: "#ff7c3a"
  accent-live: "#00e676"
  iot-emerald: "#00e676"
  iot-amber: "#f59e0b"
  iot-red: "#f87171"
  att-blue: "#38bdf8"
  hc-bg: "#11121d"
  hc-card: "#1a1c2d"
  hc-border: "#262942"
  hc-purple: "#a29bfe"
  hc-cyan: "#38bdf8"
  wa-blue: "#68a8ff"
  se-teal: "#7cc6ba"
  an-gold: "#e4a853"
  paper-stone: "#ebebeb"
  paper-warm: "#dedede"
  paper-portrait: "#cbc8c1"
  obsidian-void: "#040405"
  obsidian-ink: "#141414"
  paper-muted: "#6f6d68"
  paper-dim: "#a7a59f"
  paper-hairline: "#d4d1ca"
typography:
  display:
    fontFamily: "Space Grotesk, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(2.35rem, 4.3vw, 3.6rem)"
    fontWeight: 700
    lineHeight: 1.06
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Space Grotesk, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(1.65rem, 2.8vw, 2.25rem)"
    fontWeight: 700
    lineHeight: 1.12
  subheadline:
    fontFamily: "Space Grotesk, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(1.5rem, 2.5vw, 2rem)"
    fontWeight: 700
    lineHeight: 1.15
  cardTitle:
    fontFamily: "Space Grotesk, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.35rem"
    fontWeight: 700
    lineHeight: 1.25
  subtitle:
    fontFamily: "Space Grotesk, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.3
  lead:
    fontFamily: "Karla, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  body:
    fontFamily: "Karla, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.58
  bodySm:
    fontFamily: "Karla, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
  label:
    fontFamily: "Karla, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
  code:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
  editorialSerif:
    fontFamily: "Cormorant Garamond, Georgia, Times New Roman, serif"
    fontSize: "clamp(1.35rem, 2.5vw, 1.95rem)"
    fontWeight: 400
    lineHeight: 1.25
  editorialDisplay:
    fontFamily: "Anton, Oswald, Impact, sans-serif"
    fontSize: "clamp(4.5rem, 24vw, 22rem)"
    fontWeight: 400
    lineHeight: 0.84
  editorialCondensed:
    fontFamily: "Oswald, Anton, sans-serif"
    fontSize: "clamp(1.85rem, 4.8vw, 4.4rem)"
    fontWeight: 700
    lineHeight: 1.12
  editorialBody:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  sm: "8px"
  md: "12px"
  lg: "16px"
  pill: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
  3xl: "48px"
components:
  button-primary:
    backgroundColor: "{colors.accent-orange}"
    textColor: "{colors.ink-dark}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  button-secondary:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.md}"
    padding: "12px 20px"
  filter-tab-active:
    backgroundColor: "{colors.accent-orange}"
    textColor: "{colors.ink-dark}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
  project-card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.lg}"
    padding: "20px"
---

# Design System: HITEN // HITU

## Overview

**Creative North Star: "Dark Studio / Indie Cartridge"**

A disciplined dark-studio engineering showcase designed to frame game art, hardware telemetry builds, and software systems against matte charcoal surfaces (`#111111`), crisp `1px solid #2A2A2A` panel hairlines, restrained fluted studio lighting behind the hero split, and a sharp industrial orange primary signal (`#FF5500`) paired with intentional project theme accents (`#00E676` IoT emerald, `#38BDF8` Smart Attendance & Desktop cyan, `#7CC6BA` Biometric teal, `#68A8FF` Wardrobe AI blue, `#E4A853` ANANTA gold).

## Rules & Constraints

1. **Anti-AI Discipline:** Zero purple/blue glassmorphic blobs, zero decorative pulsing status dots, zero emoji lists, zero vague slogans, and zero raw file paths exposed in visible UI copy.
2. **Contrast & Palette:** Primary CTAs and active filter pills pair `#111111` ink over `#FF5500` orange (`~5.0:1` contrast); orange text accents on dark charcoal use `#FF7C3A`.
3. **Motion Budget:** Card media and panel elevations animate deliberately on hover (`transform` zoom / subtle hover lift) and IntersectionObserver scroll reveal (`.reveal-pending` -> `.reveal-ready` with 650ms failsafe + `prefers-reduced-motion: reduce`). Offscreen hero 2D mini-canvas simulation pauses automatically via `IntersectionObserver`.
