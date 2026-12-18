# WR Tecnologia — institutional website

One-page website for [WR Tecnologia](https://wrtecnologia.app), a custom software studio from João
Pessoa, Brazil. It exists in Portuguese and English, has light and dark themes, and is exported as
plain static files: no server, no database, no tracking.

- **Stack:** Next.js 16 (App Router, `output: 'export'`), React 19, TypeScript, Tailwind CSS 4.
- **Quality gates in CI:** ESLint + Prettier, type check, Playwright end-to-end tests with axe
  (WCAG 2.2 AA, both themes), and Lighthouse CI (mobile, 95+ in every category).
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
- **Themes without a flash.** An inline script in `<head>` sets `data-theme` before the first
  paint, from the saved choice or the device preference. Colors are CSS custom properties in
  `src/app/globals.css`; without JavaScript the `prefers-color-scheme` media query applies the
  same tokens.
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
| `npm test`          | Build, then the Playwright tests                                |
| `npm run lhci`      | Lighthouse CI against `out/` (run `npm run build` first)        |
| `npm run og`        | Regenerate `public/og/pt.png` and `public/og/en.png`            |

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
  components/        Header, Hero, Services, About, Clients, FinalCta, Footer, toggles
  content/site.ts    language-neutral data: contact, founder, client groups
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
- **Founder photo:** put the image in `public/founder/` (for example `public/founder/wesley.webp`)
  and set `founder.photo: '/founder/wesley.webp'` in `src/content/site.ts`. Until then a branded placeholder is shown.
- **Client logos:** put each file in `public/clients/` and set `logo` on the group or brand in
  `src/content/site.ts`. `logoTile: 'light' | 'dark'` picks the tile behind the logo, and
  `logoReplacesName: true` is for wordmarks that already contain the name. Until a logo exists, the
  name is shown as text.
- **Contact:** WhatsApp number and e-mail are in `src/content/site.ts`; the WhatsApp greeting is
  `whatsappGreeting` in each dictionary.

## Project documents

- [Constitution](.specify/memory/constitution.md): the rules every feature follows.
- [Feature 001 spec](specs/001-landing-page/spec.md), [plan](specs/001-landing-page/plan.md) and
  [tasks](specs/001-landing-page/tasks.md).
- [Decisions](docs/decisions.md) and [open questions](docs/open-questions.md).

Deployment to AWS (S3 + CloudFront, DNS on Cloudflare) is feature 002.
