# Implementation Plan: Hero glow that is never cut on wide screens

**Branch**: `011-hero-glow-full-width` | **Spec**: [spec.md](./spec.md)

## Constitution Check

CSS only, no new dependency, no layout shift (background on a wrapper). ✓

## Design

- `src/components/Hero.tsx`: wrap the `<section>` in `<div className="hero-glow">` (full width, block); remove the `bg-[radial-gradient(...)]` class from the section. The section keeps `aria-labelledby`, so tests and landmarks don't change.
- `src/app/globals.css`: `.hero-glow { background-image: radial-gradient(max(820px, 50vw) max(460px, 28vw) at min(92%, calc(50% + 540px)) -12%, rgb(124 92 252 / 0.14), transparent 62%); }`. 50 % + 540 px is the content column's right area (column half-width 600 px minus padding).
- Test in `tests/e2e/hero.spec.ts` (desktop project): at 2560×1200, the `.hero-glow` wrapper width equals `window.innerWidth` and its computed `background-image` contains `radial-gradient`; the hero section's `background-image` is `none`. Plus no horizontal scroll at 320 (existing helper).
- Visual check: screenshots at 1280, 1920, 2560 in dark and light.
- Docs: decision 041.
