# Feature Specification: New founder photo

**Feature Branch**: `014-new-founder-photo` | **Created**: 2026-12-24 | **Status**: Draft
**Input**: The owner sent a new profile photo (`~/Downloads/IMG_4675.JPG`, square, petroleum green background) to replace the current one in the About section.

## User Scenarios & Testing

### User Story 1 - The About section shows the new photo (Priority: P1)

A visitor sees the new founder photo in the About section, in both locales, cropped to the existing frame with the face centred and nothing cut off.

**Acceptance Scenarios**:

1. **Given** `/pt/` or `/en/`, **When** the About section renders, **Then** the new photo fills the 380:440 frame and the existing alt text still applies.
2. **Given** the published file, **When** it is inspected, **Then** it carries no EXIF/XMP/location metadata and stays under the existing size limit.

## Requirements

- **FR-001**: Process the photo with the existing `npm run photo:founder` script (feature 003), which crops to 380:440 without enlarging, encodes WebP, strips metadata and enforces the size cap; the output replaces `public/founder/wesley.webp`.
- **FR-002**: `src/content/site.ts` stays unchanged: `founder.photo` is only a path, and the About frame is a fixed `aspect-[380/440]` box with `<Image fill>`, so layout cannot shift.
- **FR-003**: The existing founder-photo unit test and About e2e tests keep passing; no other change.

## Success Criteria

- **SC-001**: The face is fully inside the frame on mobile and desktop (visual check, screenshots).
- **SC-002**: File ≤ 100 KB, no metadata; Lighthouse ≥ 95.

## Assumptions

- The square source is centre-cropped horizontally; the head sits in the middle third, so nothing is cut.
