# WR Tecnologia — institutional website

One-page website for [WR Tecnologia](https://wrtecnologia.app), a custom software studio from João
Pessoa, Brazil. It exists in Portuguese and English, has dark and light themes that start in the visitor's device mode, and is exported as
plain static files: no server, no database, no tracking.

- **Stack:** Next.js 16 (App Router, `output: 'export'`), React 19, TypeScript, Tailwind CSS 4.
- **Quality gates in CI:** ESLint + Prettier, type check, Playwright end-to-end tests with axe
  (WCAG 2.2 AA), and Lighthouse CI (mobile, 95+ in every category).
- **Process:** every change follows [Spec Kit](https://github.com/github/spec-kit): spec → plan →
  tasks → implementation, each reviewed before code, and merged through a pull request.

## Architecture

```mermaid
flowchart LR
    subgraph build["npm run build (static export)"]
        dict["src/i18n/dictionaries<br/>pt.ts · en.ts"] --> pages
        content["src/content/site.ts<br/>contact, founder, clients"] --> pages
        pages["src/app<br/>[locale] · (root) · 404<br/>sitemap · robots · icons"]
    end
    pages --> out["out/<br/>/ · /pt/ · /en/ · 404.html<br/>sitemap.xml · robots.txt · og/*.png"]
    out --> cdn["Static hosting + CDN<br/>(feature 002)"]
    cdn --> visitor((Visitor))
    visitor -- "/ → saved or browser language" --> cdn
```

- **Two root layouts.** `src/app/[locale]/` renders `/pt/` and `/en/`, each with its own
  `<html lang>`. `src/app/(root)/` renders `/`, a non-indexed page whose inline script sends the
  visitor to the saved language, else the browser language, else Portuguese. Without JavaScript it
  shows a link to each language.
- **Dark and light, starting in the visitor's mode.** Colors are CSS custom properties in
  `src/app/globals.css`. An inline script in `<head>` sets `data-theme` before the first paint from
  the saved button choice, else the device preference, follows device changes until the button is
  used, and keeps `theme-color` and `color-scheme` in sync. Without JavaScript the site is dark.
- **Scroll reveals.** Blocks below the hero fade and rise in once as they scroll into view, using
  [Motion](https://motion.dev) (`LazyMotion` + `domAnimation`) through `src/components/motion/Reveal.tsx`.
  Until Motion hydrates (no JavaScript, slow or failed scripts), when printing and for reduced
  motion, CSS shows them in their final state.
- **Values that change with time** (founder age, footer year) are computed at build time and
  updated in the browser.
- **Open Graph images** are generated once by `npm run og` and committed to `public/og/`.

Technical decisions, with context and alternatives, are in [`docs/decisions.md`](docs/decisions.md).

## Running locally

Requires Node.js 22 or newer (`.nvmrc` pins the version used in CI).

```bash
npm install
npm run dev          # http://localhost:3000/pt/
```

| Command             | What it does                                                    |
| ------------------- | --------------------------------------------------------------- |
| `npm run lint`      | ESLint and Prettier check                                       |
| `npm run format`    | Format every file with Prettier                                 |
| `npm run typecheck` | TypeScript, no emit                                             |
| `npm run build`     | Static export to `out/`                                         |
| `npm run test:e2e`  | Playwright tests against `out/` served on port 3001             |
| `npm test`          | Build, then unit and Playwright tests                           |
| `npm run lhci`      | Lighthouse CI against `out/` (run `npm run build` first)        |
| `npm run og`        | Regenerate `public/og/pt.png` and `public/og/en.png`            |
| `npm run test:unit` | Node unit tests (client logos, founder photo, colours, serve headers) |
| `npm run check-site -- <url>` | Check a served copy of the site (statuses, redirects, headers) |
| `npm run serve-headers` | Rewrite `serve.json` from the headers in `scripts/serve-headers.mjs` |

The first Playwright run needs a browser: `npx playwright install chromium`.

## Project structure

```text
src/
  app/
    [locale]/        /pt/ and /en/ (layout with metadata, page)
    (root)/          / language redirect page
    global-not-found.tsx   bilingual 404
    globals.css      theme tokens and base styles
    sitemap.ts · robots.ts · icon.png · apple-icon.png
  components/        Header, Hero (+ HeroVisual), Services, Solutions (Juntos), About, Clients
                     (+ LogoMarquee), FinalCta, Footer, toggles
  content/site.ts    language-neutral data: contact, founder, client logos
  i18n/              locales, dictionary type, pt and en dictionaries
  lib/               links, age, inline scripts
scripts/generate-og.tsx    Open Graph image generator
tests/e2e/           Playwright + axe tests
specs/               Spec Kit artifacts per feature
brand/               prototype and brand guide (visual reference)
```

## Changing content

- **Copy:** edit `src/i18n/dictionaries/pt.ts` and `en.ts`. Both must have the same keys (the
  `Dictionary` type enforces it). After changing the headline, run `npm run og`.
- **Founder photo:** run `npm run photo:founder -- <path to the photo>`. It crops to the frame
  (380:440), writes `public/founder/wesley.webp` as WebP without metadata and fails above 100 KB.
  `founder.photo` in `src/content/site.ts` points to it (set it to `null` for the branded
  placeholder). Browsers cache files in `public/` for a day, so a new photo under the same name can
  take up to a day to show for returning visitors; use a new file name to change it at once.
- **Client logos:** put the file (SVG with shapes only, or WebP with transparency, at most 12 KB)
  in `public/clients/` and add or edit its entry in `clientLogos` in `src/content/site.ts`: `logo`
  (path), `width`/`height` (the file's intrinsic size, for the aspect ratio), `displayHeight`
  (30–54 px from 768 px wide, 0.75× below, tuned so logos look the same size) and `country: 'us'`
  for the US tag. `logo: null` shows the name as text in the same colour. Sources and colour
  treatment: decisions 036 and 037.
- **Contact:** WhatsApp number and e-mail are in `src/content/site.ts`; the WhatsApp greeting is
  `whatsappGreeting` in each dictionary.

## Project documents

- [Constitution](.specify/memory/constitution.md): the rules every feature follows.
- [Feature 001 spec](specs/001-landing-page/spec.md), [plan](specs/001-landing-page/plan.md) and
  [tasks](specs/001-landing-page/tasks.md).
- [Decisions](docs/decisions.md) and [open questions](docs/open-questions.md).

## Deployment

```text
merge to main → CI (lint, types, unit, e2e + axe, Lighthouse) → deploy job
  → aws s3 sync out/ → CloudFront invalidation → live site check
```

- The AWS infrastructure (private S3 bucket, CloudFront with the URL function and security headers,
  ACM certificate, OIDC deploy role, Cloudflare DNS) lives in a separate Terraform repository,
  [`wr-tecnologia/wr-infra`](https://github.com/wr-tecnologia/wr-infra). This repository only ships
  the files.
- Every merge to `main` publishes the exact build the tests checked. The deploy job signs in to AWS
  with GitHub OIDC (no stored keys), syncs `out/` with cache headers per file type, refreshes the
  CDN and checks the live site.
- Until the `production` environment variables exist, the deploy job is skipped with a notice and
  CI stays green.
- **Rollback:** Actions → CI → Run workflow, with `ref` set to an earlier commit SHA of `main`.
- [`docs/deploy.md`](docs/deploy.md) (Portuguese) lists the variables, what wr-infra must provide,
  rollback and troubleshooting.
- The local test server sends the same security headers as production (`serve.json` is generated by
  `scripts/serve-headers.mjs`), so the content security policy is enforced in every Playwright test.
