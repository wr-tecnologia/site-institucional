# Tasks: Scroll reveal animations with Motion

Each task updates the tests its change affects, so `npm test` passes at every commit.

- [ ] T001 Add `motion` (latest) to `package.json`; `src/components/motion/MotionProvider.tsx`, `src/components/motion/Reveal.tsx`; no-JS and print overrides in `src/app/globals.css`; Playwright default reduced motion in `playwright.config.ts` and the opt-in in `tests/e2e/hero.spec.ts`; decision 047 (why Motion) in `docs/decisions.md` — commit `feat(motion): reveal component with the motion library`
- [ ] T002 [US1] Apply `Reveal` in `src/components/Section.tsx`, `Services.tsx`, `Solutions.tsx`, `About.tsx`, `Clients.tsx`, `FinalCta.tsx` and the provider in `src/app/[locale]/page.tsx`; `tests/e2e/reveal.spec.ts` — commit `feat(sections): reveal sections on scroll`
- [ ] T003 Complete decision 047 (bundle size measured, where it applies), README — commit `docs: record the scroll animations`
