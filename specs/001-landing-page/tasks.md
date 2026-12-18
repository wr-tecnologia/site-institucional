---

description: "Task list for the institutional landing page"
---

# Tasks: Institutional Landing Page

**Input**: Design documents from `/specs/001-landing-page/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Required by the constitution (principle VI): Playwright E2E + axe for every story, Lighthouse CI
as a final gate.

**Organization**: grouped by user story. Each task is one commit (Conventional Commits, English, no AI
attribution). Before each commit, `npm run lint`, `npm run typecheck`, `npm run build` and `npm test`
pass (from T004 on). Tests for a story are written in the same phase, right after the code they cover,
so no commit leaves the suite red.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on unfinished tasks)
- **[Story]**: US1–US5 from spec.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: a Next.js project that builds a static export, lints, type-checks and runs Playwright.

- [ ] T001 Scaffold the Next.js 16 project at the repo root: `package.json` (name `site-institucional`, `private`, `engines.node >=22`, scripts `dev` and `build`; no `start`, since static export has no server), `tsconfig.json` (strict, `@/*` → `src/*`), `next.config.ts` (`output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`, `reactStrictMode: true`), `src/app/[locale]/page.tsx` placeholder, `.gitignore` (`node_modules`, `.next`, `out`, `test-results`, `playwright-report`, `.lighthouseci`), `.nvmrc` (`24`); install exact latest versions from research R1 (TypeScript 6.0.3). Commit: `chore: scaffold Next.js static export project`
- [ ] T002 [P] Configure ESLint flat config in `eslint.config.mjs` (eslint-config-next `core-web-vitals` + `typescript`), Prettier in `prettier.config.mjs` with `prettier-plugin-tailwindcss` and `.prettierignore`; scripts `lint` (eslint + `prettier --check .`), `format`, `typecheck` (`tsc --noEmit`) in `package.json`. Commit: `chore: configure eslint, prettier and type check`
- [ ] T003 [P] Add Tailwind CSS v4 via `@tailwindcss/postcss` in `postcss.config.mjs` and `src/app/globals.css` (`@import "tailwindcss"`). Commit: `chore: add tailwind css v4`
- [ ] T004 Configure Playwright in `playwright.config.ts` (projects `desktop` Chromium 1280×800 and `mobile` Pixel 7; `webServer`: `serve` the `out/` folder on port 3000 using the repo's `serve.json`, `reuseExistingServer` off in CI; `baseURL http://localhost:3000`), `serve.json` (trailing slash, 404 page), `tests/e2e/helpers.ts` (locale URLs, `gotoLocale`, `expectNoHorizontalScroll`), script `test` (`playwright test`), and a first smoke test in `tests/e2e/home.spec.ts` asserting `/pt/` returns 200. Update `.github/workflows/ci.yml` to install Playwright browsers and run `npm test` after build (keep the guard until this commit lands). Commit: `test: set up playwright against the static export`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: tokens, fonts, content model, dictionaries and the locale layout every story uses.

**⚠️ CRITICAL**: no user story work starts before this phase is done.

- [ ] T005 Define design tokens in `src/app/globals.css`: light tokens on `:root` from `brand/prototipo-site.html`, dark tokens on `:root[data-theme="dark"]` from `brand/identidade-visual.html`, the no-JS `prefers-color-scheme: dark` fallback, `@theme inline` mappings (colors, gradient, radii, shadows, font families), `@custom-variant dark`, base styles (`scroll-margin-top`, smooth scroll only under `prefers-reduced-motion: no-preference`, focus-visible ring, and shared hover/pressed/focus state utilities for links and buttons per spec FR-005b). Adjust any token below WCAG AA and record it in `docs/decisions.md` (research R5). Commit: `feat(theme): add light and dark design tokens`
- [ ] T006 [P] Load Sora, IBM Plex Sans and JetBrains Mono with `next/font/google` as CSS variables in `src/app/fonts.ts` (research R8). Commit: `feat(ui): self-host brand fonts with next/font`
- [ ] T007 [P] Create `src/i18n/config.ts` (`Locale`, `locales`, `defaultLocale`, `isLocale`, `htmlLang`, `ogLocale` per data-model.md Locale) and `src/i18n/dictionaries/pt.ts` with all keys of data-model.md Dictionary, copy from the prototype with spec FR-002 changes, plus `getDictionary(locale)` in `src/i18n/dictionaries/index.ts`. Start with `locales = ['pt']`; `en` is added in T021. Commit: `feat(i18n): add locale config and portuguese dictionary`
- [ ] T008 [P] Create `src/content/site.ts` with data-model.md SiteConfig (`contact.whatsappNumber`, `contact.email`, `founder.birthDate`, `founder.photo`, `clientGroups` with data-model.md ClientGroup.id, ClientGroup.name, ClientGroup.logo, ClientGroup.brands, ClientGroup.kind, ClientGroup.wide and Brand.name, Brand.logo), `src/lib/links.ts` (`whatsappHref`, `mailtoHref` per data-model.md Derived values) and `src/lib/age.ts` (`ageOn` per data-model.md Derived values). Commit: `feat(content): add site config, contact links and age helper`
- [ ] T009 Create `src/lib/inline-scripts.ts` with the constant theme pre-paint script (data-model.md Browser state `wr-theme`, research R5) and `src/app/[locale]/layout.tsx`: `<html lang={htmlLang(locale)} data-theme>` with `suppressHydrationWarning` on `<html>` only, font variables, theme script in `<head>`, `generateStaticParams` from `locales`, `dynamicParams = false`, `<body>` with `<main id="main">`; delete the placeholder content from T001. Commit: `feat(layout): add locale root layout with pre-paint theme script`
- [ ] T010 [P] Add `src/components/WrMark.tsx` (WR monogram SVG from the prototype, `aria-hidden`) and `src/components/icons.tsx` (service icons, WhatsApp icon, menu/close, sun/moon; all `aria-hidden focusable="false"`). Commit: `feat(ui): add brand mark and icon set`

**Checkpoint**: `/pt/` builds with the right `lang`, fonts and tokens.

---

## Phase 3: User Story 1 - Understand the offer and get in touch (Priority: P1) 🎯 MVP

**Goal**: the complete Portuguese page with every section and working contact actions.

**Independent Test**: open `/pt/`, read all sections in order and use each contact action (spec US1).

- [ ] T011 [P] [US1] Create `src/components/ContactLinks.tsx` (`WhatsAppLink` and `EmailLink` building hrefs from `src/lib/links.ts`, greeting from the dictionary, `target="_blank" rel="noopener noreferrer"` and a visually hidden "opens in a new tab" text for WhatsApp) and `src/components/SkipLink.tsx`. Commit: `feat(contact): add whatsapp and e-mail link components`
- [ ] T012 [US1] Create `src/components/Header.tsx` (sticky banner, logo link with name "WR Tecnologia", desktop nav to `#services`, `#about`, `#clients`, WhatsApp CTA; slot for language switch and theme toggle) and `src/components/MobileMenu.tsx` (client; contracts/ui.md: `aria-expanded`, `aria-controls="mobile-menu"`, Escape, close on link click and on resize ≥768px, focus return). Commit: `feat(header): add sticky header and mobile menu`
- [ ] T013 [P] [US1] Create `src/components/Hero.tsx` (badge, single `<h1>` with gradient accent, subtitle, WhatsApp and e-mail CTAs, three stats) per spec US1 2. Commit: `feat(hero): add hero section`
- [ ] T014 [P] [US1] Create `src/components/Services.tsx` (`#services`, `<h2>`, four `<h3>` cards with icons; FR-004, FR-005a layout). Commit: `feat(services): add services section`
- [ ] T015 [P] [US1] Create `src/components/About.tsx` (`#about`, name `<h2>`, role, bio paragraphs with build-time age from `ageOn`, tech tags, GitHub link) and `src/components/FounderPlaceholder.tsx` (WR mark on the gradient, `data-testid="founder-placeholder"`, `aria-hidden`); render `next/image` when data-model.md SiteConfig.founder.photo is set. Commit: `feat(about): add founder section with photo placeholder`
- [ ] T016 [P] [US1] Create `src/components/Clients.tsx` (`#clients`, five groups as a list with `data-testid="client-<id>"`, ClientGroup.logo / Brand.logo from data-model.md with text fallback, Ticto `platform` card, Invisto `wide`; FR-005, FR-005a, FR-019). Commit: `feat(clients): add clients section with logo fallback`
- [ ] T017 [P] [US1] Create `src/components/FinalCta.tsx` (`#contact`, title, subtitle, WhatsApp action, e-mail address link) and `src/components/Footer.tsx` with `src/components/LiveYear.tsx` (client; build-time year, refreshed on mount, `data-testid="year"`). Commit: `feat(footer): add final call to action and footer`
- [ ] T018 [US1] Compose the page in `src/app/[locale]/page.tsx` (SkipLink, Header, Hero, Services, About, Clients, FinalCta, Footer; sections with `aria-labelledby`). Commit: `feat(page): compose the landing page`
- [ ] T019 [US1] Write `tests/e2e/home.spec.ts` (section order, hero copy and stats, four services, five client cards, about copy, no prototype note text, single h1) and `tests/e2e/contact.spec.ts` (all WhatsApp hrefs with number and encoded greeting, `target`/`rel`, mailto hrefs). Commit: `test(home): cover sections and contact actions`
- [ ] T020 [US1] Write `tests/e2e/layout.spec.ts` (320px and 1280px no horizontal scroll, mobile menu open/close/Escape/link-close and `aria-expanded`, anchor targets not under the header, every `<img>` loaded) and `tests/e2e/a11y.spec.ts` with `@axe-core/playwright` (tags `wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) for `/pt/` in the light theme. Commit: `test(a11y): cover layout, mobile menu and axe checks`

**Checkpoint**: MVP — the Portuguese page is complete, tested and accessible. The header gains the language switch in US2 and the theme toggle in US3 (FR-003 is fully met after both).

---

## Phase 4: User Story 2 - Read the site in English (Priority: P2)

**Goal**: `/en/`, the root redirect and the language switch.

**Independent Test**: spec US2 scenarios 1–5.

- [ ] T021 [US2] Add `src/i18n/dictionaries/en.ts` (`satisfies Dictionary`, English copy from the prototype with FR-002 changes, greeting from Clarifications) and add `en` to `locales` in `src/i18n/config.ts`. Commit: `feat(i18n): add english dictionary and /en/ page`
- [ ] T022 [US2] Create `src/components/LanguageSwitch.tsx` (client; two links `/pt/`, `/en/`, `aria-current="page"`, accessible names "Português"/"English", click saves `wr-locale` and appends `location.hash`; research R12) and place it in the header and the mobile menu. Commit: `feat(i18n): add language switch that keeps the section`
- [ ] T023 [US2] Create the root route: `src/app/(root)/layout.tsx` (`lang="pt-BR"`, theme script, fonts, `robots: noindex, follow`) and `src/app/(root)/page.tsx` (redirect script from `src/lib/inline-scripts.ts` per research R4 and data-model.md Browser state `wr-locale`; bilingual links to `/pt/` and `/en/` always in the HTML, copy from data-model.md Dictionary `root` of both locales). Commit: `feat(i18n): redirect the root to the visitor's language`
- [ ] T024 [US2] Write `tests/e2e/i18n.spec.ts` (English copy and section parity, `lang` attributes, root redirect for `en-US`, `pt-BR`, `pt-PT`, `fr-FR`, saved locale wins, JS disabled shows links, switch keeps `#clients` and persists, `aria-current`, no Portuguese strings on `/en/` from a list of dictionary-only strings) and extend `tests/e2e/a11y.spec.ts` to `/en/`. Commit: `test(i18n): cover english page, redirect and switch`

**Checkpoint**: both languages work independently.

---

## Phase 5: User Story 3 - Choose a light or dark appearance (Priority: P3)

**Goal**: theme follows the device, toggle overrides it, no flash, persisted.

**Independent Test**: spec US3 scenarios 1–4.

- [ ] T025 [US3] Create `src/components/ThemeToggle.tsx` (client; flips `data-theme`, saves data-model.md Browser state `wr-theme`, accessible name says the target theme, `aria-pressed` not used — the name carries the state; FR-005b) and place it in the header (both widths). Commit: `feat(theme): add theme toggle`
- [ ] T026 [US3] Write `tests/e2e/theme.spec.ts` (`colorScheme: 'dark'|'light'` emulation sets the initial theme; `data-theme` present before first paint via `page.addInitScript` observer; toggle switches and persists across reload and locale; saved choice beats the device; JS disabled + dark scheme renders dark tokens) and extend `tests/e2e/a11y.spec.ts` to the dark theme on both locales. Commit: `test(theme): cover theme preference, toggle and contrast`

---

## Phase 6: User Story 4 - Trust the founder (Priority: P3)

**Goal**: live age, GitHub link and placeholder behavior.

**Independent Test**: spec US4 scenarios 1–4.

- [ ] T027 [US4] Create `src/components/LiveAge.tsx` (client; renders the build-time `ageOn` value, recomputes on mount from data-model.md SiteConfig.founder.birthDate, `data-testid="founder-age"`) and use it inside the dictionary's `about.bio1` rendering in `src/components/About.tsx`. Commit: `feat(about): compute the founder's age in the browser`
- [ ] T028 [US4] Write `tests/e2e/about.spec.ts` (`page.clock.setFixedTime` on 2026-12-18 → 29, 2027-07-27 → 29, 2027-07-28 → 30; role text in both locales; tags; GitHub link `target`/`rel`; placeholder visible and hidden from the accessibility tree) and a unit-style test of `ageOn` in the same file via `test.describe` without a page. Commit: `test(about): cover live age and founder details`

---

## Phase 7: User Story 5 - Share the site and find it in search (Priority: P3)

**Goal**: metadata, previews, sitemap, robots, 404, icons.

**Independent Test**: spec US5 scenarios 1–3 and contracts/routes.md.

- [ ] T029 [US5] Add `generateMetadata` to `src/app/[locale]/layout.tsx` (`metadataBase`, title, description, canonical, `languages` pt/en/x-default, Open Graph and Twitter fields per contracts/routes.md; FR-020, FR-020a). Commit: `feat(seo): add per-locale metadata, canonical and hreflang`
- [ ] T030 [P] [US5] Add `src/app/[locale]/opengraph-image.tsx` (`ImageResponse`, 1200×630, logo + headline per locale, `generateStaticParams`, alt from `meta.ogAlt`) with `src/assets/fonts/Sora-Bold.ttf` and `src/assets/fonts/OFL.txt`; fall back to committed PNGs in `public/og/` if static export cannot render it (research R7). Commit: `feat(seo): generate per-locale open graph images`
- [ ] T031 [P] [US5] Add `src/app/sitemap.ts` and `src/app/robots.ts` (`dynamic = 'force-static'`, contracts/routes.md). Commit: `feat(seo): add sitemap and robots`
- [ ] T032 [P] [US5] Add `src/app/global-not-found.tsx` (bilingual 404 from data-model.md Dictionary `notFound` of both locales, own `<html lang="pt-BR">`, theme script, `noindex`; research R3 fallbacks) and verify `out/404.html` exists. Commit: `feat(seo): add bilingual 404 page`
- [ ] T033 [P] [US5] Add `src/app/icon.png` and `src/app/apple-icon.png` (resized from `brand/wr-icon-512.png`, 32/180 px or Next defaults). Commit: `feat(seo): add favicon and app icons`
- [ ] T034 [US5] Write `tests/e2e/seo.spec.ts` (title ≤ 60 and description ≤ 160 per locale, canonical, hreflang trio, og tags with absolute image URL that returns a 1200×630 PNG, root `noindex`, sitemap URLs and alternates, robots content, unknown URL → 404 page with both links and `noindex`). Commit: `test(seo): cover metadata, sitemap, robots and 404`

---

## Phase 8: Polish & Cross-Cutting Concerns

- [ ] T035 Write `tests/e2e/privacy.spec.ts` (record all requests on both locales and the root: only `localhost:3000`; `context.cookies()` empty; external links have `rel="noopener noreferrer"`). Commit: `test(privacy): assert no third-party requests or cookies`
- [ ] T036 Add Lighthouse CI: `lighthouserc.json` (`staticDistDir: ./out`, URLs `/pt/` and `/en/`, mobile preset, `minScore 0.95` for performance, accessibility, best-practices, seo), script `lhci`, and a `lighthouse` job in `.github/workflows/ci.yml` that builds and runs it; remove the "app exists" guard from the `checks` job and add the `typecheck` step order lint → typecheck → build → test. Commit: `ci: add lighthouse ci gate and run the full pipeline`
- [ ] T037 [P] Write `README.md` (what it is, architecture diagram in Mermaid, how to run and test, project structure, links to constitution, spec and decisions). Commit: `docs: add readme`
- [ ] T038 [P] Record the feature's technical decisions in `docs/decisions.md` (TypeScript 6 downgrade, two root layouts, global-not-found, inline scripts and CSP note for feature 002, token contrast adjustments, `serve` for tests) and update `docs/open-questions.md`. Commit: `docs: record landing page decisions`
- [ ] T039 Run quickstart.md validation (all commands, manual checks that can be automated locally), fix anything found, and mark tasks complete in this file. Commit: `chore: validate quickstart and close 001 tasks`

---

## Dependencies & Execution Order

- Setup (T001–T004) → Foundational (T005–T010) → user stories.
- US1 (T011–T020) is the MVP and must land before the others: US2–US5 attach to its header and page.
- After US1: US2, US3, US4 and US5 are independent of each other (different files), except that
  US2's T023 and US5's T032 both create root-level HTML shells that reuse the theme script.
- Polish (T035–T039) after all stories.

## Parallel Opportunities

- Setup: T002 and T003 after T001.
- Foundational: T006, T007, T008, T010 in parallel after T005; T009 after T006–T008.
- US1: T013–T017 in parallel after T011–T012; T018 after them; tests T019, T020 last.
- US5: T030–T033 in parallel after T029.
- Polish: T037 and T038 in parallel.

## Implementation Strategy

1. MVP: Phases 1–3 give a complete, tested Portuguese page.
2. Then US2 (English + redirect), US3 (themes), US4 (live age), US5 (SEO), each leaving the suite green.
3. Polish adds the Lighthouse gate, README and decisions. The feature ships in a single PR to `main`
   after a blind review.
