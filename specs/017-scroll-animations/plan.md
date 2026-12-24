# Implementation Plan: Scroll reveal animations with Motion

**Branch**: `017-scroll-animations` | **Spec**: [spec.md](./spec.md)

## Technical Context

- `motion@latest` (15.x), React 19, Next 16 static export. `motion/react` client APIs: `LazyMotion`, `domAnimation`, `m`, `MotionConfig`, `useReducedMotion`.

## Design

- `src/components/motion/MotionProvider.tsx` ('use client'): `<LazyMotion features={domAnimation} strict>{children}</LazyMotion>`, used once in `src/app/[locale]/page.tsx` around the page sections (not the 404 or root page).
- `src/components/motion/Reveal.tsx` ('use client'):
  - `Reveal({ as = 'div', index = 0, scale = false, blur = false, className, children })` renders `m[as]` with `data-reveal`, `initial={{ opacity: 0, y: 24, scale: scale ? 0.96 : 1, filter: blur ? 'blur(6px)' : 'none' }}`, `whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'none' }}`, `viewport={{ once: true, amount: 0.2 }}`, `transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: index * 0.08 }}`. Same props on server and client.
  - Blur only on small items (headings, cards, highlights, chips); ending on `filter: 'none'` leaves no stacking context behind.
  - Supports `as` = `div | li | article | figure | p` so list semantics stay (a `Reveal as="li"` replaces the existing `<li>`).
- Where it is applied:
  - `Section.tsx`: heading block (eyebrow + title) wrapped in `Reveal blur` unless `revealHeading={false}` (Services passes it, since its heading can be in the first viewport); children untouched.
  - `Services.tsx`: each `<li>` → `Reveal as="li" index={i}`.
  - `Solutions.tsx`: the article `Reveal as="article"`; the phone `Reveal scale`; each highlight `Reveal as="li" index={i}`.
  - `About.tsx`: photo `Reveal scale`, text column `Reveal index={1}`.
  - `Clients.tsx`: country chips `Reveal as="li" index={i} blur`; the logo strip is not wrapped (its pause button must never sit under an opacity-0 ancestor).
  - `FinalCta.tsx`: the panel `Reveal`.
  - Hero and header unchanged.
- `globals.css`: no-JS, print and reduced-motion overrides for `[data-reveal]` (`html.no-js [data-reveal]`, `@media print`, `@media (prefers-reduced-motion: reduce)`), all `!important`.
- Playwright: global `reducedMotion: 'reduce'` default in `playwright.config.ts` so existing colour, position and axe checks see final states; tests that need motion opt in with `emulateMedia({ reducedMotion: 'no-preference' })` before `goto`: `hero.spec.ts` "animates once" needs it; the marquee tests already opt in.
- Bundle check: compare the page JS size before/after from the build output; record the number.

## Constitution Check

- II static export: client components only; no server runtime. ✔
- II "page complete without JavaScript": FR-003 override. ✔
- III accessibility: reduced motion respected; axe unaffected; Lighthouse in CI. ✔
- Dependencies: one new runtime dependency with a recorded reason (decision 047). ✔

## Testing

- `tests/e2e/reveal.spec.ts`: with motion, `#final-cta`-area reveal element has opacity < 1 before scrolling and opacity 1 / transform none after `scrollIntoViewIfNeeded` + wait; reduced motion → all `[data-reveal]` opacity 1 at load; no-JS → all `[data-reveal]` opacity 1; no `[data-reveal]` inside the hero; services items keep `listitem` role.
