# Implementation Plan: Theme from the device, founder copy and WR logo in the clients title

**Branch**: `016-system-theme-and-copy` | **Spec**: [spec.md](./spec.md)

## Summary

Small change on top of feature 015: the pre-paint script now resolves the theme from the saved choice or the device preference; copy and a logo in one heading.

## Design

- **Attribute model:** with JS, `data-theme` is always set (`light` or `dark`) by the script. CSS keeps the 015 rules: light tokens under `[data-theme='light']`, dark in `:root` (so no-JS and `data-theme='dark'` are dark). Label rules (`html:not([data-theme='light']) .theme-when-light`, `html[data-theme='light'] .theme-when-dark`) keep working.
- **`themeScript`** (`src/lib/inline-scripts.ts`): reads storage (guarded); `pick = saved in {light,dark} ? saved : (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')`; `apply(pick)` sets the attribute and every `theme-color`/`color-scheme` meta; adds a `change` listener (`addEventListener`, falling back to `addListener` on old Safari) that re-applies only while storage holds no valid choice and `<html>` has no `data-theme-chosen` marker. No globals besides the DOM.
- **`ThemeToggle`**: next = current light ? dark : light; always sets the attribute (`dark` explicitly now), sets `data-theme-chosen`, stores the choice (guarded); updates every meta copy.
- **Viewport metas** stay dark (`colorScheme: 'dark'`, `themeColor: #16292b`) as the no-JS fallback; the script fixes them before paint.
- **Clients title** (`src/components/Clients.tsx`): render the dictionary title with its trailing `\u00a0WR` replaced by a nowrap span holding the previous word, a non-breaking space, `<span className="sr-only">WR</span>` and `<WrMark>` (aria-hidden) sized in `em` (about 0.72em tall, baseline aligned) in `text-primary`. Dictionary titles stay as full strings (single source of the accessible text).
- **Country chips** (`src/components/Clients.tsx`): replace the subtitle paragraph with `<p>` label + `<ul>` of two `<li>` chips (`border-tag-line bg-tag-bg text-ink` rounded-full, 17–18px, `font-display`), each with `next/image` (`unoptimized`, `alt=""`, 22×16) from `/flags/br.svg` / `/flags/us.svg`; the `<ul>` has `aria-labelledby` pointing at the label; the US name reuses `clients.countryUs.full` and the name. Dictionary: `clients.countriesLabel` and `clients.countries: [string, string]` replace `clients.subtitle`. Flag SVGs: simplified BR (green field, yellow rhombus, blue disc) and US (13 stripes, canton `#0A3161` without stars; checked against the no-purple list), each under 1 KB, with a thin border so they read on both themes.
- **Copy**: `pt.about.role`, `en.about.role`, `bio1Post` in both.
- **Playwright**: `use.colorScheme: 'dark'` in `playwright.config.ts`.
- **Contrast**: unchanged tokens; the logo is a graphic (3:1 needed): `#86BBAE` on dark surface and `#2F5F61` on white are well above.

## Constitution Check

- IV amended (4.0.0) in its own first commit: device-driven initial theme, dark without JS, saved choice wins; the "open product decision" sentence resolved; flag SVGs added to the content-asset exception next to client logos. VI smoke list rewritten. Sync Impact Report lists IV and VI; I–III, V–VIII unaffected. III/VI (tests both themes) keep passing.

## Testing

- Audit tests that force `colorScheme: 'light'` (`clients.spec.ts`, `hero.spec.ts`) and drop the forcing unless light is intended; `expectTheme` checks `data-theme="dark"` with JS and every `theme-color` meta copy.
- Assert the dictionary clients titles end in `\u00a0WR`; 320 px checks use `setViewportSize`.
- `theme.spec.ts`: device light/dark/no-preference with empty storage; saved light on dark device, saved dark on light device; live `emulateMedia` change with and without saved choice; 404 on a light device; no-JS dark on a light device; toggle flow.
- `a11y.spec.ts`: dark run on a dark device, light run on a light device (no storage).
- `home.spec.ts`/`clients.spec.ts`: role and bio text; clients heading accessible name, one `svg` in the heading, the last word and the svg share the same line box at 320 px and 1280 px.
