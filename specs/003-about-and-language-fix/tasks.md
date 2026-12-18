---
description: "Task list for the About section, Ampliz and the language switch fix"
---

# Tasks: Company-focused About section, Ampliz brand and language switch fix

**Input**: `specs/003-about-and-language-fix/` (spec.md, plan.md)

**Tests**: required by the constitution. Each story's tests are written in the same task as the change
and must fail before it (checked locally) and pass after.

**Organization**: one task = one commit (Conventional Commits, English, no AI attribution). Each
commit keeps `lint`, `typecheck`, `build`, `test:unit` and `test:e2e` green.

## Format: `[ID] [P?] [Story] Description`

---

## Phase 1: User Story 1 - Switch language without losing my place (P1)

**Goal**: the switch opens the other language at the section on screen.

**Independent test**: spec US1.

- [X] T001 [US1] Add `src/lib/current-section.ts` (pure `currentSectionId(sections: {id: string; top:
  number}[], readingLine: number): string | null`, per plan "Language switch") and use it in
  `src/components/LanguageSwitch.tsx` (measure `main > section[id]` and the sticky header at click
  time; build the destination with or without `#id`; bottom-of-page rule). Tests, all scrolling with
  `behavior: 'instant'` (the page uses smooth scrolling) in `tests/e2e/i18n.spec.ts`:
  - `currentSectionId` unit cases: empty list → null; top exactly on the line → that section; no
    section above the line → null; all above → the last; `atBottom` → the last;
  - open `/pt/#services`, scroll `#clients` into view without changing the address, click EN → URL
    `/en/#clients` and `#clients-title` in the upper half of the screen (desktop and mobile; on mobile
    through the menu);
  - open `/pt/#services`, scroll to the top, click EN → URL exactly `/en/` (no hash);
  - scroll to the footer (page bottom), click EN → `/en/#contact`, at 1280×800 and at 1920×1200;
  - open `/pt/#contact` at 1920×1200, click EN → `/en/#contact`;
  - the existing "keeps the current section" and "keeps the page state" tests still pass unchanged.
  Commit: `fix(i18n): keep the section on screen when switching language`

---

## Phase 2: User Story 2 - See who is behind the company (P2)

- [ ] T002 [US2] Add `sharp` as an explicit devDependency (installed version),
  `scripts/prepare-founder-photo.mjs` (plan "Founder photo"; npm script `photo:founder`) and generate
  `public/founder/wesley.webp` from `~/Downloads/perfil_2.jpg` (expected 674×780).
  Commit: `chore(about): add the founder photo and the script that prepares it`
- [ ] T003 [US2] Set `founder.photo`, remove `githubUrl`, `githubLabel` and `techTags` from
  `src/content/site.ts` (type and data) and remove the tag list and GitHub paragraph from
  `src/components/About.tsx`. Update `tests/e2e/about.spec.ts`:
  - replace "role and tags" with "role, no tags": the role is visible, `#about` has no list items and
    no link to `github.com`;
  - drop the GitHub link test;
  - replace the placeholder test with: `#about img` has the alt text of the page's language
    (`t.about.photoAlt`), `loading="lazy"`, a non-zero natural width once scrolled into view, and the
    placeholder test id is absent;
  - a unit test (`tests/unit/founder-photo.test.mjs`, `node --test`): `public/founder/wesley.webp` is
    ≤ 100 KB, starts with `RIFF....WEBP`, and walking its RIFF chunks (FourCC, little-endian size,
    padded to even) finds no `EXIF`, `XMP ` or `ICCP` chunk; its dimensions (from the `VP8 `/`VP8L`/
    `VP8X` header, or via `sharp` metadata) have the 380:440 ratio within 1 px.
  Commit: `feat(about): show the founder photo and drop personal links and tags`

---

## Phase 3: User Story 3 - Ampliz (P3)

- [ ] T004 [US3] Add `brand('Ampliz')` after mr.print in Grupo Elyon (`src/content/site.ts`) and update
  the expected list in `tests/e2e/home.spec.ts`.
  Commit: `feat(clients): add ampliz to grupo elyon`

---

## Phase 4: Polish

- [ ] T005 Docs: notes in `specs/001-landing-page/spec.md` (User Story 4, FR-010, FR-018, Key Entities,
  the tech-tags assumption) and `specs/001-landing-page/data-model.md` (`githubUrl`, `techTags`)
  pointing to 003; decisions 031–032 in `docs/decisions.md`; "Founder photo" how-to in `README.md`
  (script, one-day browser cache, rename to force); in `docs/open-questions.md` mark the founder photo
  done and add Ampliz to the pending client logos. `t.a11y.newTab` stays (used by ContactLinks).
  Commit: `docs: record about section and language switch decisions`
- [ ] T006 Validate: `npm test`, local Lighthouse not required (CI runs it); view `/pt/` and `/en/`
  in both themes on desktop and mobile sizes. Mark tasks done.
  Commit: `chore: validate and close 003 tasks`

## Dependencies

T001 independent. T002 → T003. T004 independent. T005 after T001–T004. T006 last.
