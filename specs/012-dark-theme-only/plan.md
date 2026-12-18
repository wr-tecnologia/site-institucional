# Implementation Plan: Dark theme only

**Branch**: `012-dark-theme-only` | **Spec**: [spec.md](./spec.md)

## Constitution Check

Principle IV (Brand Fidelity) explicitly left "keep both themes or fix one" open and said dropping one is "a token and toggle change"; this feature exercises that and amends the text (FR-005). Everything else unchanged. ✓ after amendment.

## Design

- `src/app/globals.css`: `:root` gets the dark values (+ `color-scheme: dark`); delete the `:root[data-theme='dark']` block, the `@media (prefers-color-scheme: dark)` block and the `.theme-when-*` rules. Keep `--color-juntos-tile` (only defined once today). Fix the hero-glow comment ("capped for very wide screens", the cap is reached at ~3200 px).
- `src/lib/inline-scripts.ts`: `themeScript` → `jsClassScript` (only the class swap); drop `THEME_STORAGE_KEY`. Update imports in `src/app/[locale]/layout.tsx`, `src/app/(root)/layout.tsx`, `src/app/global-not-found.tsx`. CSP uses `'unsafe-inline'` (decision on inline scripts), so no hash to update.
- `export const viewport: Viewport = { colorScheme: 'dark', themeColor: '#0a0816' }` in `src/app/[locale]/layout.tsx`, `src/app/(root)/layout.tsx` and `src/app/global-not-found.tsx` (its own root layout). Keep `--color-on-action` and `--color-juntos-tile`, which only the light block defined.
- Delete `src/components/ThemeToggle.tsx`; remove the `themeToggle` prop from `Header.tsx` and its use in `src/app/[locale]/page.tsx`; drop now-unused `SunIcon`/`MoonIcon` from `icons.tsx` if nothing else uses them; remove `nav.themeToDark`/`themeToLight` from `types.ts`, `pt.ts`, `en.ts`; update the stale comment in `LanguageSwitch.tsx`.
- Tests: delete `tests/e2e/theme.spec.ts` and add `tests/e2e/dark-only.spec.ts` (SC-001: light device with and without JS, `/pt/` and the 404, old `wr-theme=light` in storage, no toggle, `color-scheme` and `theme-color` meta). Remove light/dark loops in `a11y.spec.ts`, `clients.spec.ts`, `hero.spec.ts`, `layout.spec.ts`, `i18n.spec.ts`, `security-headers.spec.ts` (keep the assertions for the single theme).
- Tests run on an emulated light device to prove the site stays dark; the old "before first paint" check is ported to the `js` class.
- Docs: constitution 2.0.0 amendment with Sync Impact note; README; PR template checklist; decision 042; close the open question.
