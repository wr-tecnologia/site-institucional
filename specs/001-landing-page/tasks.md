---

description: "Task list for the institutional landing page"
---

# Tasks: Institutional Landing Page

**Input**: Design documents from `/specs/001-landing-page/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Required by the constitution (principle VI): Playwright E2E + axe for every story, Lighthouse CI
as a final gate.

**Organization**: grouped by user story. Each task is one commit (Conventional Commits, English, no AI
attribution). CI runs `lint`, `typecheck`, `build` and `test:e2e` as soon as `package.json` exists, so
every commit from T001 on MUST keep all four green. Tests for a story are written in the same phase,
right after the code they cover.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on unfinished tasks)
- **[Story]**: US1–US5 from spec.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: a Next.js project that builds a static export, lints, type-checks and runs Playwright, green
from the first commit.

- [X] T001 Scaffold the Next.js 16 project at the repo root so that every CI step passes: `package.json` (name `site-institucional`, `private`, `engines.node >=22`; scripts `dev`, `build`, `lint` (eslint + `prettier --check .`), `format`, `typecheck` (`tsc --noEmit`), `test:e2e` (temporary `echo "no e2e tests yet"`), `test` (`npm run build && npm run test:e2e`); no `start`), `tsconfig.json` (strict, `@/*` → `src/*`), `next.config.ts` (`output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`, `reactStrictMode: true`, `experimental.globalNotFound: true`), `eslint.config.mjs` (eslint-config-next `core-web-vitals` + `typescript`), `prettier.config.mjs` with `prettier-plugin-tailwindcss`, `.prettierignore` (`brand/`, `specs/`, `.specify/`, `.claude/`, `out/`, `.next/`), minimal `src/app/[locale]/layout.tsx` (`<html lang>`, `generateStaticParams` → `pt`, `dynamicParams = false`) and `src/app/[locale]/page.tsx` placeholder, `.gitignore` (`node_modules`, `.next`, `out`, `test-results`, `playwright-report`, `.lighthouseci`, `next-env.d.ts`), `.nvmrc` (`24`). Install exact latest versions from research R1 (TypeScript 6.0.3) and record the TypeScript 6.0.3 downgrade as a new entry in `docs/decisions.md` (amending decision 005). Commit: `chore: scaffold Next.js static export project`
- [X] T002 Add Tailwind CSS v4 via `@tailwindcss/postcss` in `postcss.config.mjs` and `src/app/globals.css` (`@import "tailwindcss"`), imported by the locale layout. Commit: `chore: add tailwind css v4`
- [X] T003 Configure Playwright: `playwright.config.ts` (projects `desktop` Chromium 1280×800 and `mobile` Pixel 7; `webServer` serves `out/` on port **3001** with `serve` and the repo's `serve.json`, `reuseExistingServer: !process.env.CI`; `baseURL http://localhost:3001`), `serve.json` (directory index, trailing slash, `404.html`), `tests/e2e/helpers.ts` (locale URLs, `expectNoHorizontalScroll`), `tests/e2e/home.spec.ts` with a first smoke test (`/pt/` returns 200 with `lang="pt-BR"`), and replace the `test:e2e` stub with `playwright test`. In `.github/workflows/ci.yml`, change the `Smoke tests` step to `npm run test:e2e` (the build already ran in the previous step). Commit: `test: set up playwright against the static export`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: tokens, fonts, content model, dictionaries and the locale layout every story uses.

**⚠️ CRITICAL**: no user story work starts before this phase is done.

- [X] T004 Define design tokens in `src/app/globals.css`: light tokens on `:root` from `brand/prototipo-site.html`, dark tokens on `:root[data-theme="dark"]` from `brand/identidade-visual.html`, the no-JS `prefers-color-scheme: dark` fallback, `@theme inline` mappings (colors, gradient, radii, shadows, font families); components use tokens only, never `dark:` variants (research R5). Base styles: `scroll-margin-top`, smooth scroll only under `prefers-reduced-motion: no-preference`, transitions disabled under `prefers-reduced-motion: reduce`, focus-visible ring, shared hover/pressed/focus state utilities (spec FR-005b), `.js`-only and `.no-js` visibility helpers. Darken every grey that fails WCAG AA for its use (at least `#8079A0` and `#A49CC0` on light surfaces; check dark ones too), including 3:1 for UI component borders (WCAG 1.4.11), and record the adjustments in `docs/decisions.md`. Commit: `feat(theme): add light and dark design tokens`
- [X] T005 [P] Load fonts with `next/font/google` in `src/app/fonts.ts` as CSS variables (research R8): Sora (variable, Latin, preload), IBM Plex Sans 400/600 (Latin, preload), JetBrains Mono 400/700 (Latin, `preload: false`). Commit: `feat(ui): self-host brand fonts with next/font`
- [X] T006 [P] Create `src/i18n/config.ts` (data-model.md Locale: `Locale`, `locales`, `defaultLocale`, `isLocale`, `htmlLang`, `ogLocale`) and `src/i18n/dictionaries/pt.ts` with every key of data-model.md Dictionary (no `as const`; the `Dictionary` type is derived with explicit field types), copy from the prototype with spec FR-002 changes, plus `getDictionary(locale)` in `src/i18n/dictionaries/index.ts`. Start with `locales = ['pt']`; `en` is added in T020. Commit: `feat(i18n): add locale config and portuguese dictionary`
- [X] T007 [P] Create `src/content/site.ts` with data-model.md SiteConfig (`contact.whatsappNumber`, `contact.email`, `founder.birthDate`, `founder.photo`, `founder.githubUrl`, `founder.githubLabel`, `clientGroups` with data-model.md ClientGroup.id, ClientGroup.name, ClientGroup.logo, ClientGroup.logoTile, ClientGroup.logoReplacesName, ClientGroup.brands, ClientGroup.kind, ClientGroup.wide and Brand.name, Brand.logo, Brand.logoTile), `src/lib/links.ts` (`whatsappHref`, `mailtoHref`) and `src/lib/age.ts` (`ageOn`), per data-model.md Derived values. Commit: `feat(content): add site config, contact links and age helper`
- [X] T008 Create `src/lib/inline-scripts.ts` with the constant pre-paint script (sets `data-theme` from data-model.md Browser state `wr-theme` or the system preference, and replaces the `no-js` class on `<html>` with `js`; research R5) and complete `src/app/[locale]/layout.tsx`: `<html lang={htmlLang(locale)} className="no-js">` with `suppressHydrationWarning` on `<html>` only and no server-rendered `data-theme`, font variables, the script in `<head>`, globals.css. The layout renders only `<body>{children}</body>`; landmarks (`header`, `main`, `footer`) belong to the page (T017). Check that `next dev` shows no script-tag warning that breaks hydration. Commit: `feat(layout): add locale root layout with pre-paint theme script`
- [X] T009 [P] Add `src/components/WrMark.tsx` (WR monogram SVG from the prototype, `aria-hidden`) and `src/components/icons.tsx` (service icons, WhatsApp icon, menu/close, sun/moon; all `aria-hidden focusable="false"`). Commit: `feat(ui): add brand mark and icon set`

**Checkpoint**: `/pt/` builds with the right `lang`, fonts and tokens.

---

## Phase 3: User Story 1 - Understand the offer and get in touch (Priority: P1) 🎯 MVP

**Goal**: the complete Portuguese page with every section and working contact actions.

**Independent Test**: open `/pt/`, read all sections in order and use each contact action (spec US1).

- [X] T010 [P] [US1] Create `src/components/ContactLinks.tsx` (`WhatsAppLink` and `EmailLink`, hrefs from `src/lib/links.ts`, greeting and the visually hidden "opens in a new tab" text from the dictionary (`a11y.newTab`), `target="_blank" rel="noopener noreferrer"` on WhatsApp) and `src/components/SkipLink.tsx` (text from `nav.skipToContent`, target `#main`). Commit: `feat(contact): add whatsapp and e-mail link components`
- [X] T011 [US1] Create `src/components/Header.tsx` (sticky `<header>`, logo link named "WR Tecnologia", `<nav aria-label={nav.ariaLabel}>` with `#services`, `#about`, `#clients`, WhatsApp CTA; slots for the language switch and theme toggle) and `src/components/MobileMenu.tsx` (client; contracts/ui.md: `aria-expanded`, `aria-controls="mobile-menu"`, focus moves to the first link on open, Escape and link click close it, resize ≥768px closes it, focus returns to the button). Without JS (`.no-js`), the narrow header shows the section links in a wrapped row instead of the menu button (spec FR-003). Commit: `feat(header): add sticky header and mobile menu`
- [X] T012 [P] [US1] Create `src/components/Hero.tsx` (badge, the page's only `<h1>` with the accent in brand gradient text, subtitle, WhatsApp and e-mail CTAs, three stats) per spec US1 §2. Commit: `feat(hero): add hero section`
- [X] T013 [P] [US1] Create `src/components/Services.tsx` (`#services`, `<h2>`, four `<h3>` cards with icons; FR-004, FR-005a). Commit: `feat(services): add services section`
- [X] T014 [P] [US1] Create `src/components/About.tsx` (`#about`, name `<h2>`, role, `about.bio1Pre` + age (build-time `ageOn`, wrapped in `data-testid="founder-age"`) + `about.bio1Post`, `bio2`, tech tags, GitHub link with `founder.githubLabel`) and `src/components/FounderPlaceholder.tsx` (WR mark on the gradient, `data-testid="founder-placeholder"`, `aria-hidden`); render `next/image` with `about.photoAlt` when data-model.md SiteConfig.founder.photo is set. Commit: `feat(about): add founder section with photo placeholder`
- [X] T015 [P] [US1] Create `src/components/Clients.tsx` (`#clients`, five groups as a list with `data-testid="client-<id>"`; group logo as an icon next to the name, or replacing it when data-model.md ClientGroup.logoReplacesName; logo tile per ClientGroup.logoTile / Brand.logoTile; brand chips with Brand.logo or name; Ticto `platform` card; Invisto `wide`; text fallback when no logo; FR-005, FR-005a, FR-019). Commit: `feat(clients): add clients section with logo fallback`
- [X] T016 [P] [US1] Create `src/components/FinalCta.tsx` (`#contact`, title, subtitle, WhatsApp action, e-mail address link) and `src/components/Footer.tsx` (`<footer>`) with `src/components/LiveYear.tsx` (client; build-time year, refreshed on mount, `data-testid="year"`). Commit: `feat(footer): add final call to action and footer`
- [X] T017 [US1] Compose the page in `src/app/[locale]/page.tsx`: SkipLink, Header, `<main id="main">` (Hero, Services, About, Clients, FinalCta; sections with `aria-labelledby`), Footer, so banner and contentinfo are top-level landmarks. Commit: `feat(page): compose the landing page`
- [X] T018 [US1] Write `tests/e2e/home.spec.ts` (section order, hero copy and stats, four services, five client cards with their brands, about copy, no prototype note text, single h1, landmarks top-level) and `tests/e2e/contact.spec.ts` (every WhatsApp href with number and encoded greeting, `target`/`rel`, mailto hrefs, new-tab text present). Commit: `test(home): cover sections and contact actions`
- [X] T019 [US1] Write `tests/e2e/layout.spec.ts` (320px and 1280px no horizontal scroll; mobile menu open, focus on first link, Escape, link-close, focus return, `aria-expanded`; JS disabled shows section links on narrow screens; anchor targets not under the header; skip link is the first focusable element and moves focus to `#main`; reduced motion disables smooth scroll; every `<img>` loaded) and `tests/e2e/a11y.spec.ts` with `@axe-core/playwright` (tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) for `/pt/` in the light theme. Commit: `test(a11y): cover layout, mobile menu and axe checks`

**Checkpoint**: MVP — the Portuguese page is complete, tested and accessible. The header gains the language
switch in US2 and the theme toggle in US3 (FR-003 is fully met after both).

---

## Phase 4: User Story 2 - Read the site in English (Priority: P2)

**Goal**: `/en/`, the root redirect and the language switch.

**Independent Test**: spec US2 scenarios 1–5.

- [ ] T020 [US2] Add `src/i18n/dictionaries/en.ts` (`satisfies Dictionary`, English copy from the prototype with FR-002 changes, greeting from Clarifications) and add `en` to `locales` in `src/i18n/config.ts`. Commit: `feat(i18n): add english dictionary and /en/ page`
- [ ] T021 [US2] Create `src/components/LanguageSwitch.tsx` (client; two links `/pt/` and `/en/` with visible "PT"/"EN", accessible names from `nav.languageNames` that start with the visible text ("PT – Português", "EN – English"), `lang` on each link, `aria-current="page"` on the current one, group labelled by `nav.languageLabel`; click saves `wr-locale` and appends `location.hash`; research R12) and place it in the header and the mobile menu. Commit: `feat(i18n): add language switch that keeps the section`
- [ ] T022 [US2] Create the root route: `src/app/(root)/layout.tsx` (`lang="pt-BR"`, `no-js` class, pre-paint script, fonts, `robots: noindex, follow`) and `src/app/(root)/page.tsx` (redirect script from `src/lib/inline-scripts.ts` per research R4 and data-model.md Browser state `wr-locale`; links to `/pt/` and `/en/` always in the HTML with copy from data-model.md Dictionary `root` of both locales; the English block has `lang="en"`). Commit: `feat(i18n): redirect the root to the visitor's language`
- [ ] T023 [US2] Write `tests/e2e/i18n.spec.ts` (English copy and section parity, `lang` attributes, root redirect for `en-US`, `pt-BR`, `pt-PT`, `fr-FR`; saved locale wins; storage blocked still redirects; JS disabled shows links; switch keeps `#clients` and persists; `aria-current`; switch names contain the visible label; no Portuguese-only dictionary strings on `/en/`) and extend `tests/e2e/a11y.spec.ts` to `/en/` and `/`. Commit: `test(i18n): cover english page, redirect and switch`

**Checkpoint**: both languages work independently.

---

## Phase 5: User Story 3 - Choose a light or dark appearance (Priority: P3)

**Goal**: theme follows the device, toggle overrides it, no flash, persisted.

**Independent Test**: spec US3 scenarios 1–4.

- [ ] T024 [US3] Create `src/components/ThemeToggle.tsx` (client; flips `data-theme`, saves data-model.md Browser state `wr-theme`; accessible name from `nav.themeToDark`/`nav.themeToLight` describing the target theme, set correctly before hydration from `data-theme`; hidden under `.no-js`; FR-005b) and place it in the header at both widths. Commit: `feat(theme): add theme toggle`
- [ ] T025 [US3] Write `tests/e2e/theme.spec.ts` (`colorScheme` emulation sets the initial theme; `data-theme` present before first paint, checked with an init script on `DOMContentLoaded`; toggle switches and persists across reload and locale; saved choice beats the device; toggle name matches the current theme right after load; JS disabled + dark scheme renders dark tokens and hides the toggle) and extend `tests/e2e/a11y.spec.ts` to the dark theme on `/pt/` and `/en/`. Commit: `test(theme): cover theme preference, toggle and contrast`

---

## Phase 6: User Story 4 - Trust the founder (Priority: P3)

**Goal**: live age, GitHub link and placeholder behavior.

**Independent Test**: spec US4 scenarios 1–4.

- [ ] T026 [US4] Create `src/components/LiveAge.tsx` (client; receives the build-time `ageOn` number and data-model.md SiteConfig.founder.birthDate, recomputes on mount, renders inside `data-testid="founder-age"`) and use it between `about.bio1Pre` and `about.bio1Post` in `src/components/About.tsx`. Commit: `feat(about): compute the founder's age in the browser`
- [ ] T027 [US4] Write `tests/e2e/about.spec.ts` (`page.clock.setFixedTime` on 2026-12-18 → 29, 2027-07-27 → 29, 2027-07-28 → 30; role text in both locales; tags; GitHub link `target`/`rel`; placeholder visible and hidden from the accessibility tree) and pure `ageOn` cases in the same file without a page. Commit: `test(about): cover live age and founder details`

---

## Phase 7: User Story 5 - Share the site and find it in search (Priority: P3)

**Goal**: metadata, previews, sitemap, robots, 404, icons.

**Independent Test**: spec US5 scenarios 1–3 and contracts/routes.md.

- [ ] T028 [US5] Add `scripts/generate-og.tsx` (run with `npm run og`; renders 1200×630 PNGs with `ImageResponse` from `next/og`, logo + headline per locale, Sora Bold from `src/assets/fonts/Sora-Bold.ttf` with `src/assets/fonts/OFL.txt`) and commit the output `public/og/pt.png` and `public/og/en.png` (research R7). Commit: `feat(seo): generate per-locale open graph images`
- [ ] T029 [US5] Add `generateMetadata` to `src/app/[locale]/layout.tsx` (`metadataBase`, title, description, canonical, `languages` pt/en and `x-default` → `/pt/`, Open Graph and Twitter fields with `/og/<locale>.png` and `meta.ogAlt` per contracts/routes.md; FR-020, FR-020a). Commit: `feat(seo): add per-locale metadata, canonical and hreflang`
- [ ] T030 [P] [US5] Add `src/app/sitemap.ts` and `src/app/robots.ts` (`dynamic = 'force-static'`, contracts/routes.md). Commit: `feat(seo): add sitemap and robots`
- [ ] T031 [P] [US5] Add `src/app/global-not-found.tsx` (enabled by `experimental.globalNotFound` from T001; bilingual 404 from data-model.md Dictionary `notFound` of both locales, own `<html lang="pt-BR" class="no-js">`, pre-paint script, English block with `lang="en"`, `noindex`) and check that `out/404.html` is emitted; if static export does not emit it, write `public/404.html` by hand with the same tokens and record it in `docs/decisions.md` (research R3). Commit: `feat(seo): add bilingual 404 page`
- [ ] T032 [P] [US5] Add `src/app/icon.png` and `src/app/apple-icon.png` (resized from `brand/wr-icon-512.png`). Commit: `feat(seo): add favicon and app icons`
- [ ] T033 [US5] Write `tests/e2e/seo.spec.ts` (title ≤ 60 and description ≤ 160 per locale; canonical; hreflang pt/en/x-default; og tags with absolute image URL whose path, fetched from `localhost:3001`, returns a 1200×630 PNG; root `noindex`; sitemap URLs and alternates; robots content; icon links resolve; unknown URL → 404 page with both links and `noindex`). Commit: `test(seo): cover metadata, sitemap, robots and 404`

---

## Phase 8: Polish & Cross-Cutting Concerns

- [ ] T034 Write `tests/e2e/privacy.spec.ts` (record all requests on `/`, `/pt/` and `/en/`: only `localhost:3001`; `context.cookies()` empty; every `target="_blank"` link has `rel="noopener noreferrer"`). Commit: `test(privacy): assert no third-party requests or cookies`
- [ ] T035 Add Lighthouse CI: `lighthouserc.json` (`staticDistDir: ./out`, URLs `/pt/` and `/en/`, mobile preset, `minScore 0.95` for performance, accessibility, best-practices, seo), script `lhci`, and a `lighthouse` job in `.github/workflows/ci.yml` that builds and runs it. Remove the "app exists" guard from the `checks` job. Commit: `ci: add lighthouse ci gate and run the full pipeline`
- [ ] T036 [P] Write `README.md` (what it is, architecture diagram in Mermaid, how to run and test, project structure, how to swap the photo and logos, links to constitution, spec and decisions). Commit: `docs: add readme`
- [ ] T037 [P] Record the feature's technical decisions in `docs/decisions.md` (two root layouts, `global-not-found`, OG images generated by script, x-default → `/pt/`, inline scripts and the CSP note for feature 002, `serve` on port 3001 for tests, squash merge keeping the PR's per-task commits as history) and update `docs/open-questions.md`. Commit: `docs: record landing page decisions`
- [ ] T038 Run the quickstart.md validation (all commands, plus the manual checks that can be automated locally), fix anything found, and mark tasks complete in this file. Commit: `chore: validate quickstart and close 001 tasks`

---

## Dependencies & Execution Order

- Setup (T001–T003) → Foundational (T004–T009) → user stories.
- US1 (T010–T019) is the MVP and must land before the others: US2–US5 attach to its header and page.
- After US1, US2–US5 touch mostly different files. US2's T022 and US5's T031 both create root-level
  HTML shells that reuse the pre-paint script.
- Polish (T034–T038) after all stories.

## Parallel Opportunities

- Foundational: T005, T006, T007 and T009 in parallel after T004; T008 after T005–T007.
- US1: T012–T016 in parallel after T010–T011; T017 after them; tests T018 and T019 last.
- US5: T030–T032 in parallel after T029.
- Polish: T036 and T037 in parallel.

## Implementation Strategy

1. MVP: Phases 1–3 give a complete, tested Portuguese page.
2. Then US2 (English + redirect), US3 (themes), US4 (live age), US5 (SEO), each leaving the suite green.
3. Polish adds the Lighthouse gate, README and decisions. The feature ships in a single PR to `main`
   after a blind review.
