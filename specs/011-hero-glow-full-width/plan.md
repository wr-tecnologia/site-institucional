# Implementation Plan: Hero glow that is never cut on wide screens

**Branch**: `011-hero-glow-full-width` | **Spec**: [spec.md](./spec.md)

## Constitution Check

CSS only, no new dependency, no layout shift (background on a wrapper). ✓

## Design

- `src/components/Hero.tsx`: the section gets `hero-glow` only; its old layout classes move to an inner `<div>` (review: a wrapper div would break `main > section`).
- `src/app/globals.css`: `.hero-glow { background-image: radial-gradient(min(max(820px, 50vw), 1600px) min(max(460px, 28vw), 900px) at min(92%, calc(50% + 504px)) -12%, rgb(124 92 252 / 0.14), transparent 62%); }`. 50 % + 504 px equals 92 % of the 1200 px column, so the anchor is unchanged up to 1200 px.
- Test in `tests/e2e/hero.spec.ts` (desktop project, light and dark): at 2560×1200 the section spans the client width, and screenshot pixels either side of the old column edge match (≤ 3 per channel) while being tinted versus the far left.
- Visual check: screenshots at 1280, 1920, 2560 in dark and light.
- Docs: decision 041.
