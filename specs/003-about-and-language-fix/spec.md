# Feature Specification: Company-focused About section, Ampliz brand and language switch fix

**Feature Branch**: `003-about-and-language-fix`

**Created**: 2026-12-18

**Status**: Draft

**Input**: Owner feedback after viewing the site locally: add the founder photo
(`~/Downloads/perfil_2.jpg`, the lighter and most recent one); this is a company site, so remove the
founder's personal GitHub link and technology tags (no company technology strip either); add the
brand Ampliz to Grupo Elyon; fix the bug where switching language takes the visitor back to an
earlier section instead of the one on screen.

## Clarifications

### Session 2026-12-18

- Q: Should the founder's personal GitHub link and technology tags stay in the About section? → A: No,
  both are removed; the section tells the founder's story only. (Owner decision.)
- Q: Should the technologies move to a company-level strip elsewhere (e.g. Services)? → A: No, the site
  shows no technology list. (Owner decision.)
- Q: Which photo, and how is the brand written? → A: `perfil_2.jpg` (lighter, most recent); the brand is
  "Ampliz". (Owner decision.)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Switch language without losing my place (Priority: P1)

A visitor reading a section scrolls on, then switches to the other language. They land on the same
section they were reading, in the other language, not on a section they visited earlier through the
menu.

**Why this priority**: it is a bug in the current site; landing somewhere else is disorienting and
looks broken.

**Independent Test**: on `/pt/`, click "Serviços" in the menu, scroll down until "Clientes" is on
screen, click EN: the English page opens at Clients.

**Acceptance Scenarios**:

1. **Given** the visitor opened a section from the menu and then scrolled to another section, **When**
   they switch language, **Then** the other language opens at the section currently on screen.
2. **Given** the visitor is at the top of the page (hero, before any section with an anchor), **When**
   they switch language, **Then** the other language opens at the top, with no section in the address.
3. **Given** the visitor arrived with a section in the address and has not scrolled, **When** they
   switch language, **Then** the other language opens at that same section (current behavior kept).
4. **Given** scripts are disabled, **When** the visitor uses the language links, **Then** they are
   plain links to `/pt/` and `/en/` (unchanged).
5. The chosen theme and the remembered language keep working as today (unchanged).

### User Story 2 - See who is behind the company (Priority: P2)

A prospective client reaches the About section and sees a real photo of the founder, with his story,
and nothing that reads like a personal résumé.

**Why this priority**: a real face builds trust; the placeholder was always temporary.

**Independent Test**: open `/pt/` and `/en/`, scroll to About: the founder photo shows with a
translated description; there is no GitHub link and no technology tags.

**Acceptance Scenarios**:

1. **Given** the About section, **When** it is shown, **Then** the founder photo fills the photo area,
   with alternative text in the page's language ("Foto de Wesley Ribeiro" / "Photo of Wesley Ribeiro").
2. **Given** the About section, **When** it is shown, **Then** it has no link to a personal GitHub
   profile and no list of technologies; name, role, the two biography paragraphs and the live age stay.
3. **Given** the photo file, **When** it is published, **Then** it carries no camera or location
   metadata and weighs no more than 100 KB.
4. **Given** the light and dark themes, **When** the section is shown, **Then** the photo looks the
   same in both (no theme filter) and the layout matches the current one (same frame and ratio).

### User Story 3 - See Ampliz among Grupo Elyon brands (Priority: P3)

A visitor looking at clients sees Ampliz listed with Grupo Elyon's brands.

**Independent Test**: on `/pt/` and `/en/`, Grupo Elyon lists Gráfica Elyon, mr.print and Ampliz.

**Acceptance Scenarios**:

1. **Given** the Clients section, **When** it is shown, **Then** Grupo Elyon lists, in order,
   "Gráfica Elyon", "mr.print" and "Ampliz", in both languages (brand names are not translated).

### Edge Cases

- Two sections partly on screen at once: the one whose heading has passed the upper part of the
  screen (below the fixed header) wins; between sections the last one passed wins.
- The visitor is in the footer, past the last section: the last section ("Contato"/"Contact") wins.
- The page is so short on a large screen that several sections fit at once: the rule above still
  picks exactly one section.
- The photo fails to load: the alternative text describes it; the frame keeps its size (no layout
  shift).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: When switching language with scripts enabled, the destination address MUST carry the
  anchor of the section currently on screen, chosen at the moment of the click, or no anchor when no
  anchored section has been reached yet.
- **FR-002**: "Currently on screen" MUST mean the last anchored section (`#services`, `#about`,
  `#clients`, `#contact`, in page order) whose top edge is at or above a reading line placed just
  below the fixed header (header height plus a quarter of the remaining screen height). Exception:
  when the page is scrolled to the bottom (within 2 px), the last section is current, because on
  tall screens the last section can never reach the reading line.
- **FR-003**: The language links MUST keep working without scripts as plain links (unchanged).
- **FR-004**: The About section MUST show the founder photo instead of the placeholder, with
  translated alternative text, in the existing frame (ratio 380:440) for both themes.
- **FR-005**: The photo MUST be served from the site itself (no third-party host), cropped to the
  frame ratio, stripped of metadata, at most 100 KB, and sized for the largest displayed width on a
  high-density screen (at least 2× the 380 px frame width when the source allows, never upscaled).
  The source given is 767×780, so the result is 674×780 (exact frame ratio, no upscaling).
- **FR-006**: The photo MUST NOT delay the first screen: it loads lazily (it is below the fold) and its
  size is reserved so nothing shifts when it arrives.
- **FR-007**: The About section MUST NOT show the founder's personal GitHub link or technology tags,
  and the site MUST NOT show a technology list elsewhere. (Tested inside `#about`; no other section
  had such a list.)
- **FR-008**: Grupo Elyon's brands MUST be, in order: Gráfica Elyon, mr.print, Ampliz, in both
  languages.
- **FR-009**: The placeholder MUST remain available for when no photo is configured (unchanged
  behavior if the photo setting is removed).

### Supersedes

This feature changes feature 001 (`specs/001-landing-page/spec.md`): User Story 4 scenarios 2–3
(technology tags and the GitHub link), FR-010 (the GitHub URL is no longer part of the contact
details) and FR-018 (the photo now exists). The rest of 001 is unchanged.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: In automated tests, switching language after scrolling to Services, About or Clients, or
  reaching the bottom of the page (Contact), opens
  the other language at that section, on mobile, desktop (1280×800) and tall desktop (1920×1200)
  sizes, 100% of the time. (FR-009, the placeholder fallback, is unchanged code from 001 and is
  not re-tested now that a photo is configured.)
- **SC-002**: Lighthouse scores stay at or above 95 in every category on `/pt/` and `/en/` (mobile).
- **SC-003**: The automated accessibility check (WCAG 2.2 AA rules) reports zero violations on both
  pages in both themes, including the new image.
- **SC-004**: The published photo file is at most 100 KB and has no metadata.

## Assumptions

- The owner owns the photo and agrees to publish it (he provided it for this purpose).
- The second photo (`perfil.jpg`) is the same shot with warmer tones; it is not used.
- No copy changes are needed in the biography paragraphs: they already describe the founder without
  referring to the removed tags or link.
