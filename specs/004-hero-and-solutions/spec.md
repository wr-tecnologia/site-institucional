# Feature Specification: Animated hero and "Our solutions" section featuring Juntos

**Feature Branch**: `004-hero-and-solutions`

**Created**: 2026-12-18

**Status**: Draft

**Input**: Owner request: take the presentation (hero) of orddum.com as inspiration for animation and
visual feel and build a similar component in our brand; present our product Juntos
(https://juntos.wrtecnologia.app, a family-finance app with AI) as our main product, the way
orddum presents Kerux. An agent analyzed orddum.com and our brand first (see research.md).

## Clarifications

### Session 2026-12-18

- Q: Is AI expense categorization announced as available or coming soon? → A: Available. (Owner
  decision; the API agent exists.) The MCP server is announced as coming soon.
- Q: How is Juntos offered today? → A: Free, on the web; iOS and Android coming soon.
- Q: May the section use Juntos's own identity (icon, green)? → A: Yes, only as an accent (icon, the
  app mock and a soft glow); the rest of the page keeps WR's violet.
- Q: App visual: real screenshots or a mock built in code? → A: A mock built in HTML/CSS with
  fictitious data, following the theme and the page's language.
- Q: Anchor name for the new section? → A: `#solutions` in both languages (language-neutral anchors,
  as in 001 FR-003a).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A first screen that feels alive and on-brand (Priority: P1)

A visitor opens the site and the first screen, besides the headline and the contact buttons, shows a
short, calm animation: the WR mark draws itself and three small cards appear that hint at what WR
builds (a web dashboard, a mobile app, AI). The animation plays once and settles; nothing keeps
moving.

**Why this priority**: the first screen is the first impression; the owner wants it to feel as
polished as the reference.

**Independent Test**: open `/pt/` and `/en/` on desktop and mobile, in both themes; the animation
plays once in about two seconds and ends in a still composition; with "reduce motion" the final
composition appears directly.

**Acceptance Scenarios**:

1. **Given** a desktop screen (≥ 1024 px wide), **When** the page loads, **Then** the hero shows the
   text and buttons on the left and the visual on the right; the visual's WR mark draws itself and
   three cards fade and rise into place, all finished within 2.5 s of load.
2. **Given** a phone, **When** the page loads, **Then** the visual sits below the buttons at a fixed,
   reduced height (no dashboard card) and does not push the text down when it appears.
3. **Given** the visitor's system asks for reduced motion, **When** the page loads, **Then** the
   final composition is shown with no movement and no delay.
4. **Given** either theme, **When** the hero is shown, **Then** cards use the theme's surfaces and
   lines and the WR gradient stays the same.
5. **Given** a screen reader, **When** it reads the hero, **Then** the visual is skipped entirely
   (decorative), and the headline, subtitle, buttons and numbers read as today.
6. The headline keeps its accent and gains a brand-colored underline under the accented words that grows
   once from left to right (static with reduced motion).

### User Story 2 - Discover Juntos, WR's own product (Priority: P1)

A visitor scrolling past Services finds "Our solutions": WR also builds its own products, and the
first one is Juntos. A card presents what it is, its main benefits, and a link to try it, next to a
stylized phone showing the app.

**Why this priority**: it proves WR ships real products, which is the strongest trust signal after
clients.

**Independent Test**: open `/pt/#solutions` and `/en/#solutions`; the section lists the four
highlights, the note, and the link opens juntos.wrtecnologia.app in a new tab.

**Acceptance Scenarios**:

1. **Given** the page, **When** it is read top to bottom, **Then** the section order is hero,
   services, **solutions**, about, clients, final call to action, footer, in both languages.
2. **Given** the navigation (desktop and mobile menu), **When** it is shown, **Then** it has a
   "Soluções" / "Solutions" link between Services and About pointing to `#solutions`.
3. **Given** the section, **When** it is shown, **Then** it has: label "NOSSAS SOLUÇÕES" / "OUR
   SOLUTIONS"; title; a support line; a card with the Juntos icon and name, a one-line headline, a
   bold lead question with its answer, four highlights (family budget; month-end forecast for the
   next 12 months; AI categorization; MCP server, marked "em breve" / "coming soon"), a button "Conhecer
   o Juntos" / "Visit Juntos" and the note "Gratuito, na web. iOS e Android em breve." / "Free, on the
   web (app in Portuguese). iOS and Android coming soon."
4. **Given** the button, **When** it is activated, **Then** https://juntos.wrtecnologia.app opens in
   a new tab, with `rel="noopener noreferrer"` and an accessible "opens in a new tab" hint.
5. **Given** the phone mock, **When** it is shown, **Then** it displays fictitious data in the page's
   language (a projected month-end balance, six forecast bars, one expense tagged by AI, three family
   avatars), uses Juntos green only for accents, follows the theme, and is hidden from screen readers
   (the card text carries the information).
6. **Given** the language switch while reading this section, **When** the visitor switches, **Then**
   the other language opens at `#solutions` (feature 003 behavior extended to the new section).

### Edge Cases

- Scripts disabled: the hero animation is pure CSS and still plays; the section and link work.
- Very narrow phones (320 px): the hero visual and the phone mock scale down without horizontal
  scrolling.
- Wide screens (≥ 1440 px): the hero stays within the 1200 px content width.
- Dark theme: Juntos green text and accents meet AA contrast (a lighter green variant in dark).
- The visitor tabs through the hero: no focusable element exists inside the decorative visual.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The hero MUST add a decorative visual (WR mark + three cards: web dashboard, phone, AI
  chip) built only with HTML/SVG/CSS, with no image files and no JavaScript.
- **FR-002**: The hero animation MUST play once, end within 2.5 s of first paint, animate only
  `opacity`, `transform` and SVG stroke offset, and never loop (WCAG 2.2.2).
- **FR-003**: With `prefers-reduced-motion: reduce`, every new animation MUST be off (no duration and
  no delay): the final state is the base style.
- **FR-004**: The hero visual MUST be `aria-hidden` and contain no focusable elements.
- **FR-005**: The hero layout MUST be two columns from 1024 px and one column below; the visual has a
  fixed height at each breakpoint so it causes no layout shift; the headline remains the largest
  contentful element.
- **FR-006**: A new section `#solutions` MUST sit between Services and About, with a matching nav
  link in the desktop nav and the mobile menu, in both languages.
- **FR-007**: The Juntos card MUST contain the content in US2 scenario 3, with all copy in both
  dictionaries; the brand name "Juntos" is not translated.
- **FR-008**: The Juntos link MUST open https://juntos.wrtecnologia.app in a new tab safely, with the
  translated new-tab hint.
- **FR-009**: The Juntos icon MUST be drawn inline as SVG (three figures on a green tile, from the
  app's icon), and Juntos green MUST be used only in the icon, the mock, a soft glow and small text
  accents, with AA contrast (4.5:1) for any green text in both themes. The button stays in WR's
  violet action style.
- **FR-012**: Every text inside the decorative visuals (hero cards, phone mock, pills) MUST meet AA
  contrast in both themes: axe checks contrast inside `aria-hidden` content too.
- **FR-013**: This feature amends 001 FR-003a: the shared anchors are now `#services`, `#solutions`,
  `#about`, `#clients`, `#contact`.
- **FR-010**: The phone mock MUST be HTML/CSS with fictitious, translated data, `aria-hidden`, and
  follow the theme.
- **FR-011**: No new runtime dependency, image, font or third-party request.

## Success Criteria *(mandatory)*

- **SC-001**: Lighthouse stays ≥ 95 in every category on `/pt/` and `/en/` (mobile), with CLS ≤ 0.02.
- **SC-002**: axe reports zero WCAG 2.2 AA violations on both pages in both themes.
- **SC-003**: Automated tests confirm: section order and nav link in both languages; the Juntos link
  target, attributes and new-tab hint in its accessible name; the hero visual is aria-hidden with no
  focusable descendants and a fixed height; with reduced motion, the hero cards' computed
  `animation-name` is `none`; the language switch keeps `#solutions` at all three viewports; no
  horizontal scroll at 320 px; the header does not wrap at 768 px. (The 2.5 s end time is by
  construction of the CSS timings, not measured.)
- **SC-004**: The added CSS for the feature is at most 8 KB before compression (first estimate was 6 KB;
  measured +6.7 KB, the whole stylesheet is 8.3 KB gzipped); added JavaScript is 0.

## Out of Scope

- Scroll-triggered reveal animations for other sections (possible later; not needed now).
- Real app screenshots, videos, carousels, a products grid.
- Any change to Juntos itself.

## Assumptions

- The Juntos app is only in Portuguese; the English note says so.
- Juntos's forecast covers the current month plus the next 12 (seen in the app's code).
