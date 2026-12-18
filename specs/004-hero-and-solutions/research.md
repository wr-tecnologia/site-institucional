# Research: Animated hero and "Our solutions" section

Source: an analysis of https://orddum.com (HTML, `styles.css` and `script.js` read; no screenshots)
and of our brand and the Juntos code, run by an independent agent on 2026-12-18. The reference is
used for **technique and feeling only**: no text, image, logo or distinctive element is reused.

## R1 — What the reference does (observed)

- **Hero**: two columns (`1.05fr / 0.95fr`); pill badge, large headline with negative tracking,
  subtitle, two buttons; three overlapping phone screenshots on the right (center taller, sides
  rotated ±6°). Phones float with `@keyframes drift` (10 px, 9 s, infinite, staggered delays).
  Background: faint radial gradients plus a 64 px grid masked to fade at the edges. No animation
  library, no canvas/WebGL.
- **Scroll reveal**: IntersectionObserver adds a class; `opacity 0→1`, `translateY(18px)→0`, 0.7 s,
  `cubic-bezier(0.2, 0.7, 0.2, 1)`, 60 ms stagger; disabled for reduced motion and without JS.
- **Product section (Kerux)**: section label in mono caps, h2 about the use case, a card in a golden
  ratio grid (`38.2fr / 61.8fr`), product color only in a corner glow and in the visual; product
  icon + name, one-line h3, bold lead, four "**bold start:** detail" highlights with hairline
  separators, buttons, small requirements note; a large screenshot on the other side.
- Why it feels good: small, slow movement, one easing curve everywhere, depth from a quiet
  background.

## R2 — Decisions for WR

| Decision | Choice | Rationale | Rejected |
|---|---|---|---|
| Hero motion | One-shot CSS: WR mark stroke draw (1.2 s, 120 ms stagger) + three cards rise (0.6 s, delays 500/620/740 ms) + accent underline `scaleX` (0.8 s from 300 ms); easing `cubic-bezier(0.2, 0.7, 0.2, 1)` | No JS, ends in ~2 s, meets WCAG 2.2.2 without a pause control | Infinite drift (needs a pause button), JS animation libraries, WebGL |
| Reduced motion | Animations declared only inside `@media (prefers-reduced-motion: no-preference)`; base style = final state | The global reduce rule shortens durations but keeps delays, which would leave elements hidden | Relying on the global rule |
| Hero background | Existing violet radial + 64 px grid with `--color-line`, radial mask | Depth without weight; follows the theme | Images |
| Hero cards | HTML/CSS mini dashboard (bars), phone mock, mono chip "IA · categorizado"/"AI · categorized" (feature 005 replaced the phone with a code card and the chip with "em produção") | Hints at WR's services; theme-aware; zero image bytes | Screenshots |
| Section | `#solutions` after Services; product card (phone + text, 2×2 highlight tiles); Juntos green only as accent | Same idea as the reference (product as a featured card), different structure and proportions | Separate page; cloning the reference's layout |
| Juntos icon | Inline SVG redrawn from the app icon (three figures on green) | No image request; crisp | Copying the PNG |
| Juntos colors | Accent `#0E8A6B` (light), `#34C79A` for text/accents in dark, tile `#16A075` with white figures | AA contrast in both themes | Full Juntos palette |
| Scroll reveal | Out of scope | axe and Lighthouse run on unscrolled pages; partially transparent content risks false contrast failures and hides content without JS | `animation-timeline: view()` now |

## R3 — Juntos facts (from its code)

- Forecast: current month + 12 (`src/features/forecast/projection.ts`) → "next 12 months".
- AI: `app/Ai/Agents/CategorizarGasto.php` (seven fixed categories). Owner: announce as available.
- MCP server: not in the code; announced as coming soon.
- App language: Portuguese only; the web app is a client-side SPA.
- Icon: three figures (two adults, one child) in white on `#16A075`-ish green.
