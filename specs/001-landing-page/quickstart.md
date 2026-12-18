# Quickstart: validate the landing page

## Prerequisites

- Node 24 LTS (`nvm use`); Node ≥ 22.19 is enough for everything, including Lighthouse CI.
- `npm ci`
- `npx playwright install chromium` (first time only)

## Run

| Goal | Command | Expected |
|---|---|---|
| Dev server | `npm run dev` | http://localhost:3000/pt/ and /en/ render |
| Lint + format check | `npm run lint` | no errors |
| Type check | `npm run typecheck` | no errors; a key missing in `en.ts` fails here |
| Static build | `npm run build` | `out/` contains files listed in [contracts/routes.md](./contracts/routes.md) |
| E2E + a11y | `npm test` | all Playwright specs pass on desktop and mobile projects |
| Preview build | `npx serve out -l 3000` | static site exactly as it will be hosted |
| Lighthouse | `npm run lhci` | all four categories ≥ 95 on `/pt/` and `/en/` |

## Manual checks (once per release)

1. Open `/` with the browser in English → lands on `/en/`. Clear site data, set the browser to
   Portuguese → `/pt/`.
2. On `/pt/#clients`, click EN → `/en/#clients`. Reload `/` → `/en/`.
3. Toggle the theme, reload, change language → theme is kept. Set the OS to dark with no saved choice →
   dark on first paint, no flash.
4. Disable JavaScript → both pages render fully; `/` shows two links; age and year are present.
5. 320px viewport → no horizontal scroll; menu opens, closes with Escape and after choosing a link.
6. Every WhatsApp button opens wa.me with the greeting in the page's language; e-mail buttons open
   `mailto:wrtecnologiadev@gmail.com`.
7. Paste `https://wrtecnologia.app/en/` in a link preview tool (after deploy) → English title, description
   and image.

## Swapping placeholders

- Founder photo: add `public/founder/wesley.webp` and set `founder.photo` in `src/content/site.ts`.
- Client logo: add the file under `public/clients/` and set `logo` on the group or brand in `site.ts`.
