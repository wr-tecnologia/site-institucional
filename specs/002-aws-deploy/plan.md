# Implementation Plan: Publish the website on AWS

> **Superseded (feature 019, 2026-12-24):** the AWS infrastructure (the `infra/` files, the console runbook and their tests) moved to the `wr-tecnologia/wr-infra` repository, managed with Terraform. This repository keeps only the deploy job (build → S3 sync → CloudFront invalidation), described in `docs/deploy.md`. This document is kept as history.

**Branch**: `002-aws-deploy` | **Date**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

## Summary

The static build from feature 001 (`out/`) is published to a private S3 bucket and served by a
CloudFront distribution with an ACM certificate, Origin Access Control, a CloudFront Function for URL
handling, and a custom response headers policy. The existing CI workflow gains a `deploy` job that
runs only on `main` (push or manual rollback), after the quality jobs pass. It downloads the exact
build those jobs tested, assumes an AWS role through GitHub OIDC, syncs files with per-type cache
headers, invalidates the CDN, and checks the live site with a script that is also tested locally.

The agent writes everything that lives in the repository: the function code and its tests, the
policy documents with placeholders, the workflow, the live-site check, and a Portuguese runbook
(`docs/deploy.md`). The maintainer creates the AWS resources and DNS records by hand from that runbook.

## Technical Context

**Language/Version**: JavaScript for the CloudFront Function (`cloudfront-js-2.0` runtime). Node 24
for scripts and tests. TypeScript 6.0.3 for the live-site check script, as in feature 001.

**Primary Dependencies**:
- GitHub Actions: `actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-artifact@v7`,
  `actions/download-artifact@v8`, `aws-actions/configure-aws-credentials@v6`.
- AWS CLI v2, preinstalled on `ubuntu-latest`.
- No new npm dependency: Node's built-in test runner (`node --test`) tests the function, and `tsx`
  (already a dev dependency) runs the check script.

**Storage**: S3 bucket (private, versioned, 30-day non-current expiration).

**Testing**:
- `node --test` unit tests for the function (`tests/unit/`).
- The Playwright suite runs with the production security headers applied by the local server, plus a
  CSP-violation test.
- `scripts/check-site.ts` runs in CI against the local server, and after deploy against the live site.

**Target Platform**: AWS (S3, CloudFront, ACM, IAM) in `us-east-1`; DNS on Cloudflare (DNS only).

**Project Type**: infrastructure documentation plus CI/CD for an existing static site.

**Performance Goals**: deploy (CI + upload + invalidation) under 10 minutes; Lighthouse scores of
feature 001 unchanged.

**Constraints**:
- The agent never creates or changes AWS resources, DNS records or secrets.
- No long-lived AWS keys.
- Everything stays inside the free tier or a few cents (spec SC-006).
- The function holds only URL normalization.

**Scale/Scope**:
- 1 distribution, 1 bucket, 1 role, 1 function, 1 headers policy.
- About 6 infrastructure files, 1 workflow change, 1 script, 2 test files, 1 runbook.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Gate | Status |
|---|---|---|
| I. Bilingual parity | Language detection stays in the browser; CDN does not touch locales | PASS |
| II. Static export only | No server or Lambda; the function only rewrites/redirects URLs | PASS |
| III. Measured quality | Lighthouse job unchanged; post-deploy check of statuses and headers | PASS |
| IV. Brand fidelity | No visual change | PASS |
| V. Privacy & security | Private bucket + OAC; HSTS/CSP/nosniff/referrer/frame headers; OIDC, no keys; least-privilege role; no cookies, no logs by default | PASS |
| VI. Tested & simple | Function unit tests; CSP enforced in Playwright; no new runtime dependency; console runbook instead of IaC (Terraform later, decision 008) | PASS |
| Constraints | Hosting exactly as the constitution states; agent does not touch AWS/DNS; no Docker | PASS |
| Workflow | Spec → clarify → plan → checklist → tasks → analyze → blind review → implement → PR | PASS |

Re-check after Phase 1 design: PASS. The constitution said the function "only rewrites directory
URLs to index.html", while this design also adds the trailing slash and redirects `www`. Both are URL
normalization with no business logic, so the constitution gets a PATCH amendment (1.0.1) that words
the constraint as "only normalizes URLs (folder index, trailing slash, canonical host)". The amendment
is in this feature's PR.

## Project Structure

### Documentation (this feature)

```text
specs/002-aws-deploy/
├── plan.md
├── research.md
├── data-model.md        # configuration model: variables, resources, files
├── quickstart.md
├── contracts/
│   ├── cdn.md           # URL handling, cache, error and header behavior
│   └── pipeline.md      # deploy job behavior and AWS permissions
└── tasks.md
```

### Source Code (repository root)

```text
infra/
├── README.md                              # what each file is, placeholder format
├── cloudfront/
│   ├── url-handler.js                     # CloudFront Function (viewer request)
│   └── response-headers-policy.json       # security headers (also used by local tests)
├── s3/
│   ├── bucket-policy.json                 # OAC read + list for the distribution only
│   └── lifecycle.json                     # delete non-current versions after 30 days
└── iam/
    ├── github-oidc-trust-policy.json      # who may assume the deploy role
    └── deploy-permissions-policy.json     # what the role may do

scripts/
├── check-site.ts                          # checks a base URL: statuses, redirects, headers
└── serve-headers.mjs                       # writes serve.json headers from the policy file

tests/
├── unit/
│   ├── url-handler.test.mjs               # node --test, loads the function source
│   └── infra-files.test.mjs               # every infra JSON parses; placeholders well-formed
└── e2e/
    └── security-headers.spec.ts           # headers present, no CSP violations on every page

serve.json                                 # local server config, headers generated from the policy
.github/workflows/ci.yml                   # + build artifact, + deploy job, + manual rollback
docs/deploy.md                             # runbook (Portuguese)
```

**Structure Decision**: infrastructure files live under `infra/`, grouped by AWS service, as plain
JSON/JS that the console accepts as is. This makes a later Terraform translation one file per
resource. Tests follow the existing split: Playwright for the built site, and `node --test` for plain
JS with no browser.

## Complexity Tracking

No constitution violations.
