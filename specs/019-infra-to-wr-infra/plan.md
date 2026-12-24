# Implementation Plan: Move the AWS infrastructure to wr-infra

**Branch**: `019-infra-to-wr-infra` | **Spec**: [spec.md](./spec.md)

## Approach

- **serve-headers.mjs:** replace the policy file read with exported constants copied from `infra/cloudfront/response-headers-policy.json`: `productionCsp` (with `upgrade-insecure-requests`), `frameOptions` `DENY`, `referrerPolicy` `strict-origin-when-cross-origin`, `permissionsPolicy`. `localHeaders()` builds the same list and order as today (CSP minus `upgrade-insecure-requests`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`). `serveConfig()` keeps its shape. Header comment: values mirror the response headers policy in wr-infra; change both together.
- **Unit test:** `tests/unit/serve-headers.test.mjs`: `serve.json` deep-equals `serveConfig()`; CSP contains `default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'` and no `upgrade-insecure-requests`; production CSP keeps it.
- **Deletions:** `git rm -r infra tests/unit/url-handler.test.mjs tests/unit/infra-files.test.mjs`.
- **docs/deploy.md:** new short version in Portuguese: where the infra lives; diagram of the deploy job (build → tests → S3 sync → invalidation → live check); the `production` environment rule and the five variables (values come from wr-infra outputs); first deploy; rollback (kept from today); `npm run check-site`; open-question warning about the Juntos AI kept.
- **README.md:** Deployment section rewritten; scripts table: `test:unit` description and `serve-headers` description updated.
- **CI:** comments and the "Deploy skipped" notice point to wr-infra and `docs/deploy.md`.
- **Decisions:** 049 (context, decision, alternatives, consequence); "Substituída pela decisão 049" line under 007, 028, 029, 030. Open questions "Conta AWS" updated.
- **specs/002:** blockquote at the top of `spec.md` and `plan.md`.
- **Constitution 4.0.1:** hosting bullet adds "managed in `wr-tecnologia/wr-infra` with Terraform"; Sync Impact Report updated.

## Constitution Check

No principle changes meaning; the security headers are still enforced locally and in production. PATCH bump only.
