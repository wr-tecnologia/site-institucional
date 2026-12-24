# Implementation Plan: Light theme option and highlighted Juntos and About

## Summary

Restore the theme toggle removed in feature 012 (git `ec29788~1`), adapted: dark is the `:root` default, light lives under `html[data-theme='light']`, no `prefers-color-scheme` rule. Add a band token and a `section-band` style used by Solutions (through `Section tone="band"`) and About.

## Technical Context

Next.js 16 static export, Tailwind 4 tokens, inline pre-paint scripts (CSP uses `'unsafe-inline'`, no hashes), Playwright + axe, Lighthouse CI.

## Design

- Label rules for "absent = dark": `html:not([data-theme='light']) .theme-when-light { display: none }` and `html[data-theme='light'] .theme-when-dark { display: none }`. The restored toggle sets `data-theme='light'` or removes the attribute, stores `light`/`dark`, and updates the theme-color and color-scheme metas.
- `bg-action :focus-visible` outline → fixed `#F3F7F5`.
- `viewport.colorScheme` stays `dark` (initial canvas matches the default); the pre-paint script and toggle switch `meta[name=color-scheme]` to `light`, and `:root[data-theme='light']` sets `color-scheme: light` for scrollbars and controls.
- Solutions and About are adjacent, so they form one band block: both get `section-band`, About keeps its top border as the divider, glows differ (`--color-juntos-soft` vs brand green).
- Hero accent end `#3F7F75` is ~3.4:1 under the light hero glow: still ≥ 3:1 for large text.
- `globals.css`: new tokens `--color-band`, `--brand-text-from/to`; light block; `text-brand` uses the vars; `.theme-when-light` / `.theme-when-dark` label rules; `.section-band` (bg band, glow via `--band-glow`).
- `src/lib/inline-scripts.ts`: `THEME_STORAGE_KEY = 'wr-theme'`; `themeScript` = js-class swap + `if (localStorage 'wr-theme' === 'light') { data-theme=light; meta theme-color = #f6f8f6 }`. Used by the three root layouts instead of `jsClassScript`.
- `src/components/ThemeToggle.tsx`: restored from 012; toggles `data-theme` between absent (dark) and `light`, saves `light`/`dark`, updates the theme-color meta.
- `Header.tsx` / `page.tsx`: `themeToggle` slot (desktop next to language switch, mobile next to menu button), as before 012. 404 and root pages keep no toggle but honour the saved theme.
- `icons.tsx`: Sun/Moon back. Dictionaries/types: `nav.themeToDark`, `nav.themeToLight`.
- `HeroVisual.tsx`: gradient stops use `style={{ stopColor: 'var(--brand-text-from)' }}`.
- `Section.tsx`: `tone?: 'surface' | 'bg' | 'band'`; Solutions uses `band`; About's `<section>` gets `section-band`.
- `viewport.colorScheme` stays `dark` (initial canvas dark, matching the default); light sets `color-scheme: light` on `:root[data-theme='light']`.

## Contrast (light)

| Text | bg #F6F8F6 | surface #FFF | band #EAF0ED |
|---|---|---|---|
| ink #16292B | 14.2 | 15.2 | 13.1 |
| ink-2 #3A5254 | 7.8 | 8.4 | 7.2 |
| muted #51686A | 5.6 | 5.9 | 5.1 |
| subtle #587170 | 4.9 | 5.3 | 4.5 |
| primary #2F5F61 | 6.7 | 7.2 | 6.2 |
| juntos #0B6E55 | 5.8 | 6.2 | 5.4 |
| control #6F8E89 (non-text) | 3.3 | 3.6 | 3.1 |

Dark band `#11201F`: subtle 6.8, primary 7.8. Large accent gradient on light: `#2F5F61` 6.7, `#3F7F75` 4.4 (large text, ≥ 3).

## Constitution Check

IV is redefined (single dark theme → dark default plus optional light) and VI's smoke list regains the theme toggle: amendment to 3.0.0 in this feature. Others pass.

## Tests

- Each behaviour change updates its tests in the same commit, so `npm test` passes at every commit.
- Replace `tests/e2e/dark-only.spec.ts` with `tests/e2e/theme.spec.ts`: dark on every device setting; toggle to light and back (accessible name, `data-theme`, bg colour, theme-color meta); persistence across reload and language switch; saved light applied by DOMContentLoaded; no-JS dark and button hidden; 404 and `/` honour saved light (data-theme and theme-color meta); dictionaries have both labels.
- `a11y.spec.ts`: run axe in both themes.
- New layout checks: Solutions and About background differ from neighbours in both themes.
- Existing specs keep passing (they run in the dark default).
