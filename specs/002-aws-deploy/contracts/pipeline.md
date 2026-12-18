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
  - Upload of `out/` as artifact `site-build` (retention 7 days), except on pull requests.
- `deploy` (`needs: [checks, lighthouse]`; `if: push to main or workflow_dispatch`):
  - `environment: production` (URL = `vars.SITE_URL`).
  - `permissions: contents: read, id-token: write`.
  - `concurrency: deploy-production`, no cancel.
  - Steps, in order:
    1. Check variables. If any is missing: notice plus job summary, stop green.
    2. Checkout with full history; validate `ref` (`^[0-9a-f]{40}$`, passed via `env:`) and verify
       it is on `main`.
    3. `setup-node` + `npm ci` (for `tsx`, used by the live check).
    4. Download `site-build` into `out/`.
    5. Configure AWS credentials (OIDC, role from `vars.AWS_ROLE_ARN`).
    6. Upload static, assets, pages, without delete (research R6).
    7. Invalidate `/*` and wait.
    8. Same three syncs with `--delete` (stale files removed).
    9. `npm run check-site -- "$SITE_URL" --expect-hsts --expect-cache`.
    10. Job summary: commit, URL, invalidation ID.

## Permissions used in AWS

The `production` environment accepts deployments only from `main` (set in the runbook), so the
role's `environment:production` trust cannot be used from another branch.

Exactly those in `infra/iam/deploy-permissions-policy.json`:
- `s3:ListBucket` on the bucket.
- `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject` on its objects.
- `cloudfront:CreateInvalidation` and `cloudfront:GetInvalidation` on the distribution.

## npm scripts added

| Script | Command |
|---|---|
| `test:unit` | `node --test "tests/unit/**/*.test.mjs"` |
| `test` | `npm run build && npm run test:unit && npm run test:e2e` |
| `check-site` | `tsx scripts/check-site.ts` |
| `serve-headers` | `node scripts/serve-headers.mjs` (rewrites `serve.json`; plain JS so the unit test can import it) |
