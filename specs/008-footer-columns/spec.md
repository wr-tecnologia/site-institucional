# Feature Specification: Footer in columns

**Feature Branch**: `008-footer-columns`
**Created**: 2026-12-18
**Status**: Draft
**Input**: Owner: "let's make the footer inspired by https://orddum.com/#privacidade". Reference (structure only, no copy or visual identity reused): a brand column with a short description and location, then link columns under small mono uppercase headings, a divider, and a bottom row with the copyright on the left and a small brand detail on the right.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - The footer summarises WR and lets the visitor jump anywhere (Priority: P1)

**Acceptance Scenarios**:

1. **Given** any page width ≥ 1024 px, **When** the footer is shown, **Then** it shows four columns in one row: (a) WR mark + "WR Tecnologia" + a one-sentence description (not repeating hero copy); (b) "Navegação"/"Navigation": Serviços, Soluções, Sobre, Clientes, Contato (same-page anchors); (c) "Soluções"/"Solutions": Juntos (opens juntos.wrtecnologia.app in a new tab, announced as such); (d) "Contato"/"Contact": WhatsApp with the phone number (new tab, with the page-language greeting), the e-mail address (mailto) and the location in the page language (the only place the location appears in the footer).
2. **Given** 768–1023 px, **Then** the brand column spans the full row and Navigation, Solutions and Contact sit side by side below it; **given** < 768 px, the brand column is first, Navigation and Solutions share a row, Contact follows.
3. **Given** the bottom row, **Then** a divider line separates it from the columns; it shows "© <current year> WR Tecnologia" on the left and "Este site não usa cookies." / "This site uses no cookies." with the domain `wrtecnologia.app` on the right (stacked on mobile). The wording is listed in docs/open-questions.md for the owner (design review: a public privacy statement is a product decision).
4. **Given** PT and EN, **Then** all footer copy exists in both.

### Edge Cases

- No JavaScript: everything works (links are plain anchors; the year has its build-time fallback).
- 320 px: no horizontal scroll; the e-mail address may wrap but never overflow.
- Navigation and Solutions are inside a `nav` landmark labelled "Rodapé"/"Footer" (a real grid item, not `display: contents`), distinct from the header's "Principal" nav.
- Footer links are at least 24 px tall (WCAG 2.5.8); the e-mail wraps anywhere at 320 px.

## Requirements *(mandatory)*

- **FR-001**: Footer structure and content per US1; same theme tokens as the rest of the site (works in light, dark, no-JS dark).
- **FR-002**: Links: anchors point to existing section ids; external links use `target="_blank"`, `rel="noopener noreferrer"` and the visually hidden "(abre em nova aba)" text.
- **FR-003**: Column headings use the site's eyebrow style (mono, uppercase, letter-spaced, primary colour). Text is written in capitals in the dictionaries, like the section eyebrows. They are `h2` elements so screen-reader users can jump to them; the footer's heading level does not interrupt the main content outline because the footer comes after `main`.
- **FR-004**: The "no cookies" statement is true and stays true: the existing privacy test asserts the pages set no cookies (and make no third-party requests).

## Success Criteria *(mandatory)*

- **SC-001**: axe: no WCAG 2.2 AA violations on /pt/ and /en/ in both themes.
- **SC-002**: Lighthouse mobile ≥ 95 in every category.
- **SC-003**: Tests: columns and links (href, target/rel, sr text) in PT and EN, year, privacy line, layout at 375/800/1280 (column arrangement per US1-2), no horizontal scroll at 320.

## Assumptions

- No legal company name or CNPJ is shown (not provided); logged in docs/open-questions.md.
- No privacy-policy page exists; the bottom-row statement replaces it until one is needed.
