# Implementation Plan: Company-focused About section, Ampliz brand and language switch fix

**Branch**: `003-about-and-language-fix` | **Date**: 2026-12-18 | **Spec**: [spec.md](spec.md)

## Summary

Three small changes to the existing static site (feature 001): the language switch picks the section
on screen at click time instead of reusing a stale `#hash`; the About section shows the founder photo
and drops the personal GitHub link and technology tags; Grupo Elyon gains the brand Ampliz.

## Technical Context

**Language/Version**: TypeScript 6.0.3, React 19.3, Next.js 16.5.3 (static export), Tailwind 4.3

**Primary Dependencies**: no new dependency. `sharp` (already installed by Next) is used once, from a
script, to produce the photo file.

**Storage**: files in `public/`

**Testing**: Playwright + axe (existing suite), Lighthouse CI (existing)

**Target Platform**: static site served by S3 + CloudFront (feature 002); locally by `serve`

**Constraints**: CSP `img-src 'self' data:` (photo must be self-hosted); `images.unoptimized`
(Next does not resize images, so the published file must already be the right size and format)

## Constitution Check

| Principle | Status |
|---|---|
| Static only, no server | ✅ static file and client-side code only |
| Bilingual parity | ✅ alt text exists in both dictionaries; brand names are not translated |
| Accessibility WCAG 2.2 AA | ✅ meaningful alt text; axe runs on both pages and themes |
| Performance (Lighthouse 95+) | ✅ lazy, pre-sized WebP ≤ 100 KB below the fold |
| Privacy, no tracking | ✅ metadata stripped; no third-party host |
| Tests for every behavior | ✅ new e2e tests for the switch, the photo and the brand list |
| Decisions recorded | ✅ decision entries in `docs/decisions.md` |

No violations.

## Design

### Language switch (US1)

`src/components/LanguageSwitch.tsx`, in the click handler:

1. Read the anchored sections in page order: `main > section[id]` (today: `services`, `about`,
   `clients`, `contact`; the hero has no `id`).
2. Reading line = bottom of the sticky `<header>` (`getBoundingClientRect().bottom`, 0 if absent) plus
   a quarter of the remaining viewport height (`(innerHeight - headerBottom) / 4`).
3. If `scrollY + innerHeight >= scrollHeight - 2` (bottom of the page), current = the last section.
   Otherwise current = the last one whose `getBoundingClientRect().top <= readingLine`; none → no
   hash.
4. Navigate with `window.location.assign('/' + target + '/' + (id ? '#' + id : ''))` (full load, as
   today).

The helper lives in `src/lib/current-section.ts`: a pure function
`currentSectionId(sections: {id, top}[], readingLine, atBottom)`, called from the component with DOM
measurements. Like `ageOn`, it is unit-tested from a Playwright spec (the `node --test` suite only
loads `.mjs` files and cannot resolve the `@/` alias).

Why at click time and not with a scroll listener: no work while scrolling, no state, and the answer is
exact at the moment that matters.

### Founder photo (US2)

- `scripts/prepare-founder-photo.mjs <source>` (kept for future photo swaps): with `sharp`,
  `.rotate()` (auto-orient from EXIF), then compute the target from the oriented source:
  `h = min(srcH, 880)`, `w = round(h × 380 / 440)`; if `w > srcW`, use `w = srcW` and
  `h = round(w × 440 / 380)`. `resize(w, h, { fit: 'cover', position: 'centre' })` (crops, never
  enlarges because both are ≤ source). Encode WebP (quality 80, effort 6) with no metadata (sharp's
  default). Write `public/founder/wesley.webp`, print size and dimensions, and fail if over 100 KB or
  if the ratio is off by more than 1 px. For `perfil_2.jpg` (767×780): 674×780.
- `sharp` is already installed (optional dependency of Next). It becomes an explicit
  `devDependency` pinned to the installed version, so the script does not rely on a transitive
  package.
- Cache: files in `public/` are cached for a day by browsers (feature 002). A future photo swap keeps
  the same name, so visitors may see the old photo for up to a day; the README notes this (rename the
  file to force an immediate change).
- `src/content/site.ts`: `founder.photo = '/founder/wesley.webp'`; remove `githubUrl`, `githubLabel`,
  `techTags` from the type and data.
- `src/components/About.tsx`: remove the tag list and the GitHub paragraph. The existing `<Image fill>`
  branch renders the photo (lazy by default, frame reserves the size). No theme filter.
- The source photo itself is not committed; only the processed file.

### Ampliz (US3)

`src/content/site.ts`: Grupo Elyon brands `[Gráfica Elyon, mr.print, Ampliz]`.

### Docs

- `specs/001-landing-page/spec.md`: a note at the top of User Story 4 pointing to this feature.
- `docs/decisions.md`: decisions 031 (section at click time) and 032 (company-focused About, photo
  pipeline).
- `README.md`: how to swap the founder photo with the script.

## Project Structure (files touched)

```text
src/lib/current-section.ts          (new)
src/components/LanguageSwitch.tsx
src/components/About.tsx
src/content/site.ts
scripts/prepare-founder-photo.mjs   (new)
public/founder/wesley.webp          (new, generated)
tests/e2e/i18n.spec.ts
tests/e2e/about.spec.ts
tests/e2e/home.spec.ts
specs/001-landing-page/spec.md, docs/decisions.md, README.md
```
