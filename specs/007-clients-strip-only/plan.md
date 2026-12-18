# Implementation Plan: Clients section is the logo strip only

**Branch**: `007-clients-strip-only` | **Spec**: [spec.md](./spec.md)

## Constitution Check

- WCAG 2.2.2 still met: a keyboard-reachable pause control (visually hidden until focus, the skip-link pattern) plus hover pause and static mode for reduced motion / no JS. Recorded in decision 037. ✓
- Bilingual parity, no new dependencies, static export unchanged. ✓

## Design

- **Cards removed**: `Clients.tsx` renders `Section` + subtitle + `LogoMarquee` only; delete `GroupCard`, `GroupHeading`, `BrandChip`; delete `Brand`, `LogoTile`, `ClientGroup`, `clientGroups` from `site.ts`; delete `clients.brandsLabel`, `clients.ticto` from types/dictionaries; delete `--color-tile-*` tokens. `CountryTag` stays (strip).
- **Bigger**: `ClientLogo.displayHeight` becomes the desktop height (×1.5 of 006: Kontik 45, Zupper 30, Elyon 54, mr.print 39, Ampliz 39, Ticto 45, text 33). Inline style sets `--h: <px>`; CSS sets `height: calc(var(--h) * 0.75)` below 768 px and `var(--h)` from 768 px; width via `aspect-ratio: w / h` with `height` (no JS, no CLS); `flex-shrink: 0`. `--h` carries `px`. Animation duration 65 s (the track is ~1.5× wider; keeps the old speed). Text fallbacks use `font-size` the same way. Item spacing 48 px mobile / 80 px desktop; the section gets more room around the strip (`mt-14 md:mt-16`, `py-4`).
- **Hidden pause button**: `.client-marquee` becomes `position: relative`; `.client-marquee__pause` (only in motion mode) is the sr-only pattern (`position:absolute; width:1px; height:1px; overflow:hidden; clip-path: inset(50%); white-space: nowrap`) and on `:focus` and while `[data-paused='true']` becomes `left:0; top: calc(50% - 22px); width/height: 44px` (explicit, unlayered), `clip-path:none; overflow:visible; z-index:2` with `background: var(--color-surface)` — no transform (`.interactive` uses one on `:active`). It is a sibling of the masked viewport, so the edge fade does not touch it. `scroll-margin-block: 6rem` keeps it clear of the sticky header when focus scrolls to it. The viewport no longer shares a flex row with it (full width).
- **Title**: `Section` gets an optional `titleClassName` to replace `max-w-[640px]`; Clients passes `md:max-w-none`. Dictionaries use a no-break space: `'Empresas que confiam na\u00a0WR'`, `'Companies that trust\u00a0WR'`.

## Tests

- `home.spec`: replace the "five client groups" test with "the Clients section shows only the logo strip" (no `[data-testid^="client-"]`, the strip present).
- `clients.spec`: drop the card scope from the US-tag test; add button hidden-until-focus (bounding box ≤ 1 px before focus; ≥ 44×44 and visible after `Tab` reaches it; Enter toggles), heights at 390 and 1280 px within the spec ranges, copy width ≥ `.client-marquee__viewport` width at 1920 px; existing pause tests focus the button first.
- `i18n.spec` "scrolling to clients after a menu link wins (tall desktop)": when the page is at the bottom after scrolling, expect `contact` (the rule), else the section.
- Button: reached with real Tab presses; `elementFromPoint` at its centre returns it; axe with it focused in both themes; stays visible after pausing and blurring.
- `layout`/`i18n` tests: title on one line (h2 height ≤ 1.3 × line-height at 768/1024/1280) and "WR" not alone (the last line contains "na WR"/"trust WR" — measured with a Range on the text) at 320/390.
