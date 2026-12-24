# Tasks: Light theme option and highlighted Juntos and About

Each task updates the tests its change affects, so `npm test` passes at every commit.

- [ ] T001 Constitution 3.0.0 (III contrast/axe in both themes, IV dark default plus optional light via button, VI theme toggle smoke test) in `.specify/memory/constitution.md` — commit `docs(constitution): dark default with an optional light theme`
- [ ] T002 [US1] Light tokens, theme-aware gradients, label rules, fixed focus colour inside `bg-action` in `src/app/globals.css`; `themeScript` in `src/lib/inline-scripts.ts` used by the three root layouts; `src/components/HeroVisual.tsx` stops; `src/components/ThemeToggle.tsx`, `src/components/icons.tsx`, `src/components/Header.tsx`, `src/app/[locale]/page.tsx`, dictionaries and types; `tests/e2e/theme.spec.ts` replaces `tests/e2e/dark-only.spec.ts`; `tests/e2e/a11y.spec.ts` in both themes — commit `feat(theme): optional light theme with a toggle`
- [ ] T003 [US2] Band token and `.section-band` in `src/app/globals.css`; `src/components/Section.tsx`, `src/components/Solutions.tsx`, `src/components/About.tsx`; band checks in `tests/e2e/theme.spec.ts` — commit `feat(sections): highlight juntos and about`
- [ ] T004 Decision 045, README, PR template theme line, open question about the final theme reopened — commit `docs: record the light theme option and section highlights`
