# Contract: CI/CD pipeline

Workflow `.github/workflows/ci.yml`.

## Triggers

| Event | Jobs |
|---|---|
| `pull_request` to `main` | `pr-title`, `checks`, `lighthouse` (no deploy, no `id-token`) |
| `push` to `main` | `checks`, `lighthouse`, then `deploy` |
| `workflow_dispatch` (input `ref`, optional SHA) | `checks`, `lighthouse` on `ref` (or `main`), then `deploy` |

## Jobs

- `checks`: as today, plus:
  - `npm run test:unit`.
  - `check-site` against the local server.
  - Upload of `out/` as artifact `site-build` (retention 7 days).
- `deploy` (`needs: [checks, lighthouse]`; `if: push to main or workflow_dispatch`):
  - `environment: production` (URL = `vars.SITE_URL`).
  - `permissions: contents: read, id-token: write`.
  - `concurrency: deploy-production`, no cancel.
  - Steps, in order:
    1. Check variables. If any is missing: notice plus job summary, stop green.
    2. Checkout (for the ancestry check and scripts); verify `ref` is on `main`.
    3. Download `site-build` into `out/`.
    4. Configure AWS credentials (OIDC, role from `vars.AWS_ROLE_ARN`).
    5. Sync passes 1–3 (research R6).
    6. Invalidate `/*` and wait.
    7. Sync pass 4 (delete stale static).
    8. `npx tsx scripts/check-site.ts "$SITE_URL" --expect-hsts --expect-cache`.
    9. Job summary: commit, URL, invalidation ID.

## Permissions used in AWS

Exactly those in `infra/iam/deploy-permissions-policy.json`:
- `s3:ListBucket` on the bucket.
- `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject` on its objects.
- `cloudfront:CreateInvalidation` and `cloudfront:GetInvalidation` on the distribution.

## npm scripts added

| Script | Command |
|---|---|
| `test:unit` | `node --test tests/unit/` |
| `test` | `npm run build && npm run test:unit && npm run test:e2e` |
| `check-site` | `tsx scripts/check-site.ts` |
| `serve-headers` | `tsx scripts/serve-headers.ts` (rewrites `serve.json`) |
