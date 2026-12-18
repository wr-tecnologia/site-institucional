# WR Tecnologia Institutional Site Constitution

## Core Principles

### I. Bilingual Parity

- Every piece of user-facing content MUST exist in Portuguese (pt) and English (en), with the same
  sections, in the same order, carrying the same meaning.
- Each locale MUST have its own URL (`/pt`, `/en`) with its own `lang` attribute, metadata,
  Open Graph data and `hreflang` alternates.
- The root URL (`/`) MUST send the visitor to the locale that matches the browser language,
  falling back to `pt`. The visitor MUST be able to switch locale manually, and the choice MUST
  persist across visits.
- Content lives in per-locale dictionary files; hard-coded user-facing strings in components are
  not allowed.

Rationale: visitors are companies in Brazil and abroad; each language needs its own indexable page.

### II. Static Export Only

- The site MUST build with `output: 'export'` into plain HTML, CSS, JS and assets.
- No server runtime, API routes, database, server actions or middleware that requires a server.
- Anything that must be computed at visit time (e.g. the founder's age, current year, theme,
  locale redirect) MUST run in the browser and MUST degrade gracefully without JavaScript.

Rationale: the site is hosted as static files on S3 + CloudFront; there is no server to run code.

### III. Measured Quality

- Lighthouse scores MUST be 95 or higher for Performance, Accessibility, Best Practices and SEO on
  both locales, on mobile.
- Accessibility MUST meet WCAG 2.2 AA: text contrast in both themes, full keyboard navigation,
  visible focus, semantic landmarks and headings, alt text, and respect for
  `prefers-reduced-motion`.
- Layout MUST be mobile first and work from 320px wide to large desktop without horizontal scroll.
  The prototype in `brand/prototipo-site.html` is the visual and content reference, not a fixed
  pixel layout.

Rationale: the site is a portfolio piece; quality must be verifiable, not claimed.

### IV. Brand Fidelity

- Colors, gradients and typography MUST come from design tokens derived from
  `brand/identidade-visual.html` (gradient `#7C5CFC → #C13BFF`, Sora, JetBrains Mono,
  IBM Plex Sans). No ad-hoc colors in components.
- The site MUST support a light theme and a dark theme driven by the same tokens. The default
  follows the visitor's system preference, and a toggle lets the visitor override it.
- Fonts MUST be self-hosted through `next/font`; no runtime requests to third-party font CDNs.

Rationale: one source of truth for the brand makes theme changes a token change, not a rewrite.

### V. Privacy and Security by Default

- No analytics, tracking pixels, cookies or third-party scripts.
- No secrets, keys or `.env` files in the repository. Deploy credentials use short-lived OIDC
  roles, never long-lived keys.
- External links that open a new tab MUST use `rel="noopener noreferrer"`.

Rationale: there is no consent mechanism, so nothing that needs consent ships.

### VI. Tested and Simple

- Every change MUST pass lint, type check, static build and Playwright smoke tests locally and in
  CI before merge.
- Smoke tests MUST cover, at minimum: both locales render their sections, the root redirect, the
  locale switch, the theme toggle, and the contact links.
- Prefer the platform and the framework over extra dependencies. Every new dependency needs a
  reason recorded in `docs/decisions.md`.
- Dependencies use the latest stable versions; a downgrade is allowed only with a recorded reason.

Rationale: a small static site should stay small and easy to explain in an interview.

## Technology and Infrastructure Constraints

- Stack: Next.js (App Router) with TypeScript, Tailwind CSS, `next/font`, ESLint, Playwright.
  Latest stable versions at the time of each feature.
- Hosting: private S3 bucket behind CloudFront (OAC, HTTPS via ACM); DNS stays on Cloudflare in
  DNS-only mode; deploy from GitHub Actions with OIDC.
- No Docker: there is no server to package (recorded in `docs/decisions.md`).
- The agent MUST NOT create or change AWS resources, DNS records, secrets or real `.env` files.
  Infrastructure changes are documented for the maintainer to apply.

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
  `../PADROES.md` provide runtime guidance and MUST NOT contradict it.
- Amendments are made through a pull request that updates this file, explains the change, and
  bumps the version: MAJOR for removed or redefined principles, MINOR for new principles or
  sections, PATCH for wording fixes.
- Every spec, plan and pull request review MUST check compliance with these principles. Any
  deviation MUST be justified in the plan's complexity tracking or in `docs/decisions.md`.

**Version**: 1.0.0 | **Ratified**: 2026-12-18 | **Last Amended**: 2026-12-18
