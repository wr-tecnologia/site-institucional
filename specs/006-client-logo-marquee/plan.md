# Implementation Plan: Client logo marquee

**Branch**: `006-client-logo-marquee` | **Spec**: [spec.md](./spec.md)

## Summary

Add a looping, pausable, theme-neutral logo strip at the top of #clients, plus a Brazil/USA subtitle and a FineWolf "USA" tag.

## Technical Context

Next.js 16 static export, React 19, Tailwind 4 tokens in `src/app/globals.css`, Playwright + axe, Lighthouse CI. CSP allows `img-src 'self' data:` and inline styles. No new dependencies.

## Constitution Check

- Bilingual parity: new strings in both dictionaries (types enforce it). ✓
- Accessibility WCAG 2.2 AA incl. 2.2.2: pause control, hover/focus pause, reduced motion. ✓
- Performance: local SVG/WebP assets ≤ 12 KB each, explicit width/height (no CLS), CSS-only animation; JS only for the pause toggle (tiny client component). ✓
- No tracking, no external requests: logos are copied into `public/clients/`. ✓

## Design

### Assets (`public/clients/`)

- SVG from official sites: `ticto.svg` (ticto.com.br/logo.svg), `zupper.svg` (inline header SVG of zupper.com.br), `kontik.svg` (header lockup of kontik.com.br). Cleaned: classes, styles and CSS variables removed; colours irrelevant (see colour below).
- Raster from official sources, trimmed and converted to WebP with alpha: `elyon.webp` (graficaelyon.com.br header logo), `mrprint.webp` and `ampliz.webp` (owner's Elyon repositories, the same files those products ship).
- Sources recorded in decision 036.

### Data (`src/content/site.ts`)

`ClientLogo = { name, logo: string | null, width, height, displayHeight, country?: 'us' }`, list `clientLogos` in the spec order. `width`/`height` are the file's intrinsic size (aspect ratio); `displayHeight` in px (20–36) for optical balance. `Brand` gains `country?: 'us'` (FineWolf).

### Colour (one painted colour)

Each logo is a `<span role="img" aria-label={name}>` whose inline style sets `mask-image: url(file)` (+ `-webkit-` prefix), `mask-size: contain`, `mask-repeat: no-repeat`, `width`/`height` in px; class `.client-logo` paints `background-color: var(--color-muted)`. The colour therefore comes from the theme token, which already switches in light, `[data-theme='dark']` and the no-JS `prefers-color-scheme` block — no filters, no opacity. Text fallbacks are spans with `color: var(--color-muted)` in the display font (AA as text). CSP allows `img-src 'self'` and inline styles (also in the CloudFront policy) — nothing to change.

### Markup

```
<div class="client-marquee" data-paused>          ← wrapper
  <button class="js-only" aria-pressed>…</button> ← first, ≥44×44, fixed label + icon
  <div class="client-marquee__viewport">          ← overflow hidden, edge fade, hover pause
    <div class="client-marquee__track">            ← width: max-content, flex, no gap
      <ul aria-label={label}>9 × <li></ul>         ← items spaced with padding-inline-end
      <ul aria-hidden="true" inert>9 × <li></ul>   ← duplicate copy for the loop
```

### Motion

- `@keyframes client-marquee { to { transform: translateX(-50%) } }`, 45 s linear infinite, applied only under `html.js` AND `@media (prefers-reduced-motion: no-preference)`. Two identical copies, no gap on the track, spacing as `padding-inline-end` on each item → −50 % lands exactly on the start of the second copy. One copy is ≈ 1 500 px wide (9 items), wider than the 1 100 px viewport, so no blank gap appears.
- Paused by `[data-paused='true']` and, on `(hover: hover)` devices, by hovering the viewport. No `:focus-within` pause: with the button focused, "resume" would look broken (PR review).
- Static mode (no JS or reduced motion): the duplicate `ul` is `display: none`, the list wraps (`flex-wrap`, centred, row gap), the edge mask is removed, the button is hidden.
- `LogoMarquee` is a small client component (state `paused`, toggles `data-paused` and `aria-pressed`).

### Copy

`clients.subtitle`, `clients.marquee.{label, pause}`, `clients.countryUs.{short, full}` in `types.ts`, `pt.ts`, `en.ts`. PT: "Clientes no Brasil e nos Estados Unidos." / "Clientes da WR" / "Pausar animação" / "EUA" / "Estados Unidos". EN: "Clients in Brazil and the United States." / "WR clients" / "Pause animation" / "USA" / "United States".

### Subtitle

Rendered by `Clients` as the first child of `Section` (a `<p>` right after the h2); `Section` itself is unchanged.

### US tag

`<span aria-hidden="true">EUA</span><span class="sr-only"> (Estados Unidos)</span>` after FineWolf in the strip (inside the hidden copy it is hidden anyway) and in `BrandChip`.

### SVG safety

The three SVGs are rewritten from the official files keeping only `<svg>`, `<path>`, `<g>`, `<rect>`, `<circle>`, `<defs>`, `<clipPath>` and geometry attributes. A unit test (`tests/unit/client-logos.test.mjs`) fails if any file in `public/clients/` is over 12 KB or an SVG contains `<script`, ` on…=`, `foreignObject`, `href=` or `url(`.

## Tests

- New `tests/e2e/clients.spec.ts`:
  - list `aria-label` has 9 items in order with names; duplicate list is `aria-hidden` and `inert`;
  - every `.client-logo` and text fallback has the same computed colour (`background-color` / `color`), equal to `--color-muted`, in light, dark and JS-off dark;
  - pause: button first in the strip, `aria-pressed` toggles, `animation-play-state` becomes `paused`; focusing the button pauses;
  - reduced motion and JS-off: `animation-name: none`, duplicate hidden, button hidden;
  - US tag visible, sr text present, PT/EN; subtitle PT/EN;
  - no horizontal scroll at 320 px with motion allowed and reduced;
  - axe on `#clients` with motion allowed, and JS-off dark.
- `tests/e2e/layout.spec.ts` "every image loads": runs with reduced motion so nothing keeps moving (the strip uses no `<img>`, but this keeps the test stable for any future image in it); mask files are checked by requesting each `public/clients/*` URL and expecting 200.
- Unit test for FR-004 (size + SVG safety).
- Existing a11y, i18n, home order and Lighthouse suites keep passing.
