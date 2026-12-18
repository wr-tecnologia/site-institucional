# Feature Specification: Dark theme only

**Feature Branch**: `012-dark-theme-only`
**Created**: 2026-12-18
**Status**: Draft
**Input**: Owner: "let's keep only the dark theme, without the light one" (closes the open question "final theme").

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Every visitor sees the dark site (Priority: P1)

**Acceptance Scenarios**:

1. **Given** a visitor whose device is in light mode, dark mode, or has no preference, with or without JavaScript, **When** any page opens (`/pt/`, `/en/`, `/`, the 404 page), **Then** it renders with the dark tokens (background `#0a0816`), with no flash of a light page.
2. **Given** the header, **Then** there is no theme toggle (desktop or mobile menu); the remaining controls keep their order and spacing.
3. **Given** a returning visitor who had saved `wr-theme=light` in an earlier version, **Then** the site is still dark (the saved value is ignored).
4. **Given** the browser UI, **Then** the page declares `color-scheme: dark` and a dark `theme-color`, so form controls, scrollbars and the mobile address bar match.

## Requirements *(mandatory)*

- **FR-001**: One set of colour tokens (today's dark values) in `:root`; the light values, the `[data-theme]` and `prefers-color-scheme` variants are removed.
- **FR-002**: The pre-paint inline script keeps only its other job (swap `no-js` for `js`); it no longer reads storage or sets `data-theme`.
- **FR-003**: The theme toggle component, its labels in both dictionaries and the dictionary type, and the toggle CSS are removed.
- **FR-004**: Accessibility (WCAG 2.2 AA contrast, axe) and Lighthouse ≥ 95 hold in the single theme.
- **FR-005**: The constitution's Brand Fidelity principle is amended: the site has a single dark theme from `brand/identidade-visual.html`; references to both themes, the toggle and the persisted choice are updated (MAJOR bump to 2.0.0: per the constitution's own rule, redefining a MUST and dropping a required smoke test is MAJOR). Principles II, III and VI lose their theme references too.
- **FR-006**: The PR template, README and tests stop referring to a light theme or the toggle.

## Success Criteria *(mandatory)*

- **SC-001**: With the device in light mode and JavaScript on or off, `/pt/` has background `rgb(10, 8, 22)`; no element named like "Ativar tema" / "Switch to … theme" exists.
- **SC-002**: The full test suite, axe and Lighthouse pass.

## Assumptions

- The light tokens stay in git history; bringing them back would be a new feature.
- The OG image is already dark, so it is not regenerated.
