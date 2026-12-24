# Feature Specification: Scroll reveal animations with Motion

**Feature Branch**: `017-scroll-animations`
**Created**: 2026-12-24
**Status**: Draft
**Input**: Owner: "let's put animations on the site as you scroll, modern animations"; "use an animation/motion library common in Next/React".

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Content reveals as the visitor scrolls (Priority: P1)

As the visitor scrolls, each block below the hero enters once with a short, soft motion: it rises a few pixels, fades and sharpens in. Groups reveal one item after another.

**Acceptance Scenarios**:

1. **Given** JavaScript and no reduced-motion request, **When** a section heading block, service card, the Juntos card, phone and highlights, the founder photo and text, the country chips or the final call to action (the client logo strip keeps its own marquee motion and is not wrapped; the Services heading, which can sit in the first viewport, is not wrapped either) enters the viewport (about 20% visible), **Then** it animates once from 24 px lower and transparent (small items such as cards, chips and headings also start slightly blurred; large blocks never blur) to its final state in about 0.6 s with an ease-out curve.
2. **Given** a grid (services, Juntos highlights, country chips), **Then** items start one after another, about 0.08 s apart.
3. **Given** the Juntos phone and the founder photo, **Then** they also scale from 0.96 to 1.
4. **Given** reduced motion, **Then** nothing animates: every element renders in its final state.
5. **Given** JavaScript is off, **Then** every element is visible in its final state.

### Edge Cases

- Opening the page at an anchor (#clients) or jumping via the menu: blocks in view animate in right away and blocks skipped over are revealed when scrolled back to.
- The hero keeps its own CSS one-shot animation (feature 004) and the header never animates.
- Before hydration, elements below the fold are not visible yet; elements in the first viewport are never wrapped, so the LCP and first paint are unaffected.
- Printing shows everything.

## Requirements _(mandatory)_

- **FR-001**: Use the `motion` library (latest stable, `motion/react`), loaded lean with `LazyMotion` + `domAnimation` and the `m` components; no other animation dependency. The dependency reason is recorded in `docs/decisions.md` (constitution: new dependencies need a recorded reason).
- **FR-002**: One client component `Reveal` (stagger through an `index` prop) wraps server-rendered content, so sections stay server components; only `opacity`, `transform` (y, scale) and `filter` animate (no layout shift).
- **FR-003**: No-JS safety: the server HTML of a reveal element carries its hidden initial style, so a CSS rule `html.no-js [data-reveal] { opacity: 1 !important; transform: none !important; filter: none !important }` shows it when JavaScript is off (the pre-paint script removes `no-js` when JavaScript runs). Print gets the same override.
- **FR-004**: Reduced motion is handled in CSS, like no-JS and print: `@media (prefers-reduced-motion: reduce) { [data-reveal] { opacity: 1 !important; transform: none !important; filter: none !important } }`. `Reveal` renders the same `initial` on server and client (no `useReducedMotion` branch, no hydration mismatch); an author `!important` rule beats both the inline style and Motion's animations.
- **FR-005**: Tests: reduced motion → reveal elements have opacity 1 and no transform at load; with motion, a below-fold element is hidden before scrolling and fully visible (opacity 1, no transform) after scrolling to it; no-JS → reveal elements visible; axe and Lighthouse (≥ 95, CLS < 0.1) still pass; no reveal element sits in the first viewport on the desktop or mobile project; reveal tests check computed opacity and transform, not `toBeVisible` (which counts opacity 0 as visible).

## Success Criteria _(mandatory)_

- **SC-001**: Every block listed in US1 reveals on scroll, settling within 1 s.
- **SC-002**: With reduced motion, zero elements animate.
- **SC-003**: With JavaScript off, zero elements stay hidden.
- **SC-004**: Lighthouse ≥ 95 in all four categories and CLS < 0.1; the added JavaScript is measured and recorded (estimated under 25 KB gzipped; measured about 32 KB, accepted because Lighthouse stays at 95+).

## Owner feedback (2026-12-24)

"Too simple and too fast." Revised motion: about 0.9 s with a softer ease-out, 48 px rise, 0.12 s stagger, 25% visible to start; the founder photo and the Juntos phone slide in from the left and their text/highlights from the right (64 px); service cards also grow from 92%; the photo and the phone get a gentle scroll-linked parallax (±30–40 px) through a `Parallax` component that reduced motion and print cancel via the same `[data-reveal]` rule; `#main` clips horizontal overflow so side entries never widen the page.

