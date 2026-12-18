# Feature Specification: Client logo marquee

**Feature Branch**: `006-client-logo-marquee`
**Created**: 2026-12-18
**Status**: Draft
**Input**: Owner: "see the companies' logos on the internet and add them, ideally a carousel scrolling with these companies. Grupo Invisto has FineWolf, a US company — we could value that. Logos should be treated to our own standard, like other sites that show who uses them: every logo in the same neutral colour."

## Clarifications

### Session 2026-12-18

- Q: Where does the logo strip go? → A: At the top of the Clients section (#clients), above the group cards. The cards keep the detail (which brand belongs to which group); the strip is the visual proof.
- Q: Which logos are used? → A: Only logos taken from the company's own official site or from the owner's own client repositories, so a wrong company's logo is never shown. Confirmed: Kontik, Zupper, Gráfica Elyon, mr.print, Ampliz, Ticto. FineWolf, CargoBR and Invisto have no confirmed official source yet: they appear as their name set in the display font, in the same neutral colour, until the owner supplies the logo (logged in docs/open-questions.md).
- Q: How is "valuing FineWolf (USA)" shown? → A: A small "EUA"/"USA" tag next to FineWolf in the strip and in the Grupo Invisto card, and a one-line subtitle under the Clients title saying the clients are in Brazil and the United States.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - See who trusts WR at a glance (Priority: P1)

A prospective client scrolls to Clients and sees a calm, continuously moving strip of the client companies' logos, all in one neutral colour that matches the site theme, followed by the existing group cards.

**Why this priority**: Recognisable logos are the strongest social proof on the page; this is the owner's request.

**Independent Test**: Open /pt/#clients and /en/#clients in light and dark themes; the strip shows every client company once in the accessibility tree, the logos share one colour, and the strip moves.

**Acceptance Scenarios**:

1. **Given** the Clients section, **When** it is shown, **Then** a strip lists, in this order, Kontik, Zupper, Gráfica Elyon, mr.print, Ampliz, Ticto, CargoBR, Invisto and FineWolf, each exposed exactly once to assistive technology with its company name.
2. **Given** light or dark theme, **When** the strip is shown, **Then** every logo and every text fallback is drawn in the same neutral colour of that theme (no original brand colours).
3. **Given** the visitor has not asked for reduced motion, **When** the strip is shown, **Then** it scrolls horizontally in a seamless loop, one full cycle taking 30–60 s.
4. **Given** a logo file fails to load, **When** the strip is shown, **Then** the company's name (alt text) is still available and the layout does not break.

---

### User Story 2 - Control the motion (Priority: P1)

A visitor who finds motion distracting can stop it, and visitors who asked their system for reduced motion never see it move.

**Why this priority**: WCAG 2.2 SC 2.2.2 (Pause, Stop, Hide) is required by the constitution for any auto-moving content that lasts more than 5 s.

**Acceptance Scenarios**:

1. **Given** the strip is moving, **When** the visitor activates the "Pausar animação"/"Pause animation" button (placed before the logos, inside the strip, at least 44×44 px), **Then** the strip stops and the button reports `aria-pressed="true"` (fixed label; its icon changes from pause to play); activating it again resumes.
2. **Given** the strip is moving on a device with a pointer that can hover, **When** the pointer is over the logos, **Then** it pauses while the hover lasts. Keyboard and touch users use the pause button; focus alone does not pause, so "resume" always takes effect immediately (PR review finding).
3. **Given** `prefers-reduced-motion: reduce`, **When** the strip is shown, **Then** it does not move, all logos are visible wrapped over one or more centred rows, and the pause button is not shown.
4. **Given** JavaScript is off, **When** the strip is shown, **Then** it does not move (static wrapped rows, as in reduced motion) and the pause button is not shown — motion only exists where it can be stopped.

---

### User Story 3 - FineWolf is a US company (Priority: P2)

**Acceptance Scenarios**:

1. **Given** the strip and the Grupo Invisto card, **When** shown, **Then** FineWolf carries a visible "EUA" (PT) / "USA" (EN) tag; the visible tag is hidden from assistive technology and replaced by the text "(Estados Unidos)"/"(United States)", so it is read once.
2. **Given** the Clients section, **When** shown, **Then** a subtitle under the title reads "Clientes no Brasil e nos Estados Unidos." / "Clients in Brazil and the United States."

### Edge Cases

- 320 px wide screens: the strip never causes horizontal page scroll; logos are clipped only by the strip's own faded edges.
- Logos differ in shape (square marks, long lockups, heavy wordmarks): each has its own display height so they look the same visual size (optical balance), between 20 and 36 px tall.
- The duplicated copy needed for a seamless loop is hidden from assistive technology and not focusable.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The Clients section MUST show the logo strip above the group cards, with the subtitle from US3.
- **FR-002**: The strip MUST list the 9 companies of US1-1 in that order, each exposed once with its name.
- **FR-003**: Logos and text fallbacks MUST be painted with one colour per theme: the theme's muted text colour (already WCAG AA as text on the section background), in light, dark and the no-JS dark fallback. The files' own colours are never shown.
- **FR-004**: Logo files MUST be local (served by the site), optimised (each ≤ 12 KB), come only from official sources listed in docs/decisions.md, and SVGs MUST contain no scripts, event handlers, `foreignObject` or external references.
- **FR-005**: Motion MUST follow US2 (pause button, hover/focus pause, reduced motion static, no-JS without button).
- **FR-006**: FineWolf MUST carry the US tag of US3 in the strip and in its card.
- **FR-007**: All new copy MUST exist in PT and EN.
- **FR-008**: The group cards keep their current content.

### Key Entities

- **Client logo**: company name, logo file (or none → text), display height, optional country tag.

## Success Criteria *(mandatory)*

- **SC-001**: axe reports no WCAG 2.2 AA violations on /pt/ and /en/ in both themes.
- **SC-001b**: axe also reports no violations on #clients with motion allowed. The no-JS static layout is the same as the reduced-motion one audited by SC-001 in both themes (axe cannot run without JavaScript); its colours are asserted directly.
- **SC-002**: Lighthouse mobile stays ≥ 95 in every category (its CLS audit covers the strip).
- **SC-003**: No horizontal page scroll at 320, 768, 1024 and 1280 px, with motion allowed and with reduced motion.
- **SC-004**: Automated tests cover US1–US3 (names exposed once, single painted colour per theme incl. no-JS dark, pause/resume without leaving the button, hover pause, reduced motion and no-JS static, US tag, subtitle), plus a unit test enforcing FR-004 (size and SVG safety).

## Assumptions

- Showing client logos is authorised by the owner (owner's decision, 2026-12-18).
- Logos are trademarks of their owners, shown with the owner's (WR's) say-so as a client list; any client may ask for removal (decision 036). mr.print and Ampliz files come from Grupo Elyon's own product repositories.
- The owner will send official logos for FineWolf, CargoBR and Invisto later; swapping is adding the file and setting its path in `src/content/site.ts`.
