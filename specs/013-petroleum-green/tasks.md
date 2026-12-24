# Tasks: Petroleum green brand

- [X] T001 [US1] Tokens and gradients in `src/app/globals.css`; hard-coded colours in `src/components/HeroVisual.tsx`, `src/components/FinalCta.tsx`, `src/components/JuntosPhone.tsx`; `themeColor` in `src/app/[locale]/layout.tsx`, `src/app/(root)/layout.tsx`, `src/app/global-not-found.tsx` — commit `feat(brand): petroleum green palette`
- [X] T002 [US1] Copy the green PNGs from the design project over `brand/*.png`; regenerate `src/app/icon.png`, `src/app/apple-icon.png`; update `scripts/generate-og.tsx` and regenerate `public/og/*.png` — commit `feat(brand): green logo files, app icons and share images`
- [X] T003 [US1] Tests: `tests/e2e/dark-only.spec.ts`, `tests/e2e/clients.spec.ts`, new `tests/unit/no-purple.test.mjs` — commit `test(brand): cover the petroleum green palette`
- [X] T004 [US2] Recolour `brand/identidade-visual.html` and `brand/prototipo-site.html` — commit `docs(brand): petroleum green brand references`
- [X] T005 Constitution 2.1.0 (Principle IV gradient, Sync Impact note); decision 043 and notes on 014/042 in `docs/decisions.md`; README if it names colours — commit `docs: record the petroleum green brand`

Note: T004 ran before T003 because the guard test also scans `brand/*.html`. The design project already held the recoloured `brand/` HTML, so it was copied instead of recoloured by script (the prototype keeps "6+").
