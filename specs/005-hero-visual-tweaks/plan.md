# Implementation Plan: Hero visual tweaks

**Branch**: `005-hero-visual-tweaks` | **Spec**: [spec.md](./spec.md)

## Summary

Small follow-up to 004: swap the phone "balance" card for an abstract code-editor card, rename the AI chip to
a neutral "live in production" chip, and raise the headline underline so it clears the next line's accents.

## Technical Context

Same stack as 004 (Next.js 16 static export, Tailwind 4, server components, zero JS). No new dependencies,
tokens or keyframes. Constitution check: no new principle touched; content stays bilingual; decorative content
stays `aria-hidden`.

## Changes

- `src/i18n/types.ts`, `dictionaries/pt.ts`, `dictionaries/en.ts`: `hero.visual` becomes
  `{ dashboardTitle, codeFile, codeStatus, liveChip }`.
- `src/components/HeroVisual.tsx`: the second card renders `codeFile` (mono 11px), five rows of rounded bars
  (`CODE_LINES`, tokens keyword `bg-primary opacity-70`, name `bg-brand opacity-60`, plain `bg-line`, indent
  10px per level),
  then a top-bordered status row with an inline check SVG (`text-success`) and `codeStatus`. Card radius
  becomes `rounded-2xl` (it is no longer a phone). The status line is `whitespace-nowrap`, 10px below `lg`.
  The chip renders `liveChip` (10px below `lg`). Below `lg` the mark is capped at 160px and starts at 4%, the
  code card sits at 38% with 44% width, so nothing overlaps from 320 to 390 px; at `lg` the chip moves to
  `right-[2%] bottom-[1%]` so the EN chip clears the Dashboard card.
- `src/components/Hero.tsx`: underline `bottom-[0.17em] h-[0.06em]` (was `-bottom-0.5 h-[5px]`).
- `tests/e2e/hero.spec.ts`: SC-001 text check in both locales; underline gap in `em` (FR-003) at 390 and
  1280; no overlap and no clipping at 320 and 390 in both locales; EN chip vs Dashboard at 1024 and 1280;
  fixed height also at 320.
- Docs: `docs/decisions.md` new decision 035 and a pointer in 033; `docs/open-questions.md` (deploy blocker
  and Juntos copy no longer mention the hero chip or R$ 12.480); `specs/004-hero-and-solutions/plan.md` and
  `research.md` notes that 005 replaced the phone card and chip.

## Risks

- The code card height differs from the phone card: re-run the 320–1280 overlap measurement and the fixed
  height test.
