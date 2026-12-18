# Tasks: Clients section is the logo strip only

- [ ] T001 [US1] Remove the group cards, their data, copy and tile tokens (`src/components/Clients.tsx`, `src/content/site.ts`, `src/i18n/*`, `src/app/globals.css`) and update `tests/e2e/home.spec.ts`, `tests/e2e/clients.spec.ts` — commit `refactor(clients): keep only the logo strip in the clients section`
- [ ] T002 [US1] Scale the strip (display heights, responsive size via CSS variable, spacing) in `src/content/site.ts`, `src/components/LogoMarquee.tsx`, `src/app/globals.css`, `src/components/Clients.tsx` — commit `feat(clients): bigger logo strip`
- [ ] T003 [US2] Make the pause button visually hidden until keyboard focus in `src/app/globals.css` and `src/components/LogoMarquee.tsx` — commit `feat(clients): pause control appears only on keyboard focus`
- [ ] T004 [US3] Keep "WR" on the title line: `titleClassName` in `src/components/Section.tsx`, no-break space in `src/i18n/dictionaries/pt.ts` and `en.ts` — commit `fix(clients): keep wr on the same line as the title`
- [ ] T005 Tests for SC-003 in `tests/e2e/clients.spec.ts` — commit `test(clients): cover the bigger strip, hidden pause control and title`
- [ ] T006 Decision 037 in `docs/decisions.md`, update `docs/open-questions.md` and README — commit `docs: record the strip-only clients section`
