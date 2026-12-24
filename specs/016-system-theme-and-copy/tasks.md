# Tasks: Theme from the device, founder copy and WR logo in the clients title

Each task updates the tests its change affects, so `npm test` passes at every commit.

- [ ] T001 Constitution 4.0.0 (Principle IV: initial theme follows the device, dark fallback, button choice persists) in `.specify/memory/constitution.md` — commit `docs(constitution): initial theme follows the visitor's device`
- [ ] T002 [US1] `src/lib/inline-scripts.ts` themeScript with device preference and live change; `src/components/ThemeToggle.tsx` explicit dark; `playwright.config.ts` dark default; `tests/e2e/theme.spec.ts`, `tests/e2e/a11y.spec.ts` — commit `feat(theme): start in the visitor's device theme`
- [ ] T003 [US2] Role and UFPB copy in `src/i18n/dictionaries/pt.ts` and `src/i18n/dictionaries/en.ts`; WR monogram in `src/components/Clients.tsx`; `tests/e2e/home.spec.ts`, `tests/e2e/clients.spec.ts` — commit `feat(copy): software engineer, full UFPB name and WR logo in the clients title`
- [ ] T003b [US3] Country chips with flags in `src/components/Clients.tsx`, `public/flags/br.svg`, `public/flags/us.svg`, dictionaries and types; tests in `tests/e2e/clients.spec.ts` — commit `feat(clients): highlight brazil and the united states with flags`
- [ ] T004 Decision 046, README theme paragraph, open questions — commit `docs: record the device theme and copy changes`
