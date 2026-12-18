# Research: Institutional Landing Page

Phase 0 output for [plan.md](./plan.md). Each item: decision, rationale, alternatives considered.

## R1. Versions (checked 2026-12-18 with `npm view`)

- **Decision**: Next.js 16.5.x, React / React DOM 19.3.x, Tailwind CSS 4.3.x (`@tailwindcss/postcss`),
  ESLint 10.x with `eslint-config-next` 16.5.x, Prettier 3.10.x with `prettier-plugin-tailwindcss`,
  Playwright 1.66.x, `@axe-core/playwright` 4.14.x, `@lhci/cli` 0.18.x, `serve` 14.2.x.
  **TypeScript 6.0.3**, not 7.1.
- **Rationale**: the constitution asks for the latest stable versions. TypeScript 7.1 is the latest, but
  `typescript-eslint` and `eslint-config-next` declare `typescript >=4.8.4 <6.1.0` as a peer dependency.
  TS 7 would break linting. 6.0.3 is the newest version inside the supported range. This downgrade is
  recorded in `docs/decisions.md` as the constitution requires.
- **Alternatives**: TS 7.1 with `--legacy-peer-deps` (unsupported, lint may crash); TS 5.x (older than needed).
- **Node**: Next 16 needs Node ≥ 20.9; `@lhci/cli` needs ≥ 22.19. CI uses the latest LTS. Locally,
  Node 22.16 runs everything except Lighthouse CI, which is a CI gate. `.nvmrc` pins `24` (current LTS)
  so contributors can match CI.

## R2. Routing for `/`, `/pt/`, `/en/` with a correct `<html lang>`

- **Decision**: two root layouts, through route groups:
  - `src/app/(root)/layout.tsx` + `src/app/(root)/page.tsx`: the root address (`lang="pt-BR"`, `noindex`),
    with an inline redirect script and plain links that are always present in the HTML.
  - `src/app/[locale]/layout.tsx` + `src/app/[locale]/page.tsx`: the language pages, with
    `generateStaticParams` → `pt`, `en`, `dynamicParams = false`, and `<html lang>` set to `pt-BR` or `en` (`htmlLang(locale)` in `i18n/config.ts`).
- **Rationale**: the root layout owns `<html>`. A single root layout cannot read the `[locale]` param,
  so `lang` would be wrong for one language. Multiple root layouts are supported by the App Router.
- **Alternatives**: a single layout that patches `lang` in a script (wrong without JS, worse for screen
  readers and SEO); middleware-based i18n (needs a server, banned by the constitution).

## R3. 404 page with multiple root layouts

- **Decision**: `src/app/global-not-found.tsx` (the App Router's global not-found file for apps with
  multiple root layouts), enabled with `experimental.globalNotFound: true` (still experimental in Next
  16.5.3), exported to `out/404.html`. Bilingual content, `robots: noindex`. The flag is set in the
  first commit.
- **Rationale**: a `not-found.tsx` needs a single root layout to wrap it; `global-not-found` renders its
  own `<html>`. It is the documented approach for this layout.
- **Fallback**: if static export does not emit `404.html` from it, write `public/404.html` as a
  hand-made static page using the same tokens, and record it in `docs/decisions.md`.

## R4. Root language redirect

- **Decision**: inline script in the root page:
  `localStorage['wr-locale']` → `navigator.languages` (first entry whose base is `pt` or `en`) → `pt`;
  then `location.replace('/<locale>/' + location.hash)`. The page body always shows links to `/pt/` and
  `/en/`, so it works without JavaScript and for crawlers. Wrapped in `try/catch` for blocked storage.
- **Rationale**: decision 011; no server, no cookies; `replace` keeps the back button clean.
- **Alternatives**: `<meta http-equiv="refresh">` (cannot read language); CloudFront Function (rejected in
  decision 011).

## R5. Themes without a flash

- **Decision**: CSS custom properties for every color token. `:root` holds light tokens (from the
  prototype); `:root[data-theme="dark"]` holds dark tokens (from the brand guide). For no-JS visitors,
  `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) { …dark tokens… } }`.
  An inline script in `<head>` (before any paint) sets `data-theme` from `localStorage['wr-theme']`, else
  from `matchMedia('(prefers-color-scheme: dark)')`. Tailwind v4 maps tokens with `@theme inline` and
  no `dark:` variants: components use tokens only, so the no-JS media-query fallback also covers them.
  The same pre-paint script swaps the `no-js` class on `<html>` for `js`, so controls that need
  JavaScript are hidden without it. The toggle is a small client component that flips the attribute and
  saves the choice.
- **Rationale**: one source of truth (constitution IV); the head script runs before first paint, so no
  flash (FR-015); works without JS through the media query.
- **Alternatives**: `next-themes` (extra dependency for ~20 lines of code); `class` strategy (same thing
  with a different selector; `data-theme` reads clearer).
- **Contrast note**: tokens are checked against WCAG AA during implementation with axe. Prototype greys
  that fail (e.g. `#A49CC0` on white) are darkened, and the change is recorded in `docs/decisions.md`.

## R6. Values computed at view time (age, year)

- **Decision**: a pure function `ageOn(birth, date)` in `src/lib/age.ts`, used at build time for the
  HTML fallback and in a client component `<LiveAge>` that recomputes in `useEffect`. Same pattern for
  `<LiveYear>`. `suppressHydrationWarning` is not needed because the first client render uses the same
  build-time value.
- **Rationale**: constitution II (build-time value first, then the script updates it).

## R7. Metadata, Open Graph, sitemap, robots, icons

- **Decision**:
  - `generateMetadata` in `[locale]/layout.tsx`: title, description, `metadataBase`
    (`https://wrtecnologia.app`), `alternates.canonical`, `alternates.languages` (`pt`, `en`,
    `x-default` → `/pt/`), `openGraph` (locale `pt_BR` / `en_US`).
  - Open Graph images: a script (`scripts/generate-og.tsx`, `npm run og`) renders one 1200×630 PNG per
    locale with `ImageResponse` from `next/og` into `public/og/<locale>.png`, which is committed. Fonts:
    Sora Bold TTF under `src/assets/fonts/` (SIL Open Font License, license file included). A dynamic
    `opengraph-image.tsx` was rejected: under static export it is emitted without a `.png` extension,
    so S3 and `serve` would send it with the wrong content type.
  - `src/app/sitemap.ts` and `src/app/robots.ts` with `export const dynamic = 'force-static'`.
  - `src/app/icon.png` and `src/app/apple-icon.png` from `brand/wr-icon-512.png`.
- **Rationale**: native Metadata API; no extra packages (`next-sitemap` is unnecessary with `sitemap.ts`).
- **Alternatives**: `opengraph-image.tsx` (content-type risk above); hand-drawn PNGs (would drift from
  the copy).

## R8. Fonts

- **Decision**: `next/font/google` for Sora (variable font), IBM Plex Sans (400, 600) and JetBrains Mono
  (400, 700, `preload: false` because it is only used for small labels), Latin subset,
  `display: swap`, exposed as CSS variables. Fewer files keep mobile performance at 95+. Fonts are downloaded at build and
  self-hosted in `out/`.
- **Rationale**: constitution IV (no runtime requests to font CDNs) and FR-028.

## R9. Images and placeholders

- **Decision**: `next/image` with `images.unoptimized: true` (required by static export). Source images
  are resized and compressed before commit (WebP/PNG). Founder photo: `src/content/site.ts` holds
  `founder.photo: string | null`; `null` renders a `<FounderPlaceholder>` (WR mark on the brand
  gradient, `aria-hidden`). Client logos: `logo?: string` per group or brand; absent → styled name text.
  A Playwright test checks that every rendered `<img>` loads (`naturalWidth > 0`).
- **Rationale**: FR-018, FR-019, SC-008: swapping is "add file + set one field".

## R10. Contact links

- **Decision**: `src/content/site.ts` is the single source for phone, e-mail, GitHub and domain
  (FR-010). WhatsApp href: `https://wa.me/5583991784922?text=<encodeURIComponent(greeting)>`; greeting
  comes from the locale dictionary. External links: `target="_blank" rel="noopener noreferrer"`.

## R11. Mobile navigation

- **Decision**: client component `<MobileMenu>`: a `<button aria-expanded aria-controls>` toggling a
  panel; closes on Escape, on link click and on resize past 768px; focus returns to the button. Shown
  below `md` (768px). Desktop shows the inline nav.
- **Alternatives**: `<details>`/`<summary>` (no JS, but cannot close on link click or Escape reliably and
  announces poorly as a menu).

## R12. Language switch

- **Decision**: two plain links (`/pt/`, `/en/`) with `aria-current="page"` on the current one, plus a
  client click handler that saves `wr-locale` and appends `location.hash`. Without JS, the links still
  work (without keeping the section).

## R13. Testing and quality gates

- **Decision**:
  - Playwright runs against the exported site served by `serve` on port 3001 (3000 stays free for
    `next dev`) (`serve.json`: directory
    index, `trailingSlash: true`, 404 → `404.html`). Projects: desktop Chromium and mobile (Pixel 7
    viewport). Coverage: sections and copy per locale, root redirect (browser locale emulation and saved
    locale), language switch with hash, theme default/toggle/persistence/no-flash, contact hrefs, age with
    `page.clock`, mobile menu, 320px no horizontal scroll, metadata tags, sitemap/robots, 404, no broken
    images, zero third-party requests and zero cookies.
  - `@axe-core/playwright` with WCAG 2.2 AA tags on both locales × both themes.
  - Lighthouse CI (`@lhci/cli`) in GitHub Actions: `staticDistDir: out`, URLs `/pt/` and `/en/`, mobile
    preset, assertions `minScore 0.95` on the four categories. `.lighthouseci/` is gitignored.
- **Rationale**: constitution III and VI; SC-003, SC-004.
- **Alternatives**: `next start` for tests (does not exist for static export); `http-server` (same role
  as `serve`; `serve` supports `trailingSlash` and 404 out of the box).

## R14. Lint and format

- **Decision**: ESLint flat config (`eslint.config.mjs`) with `eslint-config-next` (`core-web-vitals`
  and `typescript`; includes `jsx-a11y`), Prettier with the Tailwind class sorter. Scripts:
  `lint` (eslint + prettier --check), `format`, `typecheck` (`tsc --noEmit`), `build`, `test`
  (build output must exist; `test` runs `playwright test`), `lhci`.

## R15. Content Security Policy (input for feature 002)

- **Finding**: the static export contains inline scripts (Next's RSC payload and our theme/redirect
  scripts). A strict hash-based CSP needs the hashes of every inline script per page.
- **Decision**: out of scope here. Keep our own inline scripts as constant strings so their hashes are
  stable, and let feature 002 decide the CSP (hashes generated after build vs `'unsafe-inline'`).
