# Implementation Plan: Petroleum green brand

**Branch**: `013-petroleum-green` | **Spec**: [spec.md](./spec.md)

## Summary

Swap colour values only: CSS tokens and utilities in `src/app/globals.css`, three hard-coded colours in components (`HeroVisual.tsx`, `FinalCta.tsx`, `JuntosPhone.tsx` shadow), `themeColor` in the three root layouts, the OG generator, the two app icons, and the `brand/` reference files. No layout, copy or structure change.

## Technical Context

Next.js 16 static export, Tailwind 4 tokens, Playwright + axe, Lighthouse CI. Images processed with `sharp` (already a dependency). OG images via `npm run og` (`scripts/generate-og.tsx`, committed output in `public/og/`).

## Constitution Check

- I Bilingual parity: no copy change. Pass.
- II Static export: no runtime change. Pass.
- III Measured quality: contrast verified (table below), axe + Lighthouse in CI. Pass.
- IV Brand fidelity: tokens come from the updated brand guide. Principle IV quotes the purple gradient, so it is amended to the green one (2.0.0 → 2.1.0, Sync Impact note). Single dark theme kept.
- V Privacy: unchanged. VI Tests: dark-only and clients colour assertions updated; new guard test. Pass.

## Contrast (computed, WCAG relative luminance)

| Text | bg #16292B | surface #1A2F31 | card #1D3537 |
|---|---|---|---|
| ink #F3F7F5 | 14.0 | 13.0 | 12.0 |
| ink-2 #B4C8C4 | 8.7 | 8.0 | 7.4 |
| muted #9BB5B0 | 7.0 | 6.4 | 6.0 |
| subtle #8FAAA6 | 6.1 | 5.7 | 5.2 |
| primary #86BBAE | 7.0 | 6.5 | 6.0 |
| focus #A9D3C8 | 9.3 | 8.6 | 7.9 |
| gradient low end #7FB5A8 | 6.6 | 6.1 | 5.6 |
| control #6F8E89 (non-text) | 4.3 | 4.0 | 3.7 |

White on `#2F5F61` 7.2, on `#3F7F75` 4.7. `#2F5F61` on white (final CTA button) 7.2.

## Design notes

- `bg-action` no longer needs a darker variant: the brand gradient already keeps white text above 4.5:1. It adds `box-shadow: inset 0 0 0 1px rgb(169 211 200 / 0.25)` so filled buttons stand out from the page.
- Surface `#1A2F31` and card `#1D3537` are the guide's two surface greens in the order that keeps the current bg < surface < card lightness steps (the guide labels `#1D3537` "Superfície"; on the site it is the raised card).
- Primary is `#86BBAE`, not sage: sage vs ink-2 is 1.07:1, so eyebrows, stat numbers and links would read as body text. Sage stays for focus rings and the hero gradient.
- Shadows: `rgb(6 14 15 / x)`, darker than the page so they stay visible.
- Comments in `globals.css` and decisions 014/042 get a note pointing to 043.
- Muted map: the old saturated lilac `#A99FE0` → `#9BB5B0` (the guide's small-text green); `#9A93B5` → `#8FAAA6` (the map's "lilás claro"); `#7C7599` → `#6F8E89`.
- Green PNGs: fetched from the owner's design project with the artifacts read tool into the session scratchpad, copied over `brand/*.png` first (T002), then `brand/wr-icon-1024.png` is resized with sharp to 192 and 180, same as the purple ones.
- `brand/*.html`: Python replace with the owner's map (case-insensitive hex and `rgba(r,g,b,` prefixes), then grep for leftovers and map the remaining lilacs to the nearest green of the guide.
- Tests: `DARK_BG` → `rgb(22, 41, 43)`, theme colour `#16292b`; clients muted → `rgb(155, 181, 176)`; new `tests/unit/no-purple.test.mjs` scans `src/`, `scripts/`, `brand/*.html` and `out/**/*.css` (when built) for the old values per FR-009, asserting non-empty scans and a planted-sample match.

## Out of scope

Client logos, the Invisto proposal, fonts, copy, layout, the Juntos palette.
