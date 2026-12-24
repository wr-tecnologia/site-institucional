# Feature Specification: Brighter founder photo

**Feature Branch**: `020-brighter-founder-photo`
**Created**: 2026-12-24
**Status**: Implemented
**Input**: Owner: "my edited photo is in my downloads, use it instead of the current one, brighter on the face". Source: `~/Downloads/Foto de perfil - LinkedIn - luz corrigida.jpg` (1060×1060, same pose and background as the current photo, with corrected light on the face).

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Visitors see the founder's face clearly (Priority: P1)

The About section shows the new, brighter photo in the same frame, in both themes and locales.

**Acceptance Scenarios**:

1. **Given** /pt/#about or /en/#about, **Then** the photo is the corrected-light version, cropped to the frame ratio (380:440) with the face fully visible.
2. **Given** the photo file, **Then** it is a WebP of at most 100 KB with no metadata (existing unit tests).

### Edge Cases

- The source is square; the centre crop removes only the sides (background and shoulders), since the face is centred.
- The site is not live yet (the deploy job is still skipped: no AWS variables), so the file keeps its name (no cache busting needed, decision 044).

## Requirements _(mandatory)_

- **FR-001**: Regenerate `public/founder/wesley.webp` with `npm run photo:founder -- <source>`; `src/content/site.ts` unchanged.
- **FR-002**: The existing photo unit tests and e2e About tests pass.

## Success Criteria _(mandatory)_

- **SC-001**: 760×880, at most 100 KB, no metadata; the mean luminance of the face region is higher than in the previous file (measured at implementation), and a before/after is shown to the owner.
