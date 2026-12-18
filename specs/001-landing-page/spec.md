# Feature Specification: Institutional Landing Page

**Feature Branch**: `001-landing-page`

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "Institutional one-page website for WR Tecnologia, a custom software studio from João Pessoa, Brazil, based on brand/prototipo-site.html (content and sections) and brand/identidade-visual.html (brand). Visitors are small and mid-size companies in Brazil and abroad looking for a software partner; the goal is to make them get in touch via WhatsApp or e-mail. […] Deployment to AWS is a separate feature and out of scope."

## Clarifications

### Session 2026-12-18

- Q: How should the header behave on narrow screens, where the logo, section links, language switch, theme toggle and WhatsApp action do not fit on one line? → A: Below tablet width (768px), the header shows the logo, the theme toggle and a menu button; the menu holds the section links, the language switch and the WhatsApp action.
- Q: Should section addresses (anchors) be the same in both languages so the language switch can keep the current section? → A: Yes, language-neutral anchors shared by both pages: `#services`, `#about`, `#clients`, `#contact`.
- Q: Should WhatsApp actions open with a pre-filled greeting? → A: Yes, a short greeting in the page's language (PT: "Olá! Vim pelo site da WR Tecnologia e quero conversar sobre um projeto." / EN: "Hi! I found WR Tecnologia's website and would like to talk about a project.").
- Q: Should the link preview image be different per language? → A: Yes, one branded preview image per language (1200×630) showing the logo and that language's headline.
- Q: In which language should the "page not found" page be shown, since it has no language address? → A: Both languages on the same page (Portuguese first, then English), each with a link to its home page.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Understand the offer and get in touch (Priority: P1)

A decision maker at a small or mid-size company opens the site in Portuguese. Within a few seconds they
understand that WR Tecnologia builds custom web and mobile software. They scroll through services, the
founder's profile and the clients, and then start a conversation on WhatsApp or by e-mail.

**Why this priority**: contact is the only business goal of the site. Without this story there is no product.

**Independent Test**: open the Portuguese page, read every section in order, and use each contact
action. Each one must open the right channel with the right recipient.

**Acceptance Scenarios**:

1. **Given** a visitor on the Portuguese page, **When** the page loads, **Then** they see, in order: header,
   hero, services, about the founder, clients, final call to action and footer, with all copy in Portuguese.
2. **Given** the hero, **When** the visitor reads it, **Then** it shows the badge "DISPONÍVEL PARA NOVOS
   PROJETOS", the headline "Software sob medida para o seu negócio." with "sob medida" highlighted in
   the brand gradient (as text color), the subtitle, a WhatsApp action, an e-mail action and three stats: "6+ anos de
   experiência", "Full stack · web · mobile · IA" and "Grande escala · sistemas de missão crítica".
3. **Given** any WhatsApp action (header, hero, final call to action), **When** the visitor activates it,
   **Then** a conversation with +55 83 99178-4922 opens in a new tab, with a greeting pre-filled in the
   page's language.
4. **Given** any e-mail action, **When** the visitor activates it, **Then** their e-mail client opens a new
   message addressed to wrtecnologiadev@gmail.com.
5. **Given** the header links Services, About and Clients, **When** the visitor activates one, **Then** the
   page moves to that section, and the section title is not hidden behind the sticky header.
6. **Given** the clients section, **When** the visitor reads it, **Then** they see five cards: Grupo Kontik
   (brand: Zupper), Grupo Elyon (brands: Gráfica Elyon, mr.print), Grupo BBR (brand: CargoBR), Ticto
   (digital platform · info-products & payments) and Grupo Invisto (brands: FineWolf, Invisto).
7. **Given** any section, **When** the visitor reads it, **Then** no internal or placeholder note from the
   prototype (such as "real logos replace the names as soon as you send the files") is visible.

---

### User Story 2 - Read the site in English (Priority: P2)

A visitor from abroad lands on the site. They read everything in English, either because their browser is
in English or because they chose English, and the choice is remembered on their next visit.

**Why this priority**: international clients are a stated audience, and each language needs its own
indexable page for search engines.

**Independent Test**: open the English URL and check that all copy is in English with the same sections
as Portuguese. Then use the language switch and reload.

**Acceptance Scenarios**:

1. **Given** the English page, **When** it loads, **Then** every visible text, the page title and the
   description are in English, and the sections and their order match the Portuguese page.
2. **Given** a first-time visitor whose browser prefers English, **When** they open the root address,
   **Then** they arrive on the English page. If the browser prefers Portuguese or any other language,
   they arrive on the Portuguese page.
3. **Given** a visitor on the Portuguese page, **When** they choose EN in the language switch, **Then** they
   go to the English page at the same section they were reading, and on later visits to the root address
   they arrive on the English page.
4. **Given** a visitor with scripts disabled, **When** they open the root address, **Then** they see links to
   the Portuguese and English pages.
5. **Given** the language switch, **When** a screen reader user reaches it, **Then** the current language
   is announced as selected.

---

### User Story 3 - Choose a light or dark appearance (Priority: P3)

A visitor sees the site in the appearance that matches their device (light or dark) and can switch it.
The choice is remembered.

**Why this priority**: the owner wants both themes available to decide later which to keep. It improves
comfort but does not block contact.

**Independent Test**: load the page with the device set to dark, then to light, and use the toggle;
reload and check that the choice is kept.

**Acceptance Scenarios**:

1. **Given** a first-time visitor whose device is in dark mode, **When** the page loads, **Then** it is shown
   in the dark theme, with no flash of the light theme first. The same applies to light mode.
2. **Given** the theme toggle, **When** the visitor activates it, **Then** the theme switches immediately and
   the toggle's accessible name says which theme it will switch to.
3. **Given** a visitor who chose a theme, **When** they return or change language, **Then** their chosen theme
   is kept, even if the device setting differs.
4. **Given** either theme, **When** any text is checked against its background, **Then** it meets WCAG 2.2 AA
   contrast.

---

### User Story 4 - Trust the founder (Priority: P3)

> **Changed by feature 003** (`specs/003-about-and-language-fix/`): the About section shows the founder
> photo and no longer has the GitHub link or technology tags.

A visitor wants to know who is behind the studio before getting in touch.

**Why this priority**: trust supports contact, but the hero and services already carry the main message.

**Independent Test**: read the About section in both languages and follow the GitHub link.

**Acceptance Scenarios**:

1. **Given** the About section, **When** the visitor reads it, **Then** they see the name "Wesley Ribeiro", the
   role "Fundador & CEO · Desenvolvedor Full Stack" (EN: "Founder & CEO · Full-Stack Developer"), a
   paragraph with his current age, João Pessoa (PB) and Computer Science at UFPB, a paragraph about 6+
   years in high-performance teams, and the tags PHP, Laravel, React, React Native, WordPress and Docker.
2. **Given** today's date, **When** the page is viewed, **Then** the age shown is the number of full years
   since 28 July 1997 (e.g. 29 on 18 Dec 2026, 30 from 28 Jul 2027).
3. **Given** the GitHub link, **When** the visitor activates it, **Then** github.com/wesley-rfa opens in a new tab.
4. **Given** that no photo has been provided yet, **When** the section is shown, **Then** a branded placeholder
   (WR mark on the brand gradient) fills the photo area, with no "drop your photo here" text. Once a
   photo file is added, it replaces the placeholder with no other change.

---

### User Story 5 - Share the site and find it in search (Priority: P3)

Someone shares the site link in a chat or a social network, or searches for the studio.

**Why this priority**: shared links and search results are how new visitors arrive. This matters once
the site is public.

**Independent Test**: inspect each language page's title, description, preview image, canonical and
alternate-language links, and check the sitemap and robots files.

**Acceptance Scenarios**:

1. **Given** the link to either language page, **When** it is shared, **Then** the preview shows a title,
   description and branded preview image in that language.
2. **Given** a search engine, **When** it crawls the site, **Then** it finds a sitemap that lists both
   language pages, a robots file that allows crawling and points to the sitemap, and each page declares
   itself as canonical and the other as its alternate language.
3. **Given** an address that does not exist, **When** it is opened, **Then** a branded "page not found" page
   with links to both language pages is shown.

### Edge Cases

- The browser language is a regional variant (pt-PT, en-GB): it maps to the base language (pt, en).
- The browser language is neither Portuguese nor English: the visitor goes to Portuguese.
- Storage is blocked (private mode, strict settings): language and theme still work for the current page;
  they are just not remembered.
- Scripts are disabled: each language page still shows all content, with an age value correct at publish
  time and a working layout in the device's theme. The root address shows links to both languages.
- A client logo file is missing: the client name is shown as styled text, with no broken image icon.
- Very small screens (320px wide) and very large screens: no horizontal scrolling, no overlapping text,
  and the header navigation stays usable.
- The visitor prefers reduced motion: smooth scrolling and transitions are turned off.
- The visitor zooms text to 200%: content stays readable and actions stay usable.
- The date crosses the founder's birthday or a new year: age and © year update on the next page view,
  without a new publish.

## Requirements *(mandatory)*

### Functional Requirements

**Content and structure**

- **FR-001**: The site MUST present a single page per language with these sections, in order: header,
  hero, services, about the founder, clients, final call to action, footer.
- **FR-002**: All copy MUST come from the prototype (`brand/prototipo-site.html`), with these changes:
  experience is "6+" years, the founder's role is "Fundador & CEO · Desenvolvedor Full Stack" / "Founder &
  CEO · Full-Stack Developer", and the prototype's internal note about logos is removed.
- **FR-003**: The header MUST stay visible while scrolling and show the WR logo, links to Services, About
  and Clients, the PT/EN switch, the theme toggle and a "Fale com a gente" / "Get in touch" WhatsApp
  action. Below 768px wide, it shows the logo, the theme toggle and a menu button; the menu holds the
  section links, the language switch and the WhatsApp action. The menu opens and closes by keyboard,
  moves focus to its first link when opened, closes with Escape and after choosing a link, returns focus
  to the menu button when closed with Escape, and announces its open/closed state to screen readers.
  Without scripts, the narrow header shows the section links in a wrapped row instead of the menu
  button, and controls that need scripts (theme toggle, menu button) are hidden.
- **FR-003a** (feature 004 adds `#solutions` between `#services` and `#about`): Section anchors MUST be the same in both languages: `#services`, `#about`, `#clients`,
  `#contact` (final call to action).
- **FR-004**: The services section MUST show four services, each with an icon, title and description:
  custom software, migration & maintenance, applied AI, end-to-end full stack.
- **FR-005**: The clients section MUST show the five groups listed in User Story 1, scenario 6, following
  the prototype's card layout: the group's logo icon next to its name (Kontik, Elyon, BBR), or a wordmark
  logo in place of the name (Ticto), with the brand list below. Each logo MAY sit on a light or dark tile,
  as in the prototype. Any logo or brand logo that is not present is replaced by the name as styled
  text, with no other change.
- **FR-005a**: Services and clients are laid out as one card per row below 768px and two cards per row
  from 768px. The Grupo Invisto card spans the full row from 768px, as in the prototype.
- **FR-005b**: Every link and button MUST have distinct hover, keyboard-focus and pressed states. The focus
  indicator MUST be visible in both themes, and controls with an on/off or current state (language
  switch, theme toggle, menu button) MUST show that state visually and to assistive technology.
- **FR-006**: The final call to action MUST show the title, subtitle, a WhatsApp action and the e-mail
  address as an e-mail action.
- **FR-007**: The footer MUST show the WR logo, "WR TECNOLOGIA · wrtecnologia.app", "© {current year}" and
  "João Pessoa, PB · Brasil" / "João Pessoa, Brazil".

**Contact**

- **FR-008**: Every WhatsApp action MUST open a conversation with +55 83 99178-4922 in a new tab, with
  a greeting pre-filled in the page's language (see Clarifications).
- **FR-009**: Every e-mail action MUST open a new message to wrtecnologiadev@gmail.com.
- **FR-010**: Contact details (phone, e-mail, domain; the GitHub URL was removed in 003) MUST be defined in one place, so that
  changing the provisional e-mail is a single edit.

**Languages**

- **FR-011**: Portuguese and English pages MUST each have their own address (`/pt/` and `/en/`), the same
  sections and the same meaning.
- **FR-012**: The root address MUST send the visitor to their saved language, else to the language that
  matches their browser, else to Portuguese. Without scripts it MUST show links to both languages.
- **FR-013**: The language switch MUST go to the other language's page, keep the current section anchor
  (FR-003a), and remember the choice for future visits.

**Themes**

- **FR-014**: The site MUST offer a light theme and a dark theme. The first visit follows the device
  setting, and a toggle overrides it.
- **FR-015**: The theme choice MUST be remembered across visits and languages, and the chosen theme MUST
  apply before the page is first painted (no flash of the wrong theme).

**Dynamic values**

- **FR-016**: The founder's age MUST be calculated from 28 July 1997 at view time. Without scripts, the
  value correct at publish time is shown.
- **FR-017**: The © year in the footer MUST be the current year at view time, with the publish-time year as
  fallback.

**Placeholders**

- **FR-018** (photo added in 003; the placeholder remains for when none is configured): Until the founder photo exists, the photo area MUST show a branded placeholder. Adding the
  photo file MUST replace it without changes to copy or layout.
- **FR-019**: Client logos MUST be swappable by adding image files. A missing logo MUST never show a broken
  image.

**Discoverability**

- **FR-020**: Each language page MUST have its own title, description, preview image (Open Graph, 1200×630,
  logo plus that language's headline), canonical address and alternate-language declarations. The
  default alternate (`x-default`) points to the Portuguese page, because the root address is a
  redirect page that is not indexed.
- **FR-020a**: Page titles MUST be at most 60 characters and descriptions at most 160 characters, in each
  language.
- **FR-021**: The site MUST publish a sitemap listing both language pages and a robots file that allows
  crawling and points to the sitemap.
- **FR-022**: Unknown addresses MUST show a branded "page not found" page with its message in Portuguese and
  then English, and a link to each language's home page. It MUST not be indexed by search engines.
- **FR-023**: The site MUST provide a favicon and app icons from the brand assets.

**Accessibility, quality and privacy**

- **FR-024**: The site MUST meet WCAG 2.2 AA in both themes and both languages: text contrast (4.5:1, or
  3:1 for large text), non-text contrast of 3:1 for control boundaries, icons and focus indicators,
  keyboard access to every action, visible focus, a "skip to content" link, one main heading per page, landmarks, and text
  alternatives for meaningful images. Decorative images and icons are hidden from assistive technology.
- **FR-025**: Each page MUST declare its language, so screen readers pronounce it correctly. On pages that
  contain both languages (root and "page not found"), each block of the other language MUST declare its
  own language.
- **FR-025a**: Every user-facing string, including page metadata, image alternatives, accessible names of
  controls and landmarks, and the "opens in a new tab" notice, MUST exist in both languages.
- **FR-026**: Motion (smooth scroll, transitions) MUST be disabled when the visitor prefers reduced motion.
- **FR-027**: The layout MUST work from 320px wide to large desktops without horizontal scrolling.
- **FR-028**: The site MUST load no analytics, tracking, cookies or third-party scripts, and MUST make no
  requests to third-party domains when the page loads.
- **FR-029**: Links that open a new tab MUST not give the opened page access to the site.

### Key Entities

- **Locale dictionary**: all visible copy and metadata for one language. Both dictionaries have the same keys.
- **Contact info**: WhatsApp number and link, e-mail, domain (GitHub profile removed in 003). Shared by both languages.
- **Service**: icon, title, description.
- **Client group**: group name, optional group logo, list of brands (each with name and optional logo), or a
  category and description (Ticto).
- **Founder**: name, role, birth date, city, education, optional photo (tech tags and GitHub link removed in 003).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A first-time visitor can start a WhatsApp or e-mail conversation in at most 2 actions from
  any point of the page (scroll to a contact action, then activate it).
- **SC-002**: On a mid-range phone with a 4G connection, the main content of each language page is visible
  in under 2.5 seconds, and the layout does not visibly shift while loading.
- **SC-003**: Automated audits score at least 95/100 for performance, accessibility, best practices and SEO
  on both language pages, with mobile settings.
- **SC-004**: Automated accessibility checks report zero violations in both themes and both languages.
- **SC-005**: 100% of visible text appears in the selected language. No Portuguese text appears on the
  English page and vice versa, except proper names.
- **SC-006**: 100% of first-time visits to the root address land on the language matching the browser (pt or
  en), or Portuguese otherwise.
- **SC-007**: The page makes zero requests to third-party domains and sets zero cookies.
- **SC-008**: Adding the founder photo or a client logo requires only adding image files and, at most, one
  line naming each file. No layout or copy changes are needed.

## Assumptions

- Copy comes from the prototype, in both languages. Only the changes listed in FR-002 are made. New
  marketing copy (page titles, descriptions, 404 text, no-JS links) is written in the same tone, in both
  languages.
- The light theme follows the prototype's colors and the dark theme follows the brand guide's colors.
- The e-mail wrtecnologiadev@gmail.com is provisional. Changing it later is a one-line change (FR-010).
- Showing the five client groups and their brand names is allowed by the owner. Logos and the founder
  photo will be supplied later, and placeholders are used until then.
- The Ticto card shows the Ticto name with its category and description, as in the prototype.
- The services list stays as in the prototype. (The founder's tech tags were removed in 003.)
- The production domain is wrtecnologia.app, with pages at https://wrtecnologia.app/pt/ and
  https://wrtecnologia.app/en/. These absolute addresses are used for canonical links, sitemap and
  previews.
- Structured data (e.g. schema.org Organization) is out of scope for this feature. It can be added later
  without changing the page content.
- Out of scope: hosting and deployment (feature 002), contact forms, blog, analytics, cookie banner, and
  languages other than Portuguese and English.
