# Feature Specification: Petroleum green brand

**Feature Branch**: `013-petroleum-green`
**Created**: 2026-12-24
**Status**: Draft
**Input**: The owner changed the WR Tecnologia visual identity from purple to petroleum green, to match the LinkedIn profile and the Juntos app. The new brand guide and logo files already live in the owner's design project ("WR Tecnologia - Identidade Visual", "WR Site - Proposta"). Apply it to the site.

## Context

- The site has a single dark theme (feature 012). The owner's colour map covers both a light site palette and the dark brand palette; only the dark palette applies to this site. The light map is still applied to the light reference files in `brand/`.
- Fonts (Sora, IBM Plex Sans, JetBrains Mono), layout, copy and the monogram drawing do not change.
- Client logos and the "Proposta Comercial - Grupo Invisto" document are out of scope.
- The Juntos section keeps the Juntos app's own green (it is the Juntos identity, already close to the new brand).

## User Scenarios & Testing

### User Story 1 - The site wears the new brand (Priority: P1)

A visitor sees WR Tecnologia in petroleum green everywhere: background, surfaces, text, accents, buttons, the logo tile, the animated hero mark, the hero glow, the final call to action, the browser bar colour, the favicon and the share image.

**Independent Test**: open `/pt/` and `/en/`; no purple or lilac remains on screen, in the browser UI colour, the favicon or the share image.

**Acceptance Scenarios**:

1. **Given** any device setting, **When** a page loads, **Then** the background is `#16292B` and the browser `theme-color` is `#16292B`.
2. **Given** the hero, **When** it renders, **Then** the accent text and animated mark use the light green gradient for dark backgrounds (`#7FB5A8 → #A9D3C8`) and logo tiles and filled buttons use the brand gradient (`#2F5F61 → #3F7F75`).
3. **Given** the share preview of `/pt/` or `/en/`, **When** a link is pasted in a chat app, **Then** the image uses the new palette.
4. **Given** the tab or home-screen icon, **When** the site is opened or saved, **Then** the icon is the new green app icon.

### User Story 2 - Brand references in the repository match (Priority: P2)

A developer opening `brand/` finds the same identity as the design project: logo PNGs regenerated in green (same monogram) and the two reference HTML files recoloured.

**Independent Test**: no purple hex or rgba value from the owner's map remains in `brand/` or `src/`.

## Requirements

- **FR-001**: Dark tokens become: bg `#16292B`, surface `#1A2F31`, card `#1D3537`, ink `#F3F7F5`, ink-2 `#B4C8C4`, muted `#9BB5B0`, subtle `#8FAAA6`, primary `#86BBAE` (the guide's eyebrow green: sage `#A9D3C8` sits at 1.07:1 against ink-2, so accents would merge with body text), focus `#A9D3C8`, tag `#B4C8C4`, tag background/line `rgb(63 127 117 / 0.18 | 0.4)`, line `rgb(243 247 245 / 0.09)`, control `#6F8E89`, header `rgb(22 41 43 / 0.85)`, brand shadow `rgb(63 127 117 / 0.35)` (a visible green glow under filled buttons). Success and Juntos colours stay.
- **FR-002**: Gradients: `bg-brand` and `bg-action` = `linear-gradient(135deg, #2F5F61, #3F7F75)`; `text-brand` and the hero mark = `#7FB5A8 → #A9D3C8`.
- **FR-003**: Hero glow uses `rgb(63 127 117 / 0.20)`; card shadows use `rgb(6 14 15 / x)` (the map's `rgb(22 41 43)` equals the page colour and would vanish); the final CTA white button text uses `#2F5F61`. Filled buttons get a 1 px inset sage outline (`rgb(169 211 200 / 0.25)`) so they stay easy to pick out against the page (the gradient is 2.1–3.2:1 against bg; not a WCAG failure because the label identifies the control).
- **FR-004**: `theme-color` is `#16292B` in all three root layouts.
- **FR-005**: Favicon (`src/app/icon.png`, 192 px) and Apple icon (180 px) are regenerated from the new `wr-icon-1024.png`; Open Graph images are regenerated with the new palette.
- **FR-006**: Every text colour keeps WCAG 2.2 AA contrast (≥ 4.5:1 on bg, surface and card; white on both ends of the action gradient ≥ 4.5:1); the language-switch border keeps ≥ 3:1.
- **FR-007**: `brand/` PNGs are replaced by the green versions from the design project; `brand/identidade-visual.html` and `brand/prototipo-site.html` are recoloured with the owner's map, including the PT/EN button gradient in the prototype script.
- **FR-008**: The gold `#F0C27A` is reserved for small details; this feature does not add new uses of it on the site.
- **FR-009**: A test fails if any old purple value (hex any case, `rgb(r g b` and `r,g,b` forms, including values outside the owner's map such as `#6a48f0`, `#a51fe6`, `#5b1aa8`, `#d36bff`, `#0e0b1f`, `#9a93b5`, `#7c7599`, `20 18 42`, `10 8 22`, `244 242 255`) reappears in `src/`, `scripts/`, `brand/*.html` or the built `out/**/*.css`. The test asserts it scanned at least one file per location and that its pattern matches a planted sample.
- **FR-010**: Constitution Principle IV names the brand gradient; it is amended to `#2F5F61 → #3F7F75` (MINOR bump: a value inside a principle changes, the principle stays).

## Success Criteria

- **SC-001**: A search for the old purple values (`#7C5CFC`, `#C13BFF`, `#A58DFF`, `#0A0816`, `#A99FE0`, `rgb(124 92 252 …)` and the rest of the map) in `src/`, `scripts/` and `brand/` returns nothing.
- **SC-002**: axe finds no contrast violation on `/`, `/pt/`, `/en/`; Lighthouse stays ≥ 95.
- **SC-003**: Layout is pixel-identical apart from colour (no size or position change).

## Assumptions

- The design project's PNGs are final and keep the monogram geometry.
- The light-site part of the map applies only to the light reference HTML in `brand/`.
