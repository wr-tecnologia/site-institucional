# Feature Specification: Clients section is the logo strip only

**Feature Branch**: `007-clients-strip-only`
**Created**: 2026-12-18
**Status**: Draft
**Input**: Owner, after feature 006: "remove the pause button. The carousel turned out great: remove what comes after it, keep only it and make it bigger. In 'Empresas que confiam na WR', 'WR' could stay on the same line."

## Clarifications

### Session 2026-12-18

- Q: The pause button exists for WCAG 2.2.2 (constitution). How is it removed? → A (owner): invisible until reached with Tab — it is visually hidden and appears only while it has keyboard focus, like the skip link. Pointer hover over the logos still pauses. Keyboard and screen-reader users keep a way to stop the motion.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A bigger strip is the whole Clients section (Priority: P1)

**Acceptance Scenarios**:

1. **Given** the Clients section, **When** shown, **Then** it contains only the eyebrow, the title, the subtitle and the logo strip; the five group cards are gone.
2. **Given** the strip, **When** shown, **Then** logos are about 1.5× the 006 size: display heights between 30 and 54 px at ≥ 768 px wide, and 0.75× those (22–41 px) below 768 px, keeping the same optical balance between logos.
3. **Given** any width from 320 px, **When** shown, **Then** there is no horizontal page scroll and the loop has no gap.

### User Story 2 - The pause control is invisible until reached by keyboard (Priority: P1)

**Acceptance Scenarios**:

1. **Given** motion is on, **When** nothing has keyboard focus on the control, **Then** no pause button is visible (it takes no layout space).
2. **Given** a keyboard user presses Tab into the strip, **When** the control receives focus, **Then** it becomes visible (≥ 44×44 px, with the focus ring) over the left edge of the strip; Enter/Space pauses and resumes (`aria-pressed`); it hides again when focus leaves, except while the strip is paused — then it stays visible so anyone can resume.
4. **Given** the control is focused, **Then** it is the topmost element at its centre (not covered by logos or the sticky header).
3. **Given** reduced motion or no JavaScript, **Then** the control is not rendered as focusable content (hidden, as in 006).

### User Story 3 - The title keeps "WR" with its line (Priority: P2)

**Acceptance Scenarios**:

1. **Given** ≥ 768 px wide, **When** the Clients title is shown, **Then** "Empresas que confiam na WR" / "Companies that trust WR" fits on one line.
2. **Given** narrower screens where it must wrap, **Then** "WR" never sits alone on a line ("na WR" / "trust WR" stay together).

## Requirements *(mandatory)*

- **FR-001**: Remove the group cards, their data (`clientGroups`, `Brand`, `LogoTile`) and their copy (`brandsLabel`, `ticto`), and the now-unused tile colour tokens.
- **FR-002**: Logo display heights scale per US1-2; spacing between logos scales accordingly.
- **FR-003**: The pause button follows US2 (visually hidden until `:focus`), keeping all 006 behaviour otherwise.
- **FR-004**: The Clients title follows US3 in PT and EN.
- **FR-005**: FineWolf keeps its US tag in the strip (the card that also had it is removed).

## Success Criteria *(mandatory)*

- **SC-001**: axe: no WCAG 2.2 AA violations (both themes, motion allowed and reduced).
- **SC-002**: Lighthouse mobile ≥ 95 in every category.
- **SC-003**: Tests cover: no cards, bigger heights at both breakpoints, button hidden until focus and visible/working on focus, title on one line at 768/1024/1280 and "WR" not alone at 320/390, no horizontal scroll, seamless loop (copy width ≥ viewport width).

### Edge Cases

- Tall desktop (1920×1200): with the cards gone, the page bottom is reached before #clients can scroll to the top. The language switch then follows its existing rule ("at the bottom of the page the last section wins" → #contact). The i18n test expects the rule's answer when the page is at the bottom (review finding); feature 008's taller footer is expected to restore the old behaviour.

## Assumptions

- The group/brand relationship (which brand belongs to which group) no longer appears on the site; the owner chose this.
