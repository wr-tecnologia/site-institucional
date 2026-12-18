# Feature Specification: Hero glow that is never cut on wide screens

**Feature Branch**: `011-hero-glow-full-width`
**Created**: 2026-12-18
**Status**: Draft
**Input**: Owner (screenshot on a ~2300 px wide monitor): "the light in the top-right corner of the hero is cut because my monitor is big; can't it expand with the screen?"

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The glow fades out smoothly on any screen (Priority: P1)

**Acceptance Scenarios**:

1. **Given** a viewport wider than the 1200 px content column (e.g. 1920 or 2560 px), **When** the hero shows, **Then** the violet glow fades to nothing with no straight vertical edge at the column border.
2. **Given** any width, **Then** the glow stays anchored to the top-right of the content (over the hero visual), and grows with the viewport on wide screens instead of staying a fixed 820×460 px.
3. **Given** widths up to 1200 px, **Then** the glow looks as today (same colour, same anchor at 92 % across, −12 % down).
4. **Given** 320 px, **Then** no horizontal scroll.

## Requirements *(mandatory)*

- **FR-001**: The glow is painted by a full-width layer behind the hero, not by the 1200 px section.
- **FR-002**: Size: `max(820px, 50vw)` × `max(460px, 28vw)`; anchor x: `min(92%, 50% + 540px)`; colour and fade stop unchanged (violet at 14 % opacity, transparent at 62 %). Same in both themes (unchanged).
- **FR-003**: No layout change: the section keeps its width, padding and grid.

## Success Criteria *(mandatory)*

- **SC-001**: At 2560 px the glow layer spans the full viewport width, the section paints no background, and a test checks both.
- **SC-002**: Existing hero tests, axe and Lighthouse unchanged.
