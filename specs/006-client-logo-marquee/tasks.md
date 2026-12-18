# Tasks: Client logo marquee

- [ ] T001 Add the cleaned, optimised logo files under `public/clients/` (ticto.svg, zupper.svg, kontik.svg, elyon.webp, mrprint.webp, ampliz.webp) and the FR-004 unit test `tests/unit/client-logos.test.mjs` (≤ 12 KB, no script/handlers/foreignObject/href/url in SVGs) — commit `feat(clients): add official client logo files`
- [ ] T002 Add `ClientLogo` type and `clientLogos` (spec order), `country?: 'us'` on `Brand` (FineWolf) in `src/content/site.ts`; add `clients.subtitle`, `clients.marquee.{label,pause}`, `clients.countryUs.{short,full}` to `src/i18n/types.ts`, `src/i18n/dictionaries/pt.ts`, `src/i18n/dictionaries/en.ts` — commit `feat(clients): client logo data and copy`
- [ ] T003 [US1][US2] Build `src/components/LogoMarquee.tsx` (mask-painted logos, labelled list + hidden duplicate, pause button first) and the `.client-marquee`/`.client-logo` CSS in `src/app/globals.css` (motion only under `html.js` + no-preference; static wrapped otherwise); render it with the subtitle in `src/components/Clients.tsx` — commit `feat(clients): looping theme-neutral logo strip with pause control`
- [ ] T004 [US3] Add the US tag (visible aria-hidden + sr-only text) to FineWolf in the strip and in `BrandChip` in `src/components/Clients.tsx` — commit `feat(clients): flag finewolf as a us company`
- [ ] T005 [US1][US2][US3] Add `tests/e2e/clients.spec.ts` per plan, and make `tests/e2e/layout.spec.ts` "every image loads" run with reduced motion and check every `/clients/*` file returns 200 — commit `test(clients): cover the logo strip, pause control and us tag`
- [ ] T006 Record decision 036 (sources per logo, mask colour treatment, motion and no-JS rule, trademark/removal note, Elyon files) in `docs/decisions.md`; add missing logos (FineWolf, CargoBR, Invisto) and the new copy to `docs/open-questions.md` — commit `docs: record the client logo strip decisions`

Dependencies: T001 → T002 → T003 → T004 → T005 → T006.
