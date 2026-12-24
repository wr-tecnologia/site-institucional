# Implementation Plan: Move the AWS infrastructure to wr-infra

**Branch**: `019-infra-to-wr-infra` | **Spec**: [spec.md](./spec.md)

## Approach

- **serve-headers.mjs:** replace the policy file read with exported constants copied from `infra/cloudfront/response-headers-policy.json`: `productionCsp` (with `upgrade-insecure-requests`), `frameOptions` `DENY`, `referrerPolicy` `strict-origin-when-cross-origin`, `permissionsPolicy`. `localHeaders()` builds the same list and order as today (CSP minus `upgrade-insecure-requests`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`). `serveConfig()` keeps its shape. Header comment: values mirror the response headers policy in wr-infra; change both together.
- **Unit test:** `tests/unit/serve-headers.test.mjs`: `serve.json` deep-equals `serveConfig()`; CSP contains `default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'` and no `upgrade-insecure-requests`; production CSP keeps it.
- **Deletions:** `git rm -r infra tests/unit/url-handler.test.mjs tests/unit/infra-files.test.mjs`.
- **docs/deploy.md:** new short version in Portuguese: where the infra lives; diagram of the deploy job (build → tests → S3 sync → invalidation → live check); the `production` environment rule and the five variables (values come from wr-infra outputs); first deploy; the contract for wr-infra (trust `sub`, six actions, CloudFront behaviour) and the deploy-side troubleshooting rows; rollback (kept from today, with its caveats); `npm run check-site`; open-question warning about the Juntos AI kept.
- **README.md:** Deployment section rewritten; scripts table: `test:unit` description and `serve-headers` description updated.
- **CI:** comments and the "Deploy skipped" notice point to wr-infra and `docs/deploy.md`.
- **Decisions:** 049 (context, decision, alternatives, consequence; the deleted URL-function and IAM tests should be rewritten in wr-infra); "Substituída pela decisão 049" under 007 and 030; "Implementação movida para o wr-infra (decisão 049)" under 025, 028 and 029; fix "decisão 008" → 007. Open questions "Conta AWS" updated.
- **specs/002:** blockquote at the top of `spec.md`, `plan.md` and `quickstart.md`.
- **Constitution 4.0.1:** hosting bullet adds "managed in `wr-tecnologia/wr-infra` with Terraform"; the agent rule says infrastructure changes go to wr-infra; version line and Sync Impact Report updated.

## Constitution Check

No principle changes meaning; the security headers are still enforced locally and in production. PATCH bump only.
