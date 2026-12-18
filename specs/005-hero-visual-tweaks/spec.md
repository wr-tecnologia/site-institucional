# Feature Specification: Hero visual tweaks

**Feature Branch**: `005-hero-visual-tweaks`
**Created**: 2026-12-18
**Status**: Draft
**Input**: Owner feedback on feature 004: "the underline under 'sob medida' covers the accent of 'negócio'; I don't like the 'monthly balance' card in the first banner, replace it; 'IA · categorizado' looks too much like Juntos, keep this part agnostic."

## User Scenarios & Testing

### User Story 1 - The hero speaks for the company, not for one product (Priority: P1)

A visitor opening the home page sees a hero visual that suggests "a software studio that builds and ships
software", with no element that reads as a specific product (no balance, no money value, no
expense categorization).

**Independent Test**: open `/pt/` and `/en/`, read every text in the hero visual.

**Acceptance Scenarios**:

1. **Given** the hero visual, **When** a visitor reads it, **Then** it contains no currency value, no
   "balance" label and no reference to AI categorization.
2. **Given** the old phone card, **Then** it is replaced by an abstract code-editor card: a file name, a
   few colored bars shaped like lines of code, and a status line "tests passing" / "testes passando" with
   a check icon.
3. **Given** the old "IA · categorizado" chip, **Then** it reads "em produção" / "live in production", with
   the same green status dot.
4. The visual stays decorative (hidden from assistive tech), keeps its fixed heights, its one-shot
   animation, and the reduced-motion behavior from feature 004.

### User Story 2 - The underline never touches the next line (Priority: P1)

**Acceptance Scenarios**:

1. **Given** the headline wraps so that "o seu negócio" sits under "sob medida", **When** the underline is
   drawn, **Then** there is visible space between the underline and the accent of "negócio" at 320, 390,
   1024 and 1280 px.
2. The underline scales with the font size (set in `em`), so the gap holds at every breakpoint.

### Edge Cases

- On 320–390 px phones, in both languages, no hero-visual element overlaps another or is cut by the
  visual's bottom edge (the status line never wraps). The longer EN chip "live in production" must not
  overlap the Dashboard card at 1024 and 1280 px. On desktop the code card may layer over the WR mark's
  corner, as approved in 004.
- In dark theme, the code bars and status text keep AA contrast (text) and are visible (bars).

## Requirements

- **FR-001**: Remove `phoneLabel`, `phoneValue` and `aiChip` from the dictionaries; add `codeFile`,
  `codeStatus` and `liveChip` in PT and EN.
- **FR-002**: The code card text uses existing tokens (`text-ink-2`, `text-success`), no new colors.
- **FR-003**: The underline is positioned and sized in `em` relative to the headline font size, and its
  bottom sits at least 0.15em above the accent span's bottom edge. This is a measurable stand-in for "a
  visible gap above the accents of the next line" (the span's bottom edge is where the next line's accents
  start); checked by an e2e test at 390 and 1280 px.
- **FR-004**: Docs: a new decision (035) records the agnostic hero; decision 033, open questions and the 004
  research/plan notes no longer describe a phone card or AI chip in the hero; the Juntos AI claim stays only
  in the Solutions section.

## Success Criteria

- **SC-001**: No hero-visual text matches `/R\$|saldo|balance|\bIA\b|\bAI\b|categor/i` (word boundaries, so
  "Painel" does not match), checked by an e2e test in both locales.
- **SC-002**: All existing hero, a11y, layout and Lighthouse checks stay green.
