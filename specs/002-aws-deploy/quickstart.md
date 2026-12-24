# Quickstart: validate the deploy feature

> **Superseded (feature 019, 2026-12-24):** the AWS infrastructure (the `infra/` files, the console runbook and their tests) moved to the `wr-tecnologia/wr-infra` repository, managed with Terraform. This repository keeps only the deploy job (build → S3 sync → CloudFront invalidation), described in `docs/deploy.md`. This document is kept as history.

## Locally (no AWS needed)

| Goal | Command | Expected |
|---|---|---|
| Unit tests (function, infra files) | `npm run test:unit` | all pass |
| Full suite with production headers | `npm test` | build, unit and Playwright pass; no CSP violation |
| Live-site check against local build | `npx serve out -l 3002 -c ../serve.json` then `npm run check-site -- http://localhost:3002` | every line `ok` (25 checks) |
| Headers in sync | `npm run serve-headers && git diff --exit-code serve.json` | no diff |
| Workflow syntax | open the PR | CI runs `checks` and `lighthouse`; `deploy` does not run on PRs |

## After the maintainer finishes `docs/deploy.md`

1. Merge any PR → the `deploy` job runs, ends green, and the summary shows the site URL.
2. `curl -sI https://wrtecnologia.app/pt/` → 200, security headers, `cache-control: public, max-age=0, must-revalidate`.
3. `curl -sI https://www.wrtecnologia.app/en/` → 301 to `https://wrtecnologia.app/en/`.
4. `curl -sI http://wrtecnologia.app/` → 301 to `https://`.
5. `curl -sI https://wrtecnologia.app/nope/` → 404.
6. `curl -sI https://<bucket>.s3.amazonaws.com/index.html` → 403.
7. securityheaders.com → grade A or better.
8. Actions → CI → Run workflow with `ref` = a previous commit of `main` → that version is live.
