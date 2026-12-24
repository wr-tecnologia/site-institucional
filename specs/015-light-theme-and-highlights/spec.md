# Feature Specification: Light theme option and highlighted Juntos and About

**Feature Branch**: `015-light-theme-and-highlights` | **Created**: 2026-12-24 | **Status**: Draft
**Input**: The owner wants to see the petroleum green site in a light and a dark version, with a light/dark button on the site and dark as the default, and wants the Juntos (Solutions) and About sections to stand out with a background of their own.

## Clarifications

### Session 2026-12-24

- Q: Compare once, or ship both themes? → A: Ship a light/dark button on the site; dark stays the default. The owner may later keep only one.
- Q: How to highlight Juntos and About? → A: Full-width band with its own background (plus a soft green glow), separating them from the rest of the page.

## User Scenarios & Testing

### User Story 1 - Switch between dark and light (Priority: P1)

A visitor sees the dark site by default (whatever the device setting), presses a button in the header to switch to the light green version, and the choice is remembered on the next visit, with no flash of the wrong theme.

**Acceptance Scenarios**:

1. **Given** a first visit on any device setting, **When** the page loads, **Then** it is dark (`#16292B`).
2. **Given** the header (desktop and mobile), **When** the visitor presses the theme button, **Then** the page turns light (`#F6F8F6`), the button's accessible name changes ("Ativar tema escuro" / "Switch to dark theme"), and the browser `theme-color` follows.
3. **Given** a saved light choice, **When** any page loads (including the language switch and the 404), **Then** it renders light before the first paint.
4. **Given** no JavaScript, **When** the page loads, **Then** it is dark and the theme button is not shown.

### User Story 2 - Juntos and About stand out (Priority: P1)

A visitor scrolling the page notices the Juntos and About sections as distinct bands.

**Acceptance Scenarios**:

1. **Given** either theme, **When** the Solutions and About sections render, **Then** they form one full-width highlighted block (they are adjacent): its background differs from Services before it and Clients after it (a darker band in both themes), a border separates Solutions from About inside the block, Solutions carries a Juntos-green glow and About a brand-green glow, and the cards and photo frame stay lighter than the band.

## Requirements

- **FR-001**: Dark tokens stay as in feature 013 and remain the default in `:root`. Light tokens apply under `html[data-theme='light']`: bg `#F6F8F6`, surface `#FFFFFF`, card `#F6F8F6`, ink `#16292B`, ink-2 `#3A5254`, muted `#51686A`, subtle `#587170` (lighter than muted, ≥ 4.5:1 on band), primary/focus/tag `#2F5F61`, tag background/line `rgb(47 95 97 / 0.1 | 0.25)`, line `rgb(22 41 43 / 0.08)`, control `#6F8E89`, header `rgb(246 248 246 / 0.85)`, success `#0EA968` (decorative status dot only, never text), Juntos `#0B6E55`, Juntos soft `rgb(14 138 107 / 0.14)`, brand shadow `rgb(47 95 97 / 0.25)`.
- **FR-002**: Theme-dependent gradients: accent text and the hero mark use `#7FB5A8 → #A9D3C8` on dark and `#2F5F61 → #3F7F75` on light (both ≥ 3:1 for the large text they colour). Action/brand gradients are the same in both themes.
- **FR-003**: A new band token: dark `#11201F`, light `#EAF0ED`. Solutions and About use it full width as one block, with borders above, between and below, a Juntos-green glow in Solutions and a brand-green glow in About; the Juntos article and the photo frame sit on it.
- **FR-003b**: Focus rings inside `bg-action` surfaces use a fixed near-white `#F3F7F5` in both themes (6.6:1 and 4.3:1 against the gradient ends); the current `var(--color-ink)` would fail in light.
- **FR-004**: A pre-paint inline script applies a saved `light` choice from `localStorage` (`wr-theme`), and updates `meta[name="theme-color"]` to `#F6F8F6` and `meta[name="color-scheme"]` to `light`; anything else means dark. The toggle removes the attribute for dark (absent = dark) and keeps both metas in sync. Storage errors are ignored.
- **FR-005**: The theme button (sun/moon icon, ≥ 44 px on mobile, ≥ 40 px desktop, visible focus) sits in the header next to the language switch on desktop and next to the menu button on mobile; it is hidden without JavaScript. Labels exist in pt and en.
- **FR-006**: WCAG 2.2 AA in both themes: every text colour ≥ 4.5:1 on bg, surface, card and band; controls ≥ 3:1. axe runs in both themes.
- **FR-007**: The constitution is amended first (Principle III contrast and axe in both themes, Principle IV dark default plus optional light theme through a button, VI smoke list regains the theme toggle). MAJOR bump (3.0.0).
- **FR-008**: The purple guard test keeps passing; the light tokens contain no old purple values.

## Success Criteria

- **SC-001**: No flash of the wrong theme on load with a saved light choice (the `data-theme` attribute is present at DOMContentLoaded).
- **SC-002**: axe finds no violations on `/`, `/pt/`, `/en/` in both themes; Lighthouse stays ≥ 95.
- **SC-003**: The Solutions+About block background differs from Services and Clients in both themes (computed colours), and a border separates Solutions from About.

## Assumptions

- Feature 012's toggle design (button, storage key `wr-theme`, CSS-keyed labels) is reused; only the default changes (dark instead of device preference).
