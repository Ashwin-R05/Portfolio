# Portfolio Redesign — Three.js + GSAP ScrollTrigger + Lenis

## Goal
Rebuild `index.html` from a slide-snap HUD site into a hybrid-scroll, full-redesign portfolio: graphite + electric-blue design language, pinned Three.js hero with content scrolling over it, Lenis smooth scrolling, GSAP ScrollTrigger animations. Same content, plus real project links.

## Decided (user-confirmed)
- **Layout**: Hybrid — Hero section pinned with the 3D scene; About / Expertise / Work / Contact scroll normally over/after it. No more slide engine, wheel/touch hijacking, or `goSlide`.
- **Visual**: Full redesign. Graphite near-black background, electric-blue accent, off-white text. New font pairing (display font such as Clash Display/Sora + Inter body; keep JetBrains Mono only for small technical accents). Drop the neon HUD chrome (ticker, laser scan, glow blobs, coordinate readouts) — clean editorial spacing, strong type hierarchy.
- **Loading**: CDN, no build step. GSAP + ScrollTrigger (cdn.jsdelivr.net), Lenis, modern Three.js via ES-module import map (r16x). Replace pinned r128.
- **Content**: Same copy/sections; add GitHub/demo links to the 4 project cards (placeholders ok: `https://github.com/Ashwin-R05`), keep contact info and stats.

## Target structure
```
Portfolio/
├── index.html          # semantic sections only, links to css/js
├── css/style.css       # all styles (tokens, layout, components, motion prefs)
├── js/main.js          # Lenis + GSAP setup, reveals, header, cursor, carousel
├── js/hero-scene.js    # Three.js hero scene (module)
├── assets/             # existing images (unchanged)
└── README.md           # update: description, live URL, screenshot
```

## Implementation steps

1. **Scaffold** — New `index.html`: `<header>` (logo, nav links About/Work/Contact, status pill), sections `#hero`, `#about`, `#expertise`, `#work`, `#contact`, `<footer>`. Keep all existing text content, email, socials, alt texts. Add favicon + Open Graph/Twitter meta (og:title, og:description, og:image from `assets/ashwin_ai.jpg`). Add import map for three + CDN tags for GSAP/ScrollTrigger/Lenis (deferred).

2. **Design tokens & CSS** (`css/style.css`) —
   - `--bg: #0b0d10`, `--surface: #12151a`, `--accent: #3b82f6`/electric blue `#2563eb`-ish pick one, `--text: #eef2f6`, `--muted: #8b94a3`.
   - Fonts via Google Fonts: display (e.g. "Sora" or "Clash Display" via fontshare) + Inter + JetBrains Mono (accents only).
   - Fluid type scale with `clamp()`; generous section padding; max-width container ~1200px.
   - Keep custom cursor (blue ring) but subtler; disable on touch as today.
   - `@media (prefers-reduced-motion: reduce)` disables reveals/parallax.
   - Responsive 320px → ultrawide (prior commits show this matters to the user).

3. **Lenis + GSAP wiring** (`js/main.js`) —
   - `lenis.on('scroll', ScrollTrigger.update)`; drive with `gsap.ticker.add((t) => lenis.raf(t * 1000))`; `gsap.ticker.lagSmoothing(0)`.
   - Header: hide on scroll down / show on up (ScrollTrigger).
   - Reveal-on-enter: batch `.reveal` elements (fade+rise) via `ScrollTrigger.batch`.
   - Hero pin: `ScrollTrigger` pins `#hero` for ~120% viewport while about section slides over; hero content parallaxes/fades out.
   - Section headers: subtle scale/opacity scrub.
   - Work carousel: keep drag-scroll, native horizontal overflow + Lenis-safe wheel handling (simpler than current nested-scroll logic).
   - Remove: slide engine, keyboard space/arrow hijacking, typing loop can stay (it's standalone) restyled to new theme.

4. **Three.js hero scene** (`js/hero-scene.js`, ES module) —
   - Rebuild the "cyber shield" concept in modern three.js: icosahedron wireframe + glowing vertex points, inner octahedron core, 2 orbital rings with traveling packets, ambient dust — same ideas, electric-blue palette, additive blending.
   - Upgrade: proper `dispose()` on cleanup, render loop pauses when hero off-screen (`IntersectionObserver`) and on `visibilitychange`, `devicePixelRatio` cap 2.
   - Scroll integration: rotate/zoom slightly driven by scroll progress (pass ScrollTrigger progress to scene) so the 3D feels tied to the hybrid pin.
   - Mobile/low-power fallback: if `prefers-reduced-motion` or no WebGL, render a static gradient poster instead of the canvas.
   - Canvas sits behind hero content, `position: fixed/absolute` within pinned hero.

5. **Content polish** — project cards become `<a>` (or contain links) with arrow affordance; add "GitHub ↗" per card; keep `copyContact()` + toast.

6. **README** — description, feature list, live URL placeholder, screenshot.

## Risks / failure modes
- **CDN outage** → site still readable without JS (progressive: content is static HTML; 3D/effects just don't run).
- **Lenis + ScrollTrigger drift** → must use the ticker pattern above; do not use lenis's own raf loop.
- **Pin jank on mobile Safari** → test `position: sticky` alternative for hero pin if `pin: true` stutters; prefer CSS sticky for the hero + ScrollTrigger only for parallax.
- **Old file**: keep `index.html` history intact via git; work happens in-place (single commit at end).

## Validation
- Open `index.html` locally (or `python3 -m http.server`) in Chrome + Firefox: scroll through all sections, verify reveals fire once, hero pin + scroll-over works, no console errors.
- Test 320px, 768px, 1440px, ultrawide widths.
- Test touch (mobile emulation): smooth scroll, carousel drag, cursor hidden.
- Test `prefers-reduced-motion` (Chrome devtools emulation): no 3D animation loop, no reveals.
- Lighthouse audit: aim ≥90 performance/accessibility; confirm og:image resolves.

## Out of scope
- Project link URLs (user fills placeholders later), copy rewriting, deployment config, npm/build tooling.
