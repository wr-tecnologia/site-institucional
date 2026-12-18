---
description: "Task list for the animated hero and the Our solutions section"
---

# Tasks: Animated hero and "Our solutions" section featuring Juntos

**Input**: `specs/004-hero-and-solutions/` (spec.md, research.md, plan.md — including its
"Amendments after the design review", which take precedence)

**Tests**: required by the constitution; each task adds its tests. One task = one commit
(Conventional Commits, English, no AI attribution); every commit keeps lint, typecheck, build,
test:unit and test:e2e green.

## Phase 1: Foundation

- [X] T001 Add tokens (`--color-juntos`, `--color-juntos-tile`, `--color-juntos-soft`,
  `--ease-out-soft`) to `src/app/globals.css` (light, both dark blocks, `@theme inline`), and the
  types for the new copy in `src/i18n/types.ts` with PT/EN text in both dictionaries (plan
  "Content"), plus `juntosUrl` in `src/content/site.ts`. No visible change yet.
  Commit: `feat(content): add copy and tokens for the hero visual and juntos`

## Phase 2: User Story 1 - Animated hero (P1)

- [ ] T002 [US1] `WrMark` accepts `pathLength` and a `gradientId` stroke; add
  `src/components/HeroVisual.tsx` and the animation block in `globals.css` (plan "Animations",
  "Hero"); update `Hero.tsx` to the two-column layout and the accent underline. Tests in
  `tests/e2e/hero.spec.ts` (plan "Tests"). Make the axe runs in `tests/e2e/a11y.spec.ts` use
  `reducedMotion: 'reduce'` so they measure final colors.
  Commit: `feat(hero): add a one-shot animated brand visual`

## Phase 3: User Story 2 - Our solutions: Juntos (P1)

- [ ] T003 [US2] Add `JuntosIcon.tsx`, `JuntosPhone.tsx`, `Solutions.tsx`; render `Solutions` between
  Services and About in `src/app/[locale]/page.tsx`; add the nav item in `Header.tsx`. Tests: new
  `tests/e2e/solutions.spec.ts`; update section order and nav expectations in `home.spec.ts`; add
  `solutions` to the 003 language-switch section loop in `i18n.spec.ts`.
  Also the header breakpoint change and the 768 px layout test if needed (plan amendment 5).
  Commit: `feat(solutions): present juntos as our own product`

## Phase 4: Polish

- [ ] T004 Docs: note in `specs/001-landing-page/spec.md` FR-003a pointing to 004; decisions 033 (one-shot CSS hero, reduced-motion strategy) and 034 (solutions
  section and Juntos identity as accent) in `docs/decisions.md`; Juntos copy and the AI-available
  claim to `docs/open-questions.md` for review; README section list.
  Commit: `docs: record hero and solutions decisions`
- [ ] T005 Validate: `npm test`; local Lighthouse on `/pt/` (mobile) ≥ 95 and CLS ≤ 0.02; measure
  added CSS (SC-004); view both themes, desktop and mobile; mark tasks done.
  Commit: `chore: validate and close 004 tasks`

## Dependencies

T001 → T002, T003 (independent of each other) → T004 → T005.
