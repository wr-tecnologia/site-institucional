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

- **FR-001**: The hero `<section>` itself spans the full width and paints the glow; its content moves into an inner `<div>` that keeps the 1200 px column, padding and grid (no extra wrapper, so `main > section` and the landmarks are unchanged).
- **FR-002**: Size: `min(max(820px, 50vw), 1600px)` × `min(max(460px, 28vw), 900px)` (capped for 4K); anchor x: `min(92%, 50% + 504px)` (504 = 92 % of 1200 − 600, so up to 1200 px it is pixel-identical to before); colour and fade stop unchanged (violet at 14 % opacity, transparent at 62 %). Same in both themes (unchanged).
- **FR-003**: No layout change: the section keeps its width, padding and grid.

## Success Criteria *(mandatory)*

- **SC-001**: At 2560 px, in both themes, the hero section spans `documentElement.clientWidth` and the screen colour just left and right of the old column edge (x = W/2 + 600) differs by at most 3 per channel, while it is tinted compared with the far left. The test fails on the old markup.
- Note: at 2560 px the fade still shows faintly at the screen's right edge; that is the screen edge, not a cut.
- **SC-002**: Existing hero tests, axe and Lighthouse unchanged.
