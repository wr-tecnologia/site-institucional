<!--
Sync Impact Report — 4.0.1 (feature 019)
- Wording: Technology and Infrastructure Constraints — the AWS infrastructure is managed with
  Terraform in `wr-tecnologia/wr-infra`; infrastructure changes go there. No rule changed meaning.
- PATCH.
- Docs: docs/decisions.md (049), docs/deploy.md, README.
-->
<!--
Sync Impact Report — 4.0.0 (feature 016)
- Redefined: IV. Brand Fidelity — the initial theme follows the visitor's device (light or dark),
  dark is the fallback (no preference, no JavaScript), and the header button choice persists and
  wins (was: dark by default on any device). Both themes stay: the open question is resolved.
  Client logos and country flags are content assets, exempt from "no ad-hoc colors".
- Updated: VI (smoke tests cover the device-driven theme, dark without JS and the saved choice).
- MAJOR because a MUST was redefined.
- Templates (`.specify/templates/*`): checked, no theme references, no change.
- Docs: docs/decisions.md (046), README.
-->
<!--
Sync Impact Report — 3.0.0 (feature 015)
- Redefined: IV. Brand Fidelity — dark theme by default plus an optional light theme chosen with a
  header button and remembered in localStorage (was: single dark theme).
- Updated: III (contrast and axe in both themes), VI (smoke tests cover the dark default and the
  theme toggle).
- MAJOR because a MUST was redefined.
- Templates (`.specify/templates/*`): checked, no theme references, no change.
- Docs: docs/decisions.md (045), README, .github/pull_request_template.md.
-->
<!--
Sync Impact Report — 2.1.0 (feature 013)
- Updated: IV. Brand Fidelity — brand gradient is now petroleum green `#2F5F61 → #3F7F75`
  (the brand guide changed from purple). The principle itself is unchanged.
- MINOR: a value inside a principle changes; no principle is removed or redefined.
- Templates (`.specify/templates/*`): checked, no colour references, no change.
- Docs: docs/decisions.md (043), brand/ reference files.
-->
<!--
Sync Impact Report — 2.0.0 (feature 012)
- Redefined: IV. Brand Fidelity — single dark theme instead of light + dark with a toggle.
- Updated: II (theme no longer computed at visit time), III (contrast and axe for one theme),
  VI (smoke tests cover the single dark theme instead of the toggle).
- MAJOR because a MUST was redefined and a required smoke test removed.
- Templates (`.specify/templates/*`): checked, no theme references, no change.
- Docs: README, .github/pull_request_template.md, docs/decisions.md (042).
-->
# WR Tecnologia Institutional Site Constitution

## Core Principles

### I. Bilingual Parity

- Every piece of user-facing content MUST exist in Portuguese (pt) and English (en), with the same
  sections, in the same order, carrying the same meaning.
- Each locale MUST have its own URL (`/pt`, `/en`) with its own `lang` attribute, metadata,
  Open Graph data and `hreflang` alternates.
- The root URL (`/`) is a static page that sends the visitor, in the browser, to the saved locale
  (`localStorage`), else to the locale matching the browser language, else to `pt`. Without
  JavaScript it shows plain links to `/pt` and `/en`.
- The visitor MUST be able to switch locale manually, and the choice MUST persist across visits in
  `localStorage` (no cookies).
- Content lives in per-locale dictionary files; hard-coded user-facing strings in components are
  not allowed.

Rationale: visitors are companies in Brazil and abroad; each language needs its own indexable page.

### II. Static Export Only

- The site MUST build with `output: 'export'` into plain HTML, CSS, JS and assets.
- No server runtime, API routes, database, server actions or middleware that requires a server.
- Anything that must be computed at visit time (e.g. the founder's age, current year, locale
  redirect) MUST run in the browser. The HTML MUST carry a correct build-time value or
  fallback first, which the script then updates, so the page is complete without JavaScript.

Rationale: the site is hosted as static files on S3 + CloudFront; there is no server to run code.

### III. Measured Quality

- Lighthouse scores MUST be 95 or higher for Performance, Accessibility, Best Practices and SEO on
  both locales, with the mobile preset, measured in CI against the static build on every PR.
- Accessibility MUST meet WCAG 2.2 AA: text contrast in both themes, full keyboard navigation,
  visible focus, semantic landmarks and headings, alt text, and respect for
  `prefers-reduced-motion`. Automated accessibility checks (axe) run in the Playwright suite,
  in both themes.
- Layout MUST be mobile first and work from 320px wide to large desktop without horizontal scroll.
  The prototype in `brand/prototipo-site.html` is the visual and content reference, not a fixed
  pixel layout.

Rationale: the site is a portfolio piece; quality must be verifiable, not claimed.

### IV. Brand Fidelity

- Colors, gradients and typography MUST come from design tokens derived from
  `brand/identidade-visual.html` (gradient `#2F5F61 → #3F7F75`, Sora, JetBrains Mono,
  IBM Plex Sans). No ad-hoc colors in components. Content assets (client logos, country flags)
  keep their own colours as files in `public/`.
- The site MUST offer a dark and a light theme from the same tokens. The initial theme follows the
  visitor's device preference; dark is the fallback when there is no preference or no
  JavaScript. A header button switches themes; the choice is remembered in `localStorage` and
  wins over the device. The theme is applied before the first paint and the browser is told the
  active scheme (`color-scheme` and `theme-color`).
- Fonts MUST be self-hosted through `next/font`; no runtime requests to third-party font CDNs.

Rationale: one source of truth for the brand; starting in the visitor's own mode is the most comfortable, and the button keeps the choice in their hands.

### V. Privacy and Security by Default

- No analytics, tracking pixels, cookies or third-party scripts.
- No secrets, keys or `.env` files in the repository. Deploy credentials use short-lived OIDC
  roles, never long-lived keys.
- External links that open a new tab MUST use `rel="noopener noreferrer"`.

Rationale: there is no consent mechanism, so nothing that needs consent ships.

### VI. Tested and Simple

- Every change MUST pass `npm run lint`, `npm run typecheck`, `npm run build` (static export) and
  `npm test` (Playwright) locally and in CI before merge.
- Smoke tests MUST cover, at minimum: both locales render their sections, the root redirect, the
  locale switch, the initial theme from the device setting (dark without JavaScript), the theme
  toggle and its saved choice, and the contact links.
- Prefer the platform and the framework over extra dependencies. Every new dependency needs a
  reason recorded in `docs/decisions.md`.
- Dependencies use the latest stable versions; a downgrade is allowed only with a recorded reason.

Rationale: a small static site should stay small and easy to explain in an interview.

## Technology and Infrastructure Constraints

- Stack: Next.js (App Router) with TypeScript, Tailwind CSS, `next/font`, ESLint, Playwright.
  Latest stable versions at the time of each feature.
- Hosting: private S3 bucket behind CloudFront (OAC, HTTPS via ACM); DNS stays on Cloudflare in
  DNS-only mode; deploy from GitHub Actions with OIDC. The infrastructure is managed with Terraform
  in the `wr-tecnologia/wr-infra` repository; this repository only ships the built files.
- Images use `next/image` with `images.unoptimized` (required by static export) and are
  pre-optimized in the repository.
- Every locale page ships canonical URL, `hreflang` alternates and Open Graph image; the build
  produces `sitemap.xml`, `robots.txt` and a 404 page. URLs use a trailing slash (`/pt/`).
- CloudFront serves security headers through a response headers policy (HSTS, CSP, X-Content-Type-
  Options, Referrer-Policy, frame protection). A CloudFront Function only normalizes URLs (folder
  index, trailing slash, canonical host); it holds no business logic.
- No Docker: there is no server to package (recorded in `docs/decisions.md`).
- The agent MUST NOT create or change AWS resources, DNS records, secrets or real `.env` files.
  Infrastructure changes go to the `wr-infra` repository and are applied by the maintainer.

## Development Workflow and Quality Gates

- Spec-Driven Development with Spec Kit: specify → clarify → plan → checklist → tasks → analyze →
  implement. No application code without an approved spec, plan and tasks.
- Before implementation, the spec, plan and tasks MUST pass an independent (blind) review, and
  `analyze` MUST report no CRITICAL or HIGH issues.
- Every change starts from an up-to-date `main` in its own branch and lands through a pull request
  using `.github/pull_request_template.md`, with green CI, an independent review, and squash merge.
  No direct pushes or force pushes to `main`.
- Conventional Commits in English, one commit per task. Commit messages and PR descriptions carry
  no AI attribution.
- Code, commits, README and specs are in English.
- Every relevant technical decision is recorded in `docs/decisions.md` (context, decision,
  alternatives, consequence). Product questions that cannot be answered from existing material go
  to `docs/open-questions.md` instead of being invented; work continues with clear placeholders.

## Governance

- This constitution supersedes other practices in this repository. `CLAUDE.md` and
  `../PADROES.md` provide runtime guidance. Where `../PADROES.md` conflicts with this
  constitution, this constitution and the exceptions recorded in `docs/decisions.md` prevail
  (e.g. no Docker, agent push and squash merge, `/speckit-*` skill names).
- Amendments are made through a pull request that updates this file, explains the change, and
  bumps the version: MAJOR for removed or redefined principles, MINOR for new principles or
  sections, PATCH for wording fixes.
- Every spec, plan and pull request review MUST check compliance with these principles. Any
  deviation MUST be justified in the plan's complexity tracking or in `docs/decisions.md`.

**Version**: 4.0.1 | **Ratified**: 2026-12-18 | **Last Amended**: 2026-12-24
