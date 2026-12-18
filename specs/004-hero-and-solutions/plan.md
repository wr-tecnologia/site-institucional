# Implementation Plan: Animated hero and "Our solutions" section featuring Juntos

**Branch**: `004-hero-and-solutions` | **Date**: 2026-12-18 | **Spec**: [spec.md](spec.md) |
**Research**: [research.md](research.md)

## Summary

A CSS-only, one-shot animated visual in the hero (WR mark drawing itself, three cards rising) and a
new `#solutions` section presenting Juntos with a golden-ratio card and a phone mock built in HTML/CSS.
No JavaScript, images, fonts or dependencies are added.

## Technical Context

TypeScript 6.0.3, React 19.3 server components, Next.js 16.5.3 static export, Tailwind 4.3 (tokens in
`src/app/globals.css`). Tests: Playwright + axe; Lighthouse CI. CSP forbids third-party assets.

## Constitution Check

| Principle | Status |
|---|---|
| Static only | ✅ server components, CSS only |
| Bilingual parity | ✅ all copy in both dictionaries (typed `Dictionary`) |
| WCAG 2.2 AA | ✅ decorative visuals `aria-hidden`; no loop; reduced motion = no animation; AA colors |
| Lighthouse 95+ | ✅ no JS, no images; fixed-size visuals (no CLS); headline stays LCP |
| Privacy | ✅ no third-party requests |
| Tests | ✅ e2e for order, nav, link, a11y attributes, reduced motion, language switch |

No violations.

## Design

### Tokens (`src/app/globals.css`)

- `--color-juntos`: `#0E8A6B` (light), `#34C79A` (dark, both dark blocks).
- `--color-juntos-tile`: `#16A075` (both themes; white figures on it are decorative).
- `--color-juntos-soft`: `rgb(14 138 107 / 0.12)` light / `rgb(52 199 154 / 0.14)` dark.
- `--ease-out-soft: cubic-bezier(0.2, 0.7, 0.2, 1)`.
- Mapped in `@theme inline` like the others.

### Animations (`globals.css`, one block)

```text
@media (prefers-reduced-motion: no-preference) {
  .hero-mark path   → stroke-dasharray: 1; stroke-dashoffset 1 → 0 (pathLength="1"), 1.2s, delay 0/120/240ms
  .hero-card        → opacity 0→1, translateY(16px)→0, 0.6s, delays via --delay (500/620/740ms)
  .hero-underline   → transform scaleX(0)→1, origin left, 0.8s, delay 300ms
  all with animation-fill-mode: backwards and the soft easing
}
```

The base styles are the final state, so reduced motion (and browsers without animation) show the
finished composition. `pathLength="1"` on the mark's paths makes the dash math independent of path
length.

### Hero (`src/components/Hero.tsx` + new `src/components/HeroVisual.tsx`)

- `Hero` becomes a grid: `lg:grid-cols-[1.05fr_0.95fr]`, text column unchanged except the headline
  size steps down at `lg` to fit the column (`lg:text-[64px]`) and the accent words get an
  underline span (`.hero-underline`, `bg-brand`, 6 px, rounded, `aria-hidden`).
- `HeroVisual` (server component, `aria-hidden="true"`): a relative box of fixed height (mobile
  260 px, `lg` 460 px) with:
  - background grid: `background-image` two `linear-gradient`s of `--color-line` at 64 px, masked by
    a radial gradient (hidden below `sm`);
  - the WR mark (reuse `WrMark` with a `pathLength` option and `className="hero-mark"`, stroke
    `url(#wr-gradient)` with an inline `<linearGradient>`), centered behind the cards;
  - card 1 "dashboard" (hidden below `lg`): title bar dots, 5 bars of different heights;
  - card 2 "phone" (replaced by an abstract code card in feature 005, decision 035): a rounded 9:19 frame
    with a header line, a big number and 3 rows;
  - card 3 "AI chip" (renamed to a neutral "live in production" chip in feature 005): mono text from the dictionary (`hero.visual.aiChip`: "IA · categorizado" /
    "AI · categorized") with a small dot in `--color-success`.
  - Cards use `bg-surface`, `border-line`, a soft shadow; positions absolute with percentages.
- No focusable elements; text inside is decorative (in the dictionary only for language parity).

### Solutions (`src/components/Solutions.tsx`, `src/components/JuntosIcon.tsx`, `src/components/JuntosPhone.tsx`)

- Uses `Section` (`id="solutions"`, tone `bg`) with eyebrow, title and a support paragraph.
- Card: `grid lg:grid-cols-[38.2fr_61.8fr]`, `bg-card`, `border-line`, radius 24 px, a radial glow
  of `--color-juntos-soft` in the top-right corner.
  - Left: `JuntosIcon` (48 px) + "Juntos"; h3 headline; lead paragraph with `<strong>` question;
    `<ul>` of four highlights (`<strong>` start + detail, hairline separators; the MCP item has a
    small "em breve"/"coming soon" pill); the button (`Link`-styled `<a>` with `target="_blank"`,
    `rel="noopener noreferrer"`, sr-only new-tab hint, `bg-juntos` text white — contrast checked
    on `#0E8A6B` and a darker `#0B6E55` in dark if needed); the note in small muted text.
  - Right: `JuntosPhone` (`aria-hidden`): frame with notch, "Sobra prevista em março" label + value,
    six bars (heights from data), a row "Padaria · Alimentação" with an "IA" chip, three avatar
    circles in swatch colors. All text from `t.solutions.mock`.
- `JuntosIcon`: `svg viewBox 0 0 1024 1024`, rounded rect `#16A075` (rx 230), white circles and
  rounded rects matching the app icon geometry; `aria-hidden` (name shown as text).

### Content

- `src/i18n/types.ts`: `nav.solutions`; `hero.visual: { aiChip: string; dashboardLabel: string;
  phoneLabel: string; phoneValue: string }` (feature 005 replaced `phoneLabel`, `phoneValue` and `aiChip`
  with `codeFile`, `codeStatus` and `liveChip`); `solutions: { eyebrow, title, support, juntos: {
  headline, leadQuestion, leadAnswer, highlights: { title; detail; soon?: boolean }[], soon, cta,
  note }, mock: { monthLabel, value, expense, category, ai } }`.
- `src/content/site.ts`: `juntosUrl: 'https://juntos.wrtecnologia.app'`.
- PT/EN copy from spec US2 and research (drafts reviewed in `docs/open-questions.md`).

### Navigation

`Header` nav items gain `{ href: '#solutions', label: t.nav.solutions }` between services and about
(desktop and mobile share the list).

### Tests

- `tests/e2e/home.spec.ts`: section order includes `solutions-title`; nav has "Soluções".
- `tests/e2e/i18n.spec.ts`: EN order matches PT (existing test); switch keeps `#solutions` (add to
  the 003 loop of sections).
- New `tests/e2e/solutions.spec.ts`: content per locale (headline, 4 highlights, "em breve" pill on
  MCP, note), link attributes and href, mock `aria-hidden`.
- New `tests/e2e/hero.spec.ts`: visual `aria-hidden`, zero focusable descendants; with
  `reducedMotion: 'reduce'` context, `.hero-card` and `.hero-mark path` computed `animation-name` is
  `none`; without it, they are `hero-rise` / `hero-draw`; the visual's height is fixed (bounding box
  equal before and after 3 s).
- axe (existing `a11y.spec.ts`) covers the new section in both themes; run after animations end
  (wait 2.5 s or use reduced motion in the a11y context to avoid measuring mid-fade) — the plan uses
  `reducedMotion: 'reduce'` for axe runs so the final colors are measured.
- CSS budget: a unit test sums the size of `out/_next/static/**/*.css` and compares with a recorded
  baseline + 6 KB? Simpler: measured once in the PR description (SC-004) — no automated test.

## Files

```text
src/app/globals.css
src/components/Hero.tsx, HeroVisual.tsx (new), WrMark.tsx
src/components/Solutions.tsx, JuntosIcon.tsx, JuntosPhone.tsx (new)
src/components/Header.tsx
src/app/[locale]/page.tsx
src/i18n/types.ts, dictionaries/pt.ts, dictionaries/en.ts
src/content/site.ts
tests/e2e/hero.spec.ts, solutions.spec.ts (new); home.spec.ts, i18n.spec.ts, a11y.spec.ts
docs/decisions.md, docs/open-questions.md, README.md
```


## Amendments after the design review (binding; they override the sections above)

1. **Colors / contrast** (blocker): the Juntos button uses WR's `bg-action` (violet), not green.
   Tokens become: `--color-juntos` = `#0B6E55` in light (6.2:1 on white) and `#34C79A` in dark
   (≥ 8.6:1 on `#0a0816`/`#13102a`), used only for small text accents and the mock's numbers;
   `--color-juntos-tile` `#16A075` only behind the icon's white shapes (no text);
   `--color-juntos-soft` for the glow only (never behind text). All text in the hero cards, the
   phone mock and the pills uses `ink`, `ink-2`, `muted` or `--color-juntos`, each AA on its
   surface in both themes (axe checks `aria-hidden` text too). The "em breve" pill uses the
   existing `tag` / `tag-bg` / `tag-line` tokens.
2. **WR mark gradient**: `<linearGradient gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="196"
   y2="120">` so the three strokes share one gradient; `HeroVisual` is rendered once (never a
   hidden duplicate). Id: `hero-wr-gradient`.
3. **Stroke draw**: `stroke-dasharray: 1 2` (avoids the round-cap dot at the path end), set inside
   the `no-preference` block only.
4. **Accent underline**: the accent span gets `whitespace-nowrap`; the underline is a separate,
   empty, `aria-hidden` span positioned under it.
5. **Header at 768–1023 px**: with a fourth link, show the desktop nav from `lg` and the mobile menu
   below `lg` if a 768 px test shows wrapping; a layout test at 768 px asserts one header row and no
   horizontal scroll.
6. **Overflow**: the hero visual has `overflow-hidden`.
7. **Section tones**: Solutions uses tone `bg` with the card on `bg-surface` (visible on both
   themes); About follows as today.
8. **Distinct from the reference** (inspiration, not a clone):
   - hero grid `lg:grid-cols-[7fr_5fr]`;
   - Juntos card split `lg:grid-cols-[1fr_1fr]` on desktop, the phone on the left, the text on the right;
   - easing `cubic-bezier(0.16, 1, 0.3, 1)` (`--ease-out-soft`), card rise 20 px over 0.7 s;
   - hero background: a 28 px **dot** pattern (radial-gradient dots in `--color-line`), masked;
     not a line grid;
   - highlights as a 2×2 grid of small tiles (title + detail), not a hairline list;
   - the glow sits bottom-left of the card.
9. **Headings**: in the card, the h3 is the product name "Juntos" (with the icon); the one-line
   headline is a paragraph right below it.
10. **Tests**: drop the "bounding box after 3 s" check; instead assert the visual's height equals the
    fixed value per breakpoint (260 px mobile, 460 px desktop). Add `solutions` to the
    language-switch loop (all three viewports). Assert the link's accessible name contains
    `t.a11y.newTab`. Add 320 px checks (no horizontal scroll with the new hero and mock — covered by
    the existing layout test) and a 768 px header test. axe runs keep one context per theme with
    `reducedMotion: 'reduce'` (final state equals base style).
11. **Docs**: 001 spec FR-003a gets a note pointing to 004 (FR-013).
