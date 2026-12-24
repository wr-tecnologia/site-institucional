# Feature Specification: Theme from the device, founder copy and WR logo in the clients title

**Feature Branch**: `016-system-theme-and-copy`
**Created**: 2026-12-24
**Status**: Draft
**Input**: Owner: "keep both themes but start with the visitor's mode (dark device → dark, light device → light), keep the button"; "instead of software developer, put engineer"; "write UFPB's full name and the acronym"; "in 'Empresas que confiam na WR', use the logo instead of the written WR".

## User Scenarios & Testing _(mandatory)_

### User Story 1 - The site starts in the visitor's mode (Priority: P1)

A visitor whose device or browser is set to light sees the light theme on the first visit; one set to dark (or with no preference) sees dark. The theme button still switches, and a choice made with it is remembered and wins over the device setting from then on.

**Independent Test**: Emulate a light and a dark device with empty storage and check the first paint; click the button and reload; change the device setting with and without a saved choice.

**Acceptance Scenarios**:

1. **Given** a light device and no saved choice, **When** any page opens (/pt/, /en/, 404), **Then** it paints light from the first frame, with the light `theme-color` and `color-scheme`.
2. **Given** a dark device or no preference and no saved choice, **Then** it paints dark.
3. **Given** a saved choice (light or dark), **When** the device says the opposite, **Then** the saved choice wins.
4. **Given** no saved choice and an open page, **When** the device switches between light and dark, **Then** the page follows; **Given** a saved choice, it does not.
5. **Given** JavaScript is off, **Then** the page is dark (the dark default stays the no-JS fallback) and the button is hidden.

### User Story 2 - Founder and clients copy (Priority: P2)

1. The founder role reads "Fundador & CEO · Engenheiro de software" / "Founder & CEO · Software Engineer".
2. The bio names the university in full with the acronym: "pela Universidade Federal da Paraíba (UFPB)" / "from the Federal University of Paraíba (UFPB)".
3. The clients title shows the WR monogram instead of the written "WR", kept on the same line as the word before it, in the brand accent colour of each theme. Screen readers still hear "Empresas que confiam na WR" / "Companies that trust WR".

### User Story 3 - Brazil and United States stand out (Priority: P2)

The clients subtitle becomes two chips, one per country, each with a small flag and the country name ("Brasil" / "Estados Unidos", "Brazil" / "United States"), introduced by a label ("Clientes em dois países" / "Clients in two countries"; a preposition before the chips would break Portuguese grammar). The chips sit on the tag colours of each theme and are larger than body text, so the international reach reads at a glance.

- Flags are simplified SVG files in `public/flags/` (not emoji, which Windows shows as letters), decorative (`alt=""`), and the list is labelled by the label, so screen readers hear "Clientes em dois países: Brasil, Estados Unidos". Flag colours are content assets, like client logos (constitution exception).
- The "EUA"/"USA" tag on FineWolf in the logo strip stays.

### Edge Cases

- Storage blocked: the device setting decides, and the button still switches for the current page.
- A saved value other than `light`/`dark` is ignored (device setting decides).
- The logo in the title scales with the heading on mobile and desktop and never wraps away from the preceding word.

## Requirements _(mandatory)_

- **FR-001**: With JavaScript, the pre-paint script sets `data-theme` to the saved choice if it is `light` or `dark`, else to the device preference (`prefers-color-scheme: light` → light, otherwise dark), and keeps the `theme-color` and `color-scheme` metas in sync. Without JavaScript the page stays dark.
- **FR-002**: While no choice is saved and the button was not used on this page (`data-theme-chosen` marker on `<html>`, set by the button, covers blocked storage), a change of device preference updates the theme live (same attribute and metas).
- **FR-003**: The button keeps toggling and storing `light`/`dark`; the stored value wins over the device.
- **FR-004**: The constitution's Principle IV is amended: the initial theme follows the visitor's device, dark is the fallback (no preference, no JavaScript), the button choice persists. MAJOR bump (4.0.0) because a MUST is redefined.
- **FR-005**: Copy changes in both dictionaries (role, UFPB) and the WR monogram in the clients title (decorative SVG plus a screen-reader-only "WR").
- **FR-005b**: The clients subtitle is a label plus a list of two country chips with decorative SVG flags; text and chip colours use theme tokens.
- **FR-006**: Tests: theme on light/dark device with and without a saved choice, live device change, no-JS; role and bio text; clients title accessible name, logo present and on the same line as the previous word at 320 px and desktop. The Playwright default device scheme is set to dark so unrelated checks keep their dark expectations.

## Success Criteria _(mandatory)_

- **SC-001**: A first visit on a light device is light and on a dark device is dark, with no flash, on /pt/, /en/ and the 404.
- **SC-002**: The saved button choice wins over the device in 100% of the test cases.
- **SC-003**: axe reports no WCAG A/AA violations in both themes.
- **SC-004**: The clients heading's accessible name is unchanged and the monogram sits on the line of the previous word at every tested width.

## Assumptions

- No cookies are needed: the theme and language choices stay in `localStorage`, read only in the browser.
