# Implementation Plan: Real logos for Grupo Kontik, FineWolf and Grupo Invisto; faster strip

**Branch**: `009-client-logos-and-speed` | **Spec**: [spec.md](./spec.md)

## Constitution Check

No new dependencies; assets local and small; accessibility unchanged. ✓

## Design

- Assets (prepared from the sources in FR-003, alpha mask only matters):
  - `public/clients/grupo-kontik.webp` 290×90 — the owner's image, white background turned into transparency (alpha from distance to white), cropped to the lockup, bottom green bar excluded.
  - `public/clients/grupo-invisto.webp` 375×98 — trimmed, resized.
  - `public/clients/finewolf.webp` 183×167 — tagline rows cropped off, trimmed.
  - Remove `public/clients/kontik.svg`.
- `src/content/site.ts` `clientLogos`: `Grupo Kontik` (290×90, displayHeight 48), …, `Grupo Invisto` (375×98, 48), `FineWolf` (183×167, 64, country 'us').
- `src/app/globals.css`: `client-marquee` animation 65 s → 50 s.
- Alpha below 48 cleared and 1 px padding on all three files (review).
- Tests: `home.spec.ts` old-card check also looks for "Grupo BBR" (a name only the cards had); `clients.spec.ts` ORDER names; "every logo file is served" expects 8; the logo-height test picks up the new entries automatically.
- Docs: decision 039; open-questions: only CargoBR missing.
