# Feature Specification: Real logos for Grupo Kontik, FineWolf and Grupo Invisto; faster strip

**Feature Branch**: `009-client-logos-and-speed`
**Created**: 2026-12-18
**Status**: Draft
**Input**: Owner: "FineWolf's and Invisto's logos are in my local backoffice project; the carousel could also go a bit faster." Then: "Kontik's logo is something like this" (an image of the Grupo Kontik lockup: "GRUPO kontik®" with the K mark).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The strip shows the right logos (Priority: P1)

**Acceptance Scenarios**:

1. **Given** the strip, **Then** it lists, in order: Grupo Kontik, Zupper, Gráfica Elyon, mr.print, Ampliz, Ticto, CargoBR, Grupo Invisto, FineWolf — each exposed once with that name.
2. **Given** Grupo Kontik, Grupo Invisto and FineWolf, **Then** each is a logo painted in the strip's single neutral colour (feature 006), not a text fallback. Only CargoBR remains as text.
3. **Given** FineWolf, **Then** its logo is the shield and "FINE WOLF" wordmark without the small tagline (unreadable at strip size), and it keeps the "EUA"/"USA" tag.
4. **Given** the old `kontik.svg` (the Kontik wordmark taken from kontik.com.br), **Then** it is no longer shipped (file removed).

### User Story 2 - The strip moves a bit faster (Priority: P2)

1. **Given** motion is allowed, **Then** one full loop takes 50 s (was 65 s); everything else about motion (hover pause, hidden pause button, reduced motion, no JS) is unchanged.

## Requirements *(mandatory)*

- **FR-001**: Logo files are WebP with transparency, ≤ 12 KB each (feature 006 unit test).
- **FR-002**: Display heights keep the optical balance of feature 007 (30–54 px from 768 px, 0.75× below). Exception: FineWolf's mark is stacked (shield above the name), so it is 64 px for the name to stay legible.
- **FR-004**: Logo masks have no stray semi-transparent specks (alpha below 48 cleared) and 1 px of transparent padding.
- **FR-003**: Sources recorded in docs/decisions.md: Grupo Kontik — image supplied by the owner (company banner); Grupo Invisto — `logo_grupo_invisto.png` from the owner's Grupo Invisto back-office project; FineWolf — `fine-wolf-logo.png` from the owner's Grupo Invisto landing project.

## Success Criteria *(mandatory)*

- **SC-001**: Clients tests updated for the new order/names, 8 logo files served, one colour per theme, loop gapless at 1920 px.
- **SC-002**: axe and Lighthouse unchanged (≥ 95).

## Assumptions

- The owner has the right to show these logos (same as decision 036).
