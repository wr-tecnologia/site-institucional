# Implementation Plan: Institutional Landing Page

**Branch**: `001-landing-page` | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

## Summary

A bilingual (pt/en) one-page site for WR Tecnologia, exported as static files. Next.js App Router renders
`/pt/` and `/en/` from typed dictionaries at build time. The root `/` redirects in the browser to the
saved or browser language. Light and dark themes come from CSS custom-property tokens, set by an inline
pre-paint script. Values that change over time (founder's age, © year) are rendered at build time and
refreshed by tiny client components. Metadata, sitemap and robots come from Next's file conventions;
per-locale Open Graph images are generated once by a script into `public/og/`. Quality is enforced by Playwright smoke tests, axe accessibility checks and
Lighthouse CI.

## Technical Context

**Language/Version**: TypeScript 6.0.3 (latest version supported by typescript-eslint; see research R1),
Node 24 LTS (CI), Node ≥ 22 locally

**Primary Dependencies**: Next.js 16.5, React 19.3, Tailwind CSS 4.3. Dev only: ESLint 10 +
eslint-config-next, Prettier 3 + prettier-plugin-tailwindcss, Playwright 1.66, @axe-core/playwright,
@lhci/cli, serve

**Storage**: none on the server. Browser `localStorage` keys `wr-locale` and `wr-theme` only

**Testing**: Playwright (E2E smoke against the static export) + @axe-core/playwright; Lighthouse CI in
GitHub Actions

**Target Platform**: static files (`out/`) served by any static host (S3 + CloudFront in feature 002);
evergreen browsers, mobile first

**Project Type**: static website (single Next.js project)

**Performance Goals**: Lighthouse ≥ 95 in all four categories (mobile preset); LCP < 2.5 s on mid-range
4G; CLS < 0.1

**Constraints**: `output: 'export'` (no server runtime, middleware, API routes or server actions);
`trailingSlash: true`; `images.unoptimized: true`; no third-party requests at runtime; no cookies;
WCAG 2.2 AA in both themes

**Scale/Scope**: 2 locale pages + root redirect + 404; 7 sections; ~15 components; 2 dictionaries

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|---|---|---|
| I. Bilingual parity | `/pt/`, `/en/` from typed dictionaries with identical keys (type error if a key is missing); `<html lang>` per locale; hreflang; browser redirect at `/`; `localStorage` persistence | PASS |
| II. Static export only | `output: 'export'`; no middleware/API/server actions; age, year, theme and redirect run in the browser with build-time fallback | PASS |
| III. Measured quality | Lighthouse CI ≥ 0.95 assertions; axe WCAG 2.2 AA in both themes; 320px test; reduced-motion CSS | PASS |
| IV. Brand fidelity | Tokens in `globals.css` from brand files; light + dark; toggle; `next/font` self-hosted | PASS |
| V. Privacy & security | No analytics/cookies/third-party scripts; test asserts zero third-party requests; `rel="noopener noreferrer"` | PASS |
| VI. Tested & simple | Scripts lint/typecheck/build/test; no runtime deps beyond Next/React; dev deps justified in research | PASS |
| Constraints | trailingSlash, unoptimized images, sitemap/robots/404/canonical; no Docker; no AWS changes | PASS |
| Workflow | Spec → clarify → plan → checklist → tasks → analyze → blind review → implement → PR | PASS |

Re-check after Phase 1 design: PASS. One recorded deviation: TypeScript 6.0.3 instead of 7.1 (constitution
VI allows a downgrade with a recorded reason; see research R1 and `docs/decisions.md`).

## Project Structure

### Documentation (this feature)

```text
specs/001-landing-page/
├── spec.md
├── plan.md              # This file
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   ├── routes.md        # public URLs and files produced by the build
│   └── ui.md            # DOM/accessibility contract the tests rely on
├── checklists/
└── tasks.md             # /speckit-tasks
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── (root)/
│   │   ├── layout.tsx           # <html lang="pt-BR">, theme script, noindex
│   │   └── page.tsx             # "/": redirect script + links to /pt/ and /en/
│   ├── [locale]/
│   │   ├── layout.tsx           # <html lang=pt-BR|en>, fonts, theme script, generateMetadata
│   │   └── page.tsx             # the one-page site (header, main, footer)
│   ├── global-not-found.tsx     # bilingual 404 → out/404.html
│   ├── globals.css              # Tailwind v4 + design tokens (light/dark)
│   ├── icon.png
│   ├── apple-icon.png
│   ├── robots.ts
│   └── sitemap.ts
├── components/
│   ├── Header.tsx  MobileMenu.tsx  LanguageSwitch.tsx  ThemeToggle.tsx
│   ├── Hero.tsx  Services.tsx  About.tsx  Clients.tsx  FinalCta.tsx  Footer.tsx
│   ├── LiveAge.tsx  LiveYear.tsx  FounderPlaceholder.tsx  SkipLink.tsx
│   ├── WrMark.tsx  icons.tsx    # inline SVG logo and service/WhatsApp icons
│   └── ContactLinks.tsx         # WhatsApp/e-mail anchors built from site config
├── content/
│   ├── site.ts                  # contact info, founder, client groups, services (language-neutral)
│   └── clients/                 # (future) logo files referenced by site.ts
├── i18n/
│   ├── config.ts                # locales, default locale, isLocale()
│   └── dictionaries/
│       ├── pt.ts                # source of the Dictionary type
│       └── en.ts                # `satisfies Dictionary`
├── lib/
│   ├── age.ts                   # ageOn(birth, date)
│   ├── links.ts                 # whatsappHref(text), mailtoHref()
│   └── inline-scripts.ts        # constant theme and redirect scripts
└── assets/fonts/                # Sora-Bold.ttf + OFL.txt (OG image only)

scripts/
└── generate-og.tsx              # npm run og → public/og/{pt,en}.png

public/
├── og/                          # committed OG images
└── clients/  founder/           # image files, added later by the owner

tests/
└── e2e/
    ├── home.spec.ts  contact.spec.ts  layout.spec.ts  a11y.spec.ts  i18n.spec.ts
    ├── theme.spec.ts  about.spec.ts  seo.spec.ts  privacy.spec.ts
    └── helpers.ts

eslint.config.mjs  prettier.config.mjs  postcss.config.mjs  next.config.ts  tsconfig.json
playwright.config.ts  serve.json  lighthouserc.json  .nvmrc  .gitignore  README.md
```

**Structure Decision**: single Next.js project with `src/`. Two root layouts through the `(root)` route
group and the `[locale]` segment, so each page gets the right `<html lang>` (research R2). Content is
split into language-neutral data (`content/site.ts`) and per-locale copy (`i18n/dictionaries`), so
adding a photo or logo touches only `site.ts` and `public/`.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| TypeScript 6.0.3 instead of latest 7.1 | typescript-eslint and eslint-config-next support `<6.1.0` only | TS 7 breaks linting, which the constitution requires on every PR |
