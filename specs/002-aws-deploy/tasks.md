---

description: "Task list for publishing the website on AWS"
---

# Tasks: Publish the website on AWS

**Input**: Design documents from `/specs/002-aws-deploy/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Required by the constitution (principle VI). The URL function and infra files get
`node --test` unit tests. The security headers are enforced in the existing Playwright suite. The
live-site check script runs against the local build in CI before it is trusted after a deploy.

**Organization**: grouped by user story. Each task is one commit (Conventional Commits, English, no AI
attribution). Every commit keeps `lint`, `typecheck`, `build`, `test:unit` (once it exists) and
`test:e2e` green. The agent never touches AWS or DNS: every task produces files in the repository.

**Story order**: US2 (CDN behavior) and US4 (headers) come before US1 (pipeline). The pipeline's
live check verifies their behavior, and the local run of that check needs the headers in
`serve.json`. Priorities from spec.md are unchanged: US1 and US2 are P1.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on unfinished tasks)
- **[Story]**: US1–US5 from spec.md

---

## Phase 1: Setup

- [X] T001 Create `infra/README.md`. It lists each file from data-model.md InfraFile, what it is
  pasted into, and the placeholder format `<<UPPER_SNAKE>>` with the allowed tokens from
  data-model.md Placeholder. It also states that these files are applied by hand following
  `docs/deploy.md`, and that the agent never applies them. Commit:
  `docs(infra): describe infrastructure files and placeholders`

## Phase 2: Foundational

- [X] T002 Add the unit test runner:
  - In `package.json`, add script `test:unit` (`node --test tests/unit/`), and make `test` run
    `npm run build && npm run test:unit && npm run test:e2e`.
  - Add `tests/unit/infra-files.test.mjs`: every `infra/**/*.json` parses, and every `<<…>>` token is
    in the allowed list.
  - Add a `Unit tests` step to the `checks` job in `.github/workflows/ci.yml`, before the build step.
  - Extend `eslint.config.mjs` if needed so `.mjs` tests lint.

  Commit: `test: add node unit test runner for infrastructure files`

---

## Phase 3: User Story 2 - Visitors get the site fast and safely over HTTPS (Priority: P1)

**Goal**: URL handling and caching behave as contracts/cdn.md says.

**Independent Test**: `npm run test:unit` covers every row of the URL table in contracts/cdn.md.

- [X] T003 [US2] Write `infra/cloudfront/url-handler.js`:
  - Runtime `cloudfront-js-2.0`, a single `function handler(event)`, no imports.
  - Rules in the order of research R8: `www` → apex 301, trailing slash → `index.html`, no extension
    → 301 with slash.
  - Query string rebuilt from `event.request.querystring`, including multi-value entries. Keys
    without a value come out as `key=`. Encoded values are re-emitted unchanged.
  - Syntax limited to what `cloudfront-js-2.0` accepts (research R8).

  Write `tests/unit/url-handler.test.mjs`:
  - Load the source with `new Function(source + '; return handler;')`.
  - Cover every row of the URL table in contracts/cdn.md that the function owns, plus the edge cases
    from the spec: `/index.html`, `/foo.png`, nested folder `/a/b`, encoded characters, an empty
    query string, a `www` host with a port-less `host` header.

  Commit: `feat(cdn): add url handler function with unit tests`
- [X] T004 [P] [US2] Add `infra/s3/lifecycle.json`: non-current versions expire after 30 days, and
  expired delete markers are removed, in the shape `aws s3api put-bucket-lifecycle-configuration`
  accepts. Add `infra/s3/bucket-policy.json` for `cloudfront.amazonaws.com`, with `AWS:SourceArn` on
  `<<DISTRIBUTION_ID>>`: `s3:GetObject` on objects and `s3:ListBucket` on the bucket (research R12,
  R9). Commit:
  `feat(infra): add bucket policy and lifecycle rule`

---

## Phase 4: User Story 4 - Pages carry security headers without breaking (Priority: P3)

**Goal**: the production headers exist in one file, the local server sends the same ones, and no page
triggers a CSP violation.

**Independent Test**: `npm test` passes with the headers on, and `security-headers.spec.ts` sees zero
violations.

- [X] T005 [US4] Add `infra/cloudfront/response-headers-policy.json` with:
  - The `ResponseHeadersPolicyConfig` shape.
  - Name `wr-site-security-headers`.
  - The `SecurityHeadersConfig` values from contracts/cdn.md and the exact CSP string from research
    R11, all with `Override: true`.
  - `Permissions-Policy` as a `CustomHeadersConfig` item.

  Add `scripts/serve-headers.mjs` (`npm run serve-headers`):
  - It rewrites the `headers` entry of `serve.json` (`source: "**"`) from the policy.
  - It skips HSTS and removes `upgrade-insecure-requests` from the CSP, with a comment explaining why
    (research R11).
  - It formats its output with Prettier's API, so `lint` stays green.

  Run it to update `serve.json`, and extend `tests/unit/infra-files.test.mjs` so it fails when
  `serve.json` differs from what the script would write. Commit:
  `feat(security): add response headers policy and mirror it locally`
- [X] T006 [US4] Write `tests/e2e/security-headers.spec.ts`:
  - On `/`, `/pt/`, `/en/` and `/nope/`, collect `securitypolicyviolation` events with an init script,
    and expect none after the page settles. Violations reach the test through `page.exposeBinding`
    (the root page redirects at once, so an in-page array would be lost). The test also fails on
    console messages mentioning "Content Security Policy". For the root page, wait for `/pt/`.
  - The theme toggle, mobile menu and language switch still work under the policy (one interaction
    each).
  - Responses for `/pt/` and one `/_next/static/` file carry `Content-Security-Policy`,
    `X-Content-Type-Options`, `X-Frame-Options` and `Referrer-Policy`.

  Fix anything the policy breaks. Do not loosen the policy beyond research R11 without updating the
  spec. Commit: `test(security): enforce the content security policy in the browser`

---

## Phase 5: User Story 1 - Merging to main publishes the site (Priority: P1)

**Goal**: the deploy job publishes the tested build after every merge, safely skipped until
configured, and verifies the live site.

**Independent Test**: on a PR the `deploy` job does not run. On `main` without variables it ends green
with a notice. `check-site` passes against the local server in CI.

- [X] T007 [US1] Write `scripts/check-site.ts` (`npm run check-site -- <baseUrl> [--expect-hsts]
  [--expect-cache]`):
  - It covers the checks of research R15 with `fetch` and `redirect: 'manual'`, including `/404/` →
    404.
  - Content types: HTML, one `.txt` payload, one CSS, one JS and one `.woff2` file, found by
    following the links in `/pt/`.
  - It prints one `ok`/`FAIL` line per check and exits 1 on failure.

  In `.github/workflows/ci.yml` (`checks` job), after the Playwright step:
  - Start `npx serve out -l 3002 -c ../serve.json` in the background.
  - Wait for it to answer.
  - Run `npm run check-site -- http://localhost:3002`.

  Also add a `postbuild` script (`scripts/prune-export.mjs`) that removes `out/404/` and
  `out/_not-found/` (spec FR-005), and limit `cleanUrls` in `serve.json` to the real pages so the
  local server answers `/404/` with 404 like CloudFront.

  Commit: `feat(deploy): add live site check and run it against the local build`
- [X] T008 [US1] Update `.github/workflows/ci.yml` for deploys (contracts/pipeline.md):
  - Workflow `concurrency.cancel-in-progress: ${{ github.event_name == 'pull_request' }}`.
  - `checks` uploads `out/` as artifact `site-build` (7 days).
  - New `deploy` job:
    - `needs: [checks, lighthouse]`, `if` push to `main` or `workflow_dispatch`.
    - `environment: { name: production, url: ${{ vars.SITE_URL }} }`.
    - Job-level `permissions: { contents: read, id-token: write }`.
    - `concurrency: { group: deploy-production, cancel-in-progress: false }`.
  - Steps, in order:
    1. Variable check (notice, job summary and `configured` output, research R5).
    2. `actions/checkout@v7`.
    3. `setup-node@v7` (`.nvmrc`, npm cache) and `npm ci`.
    4. `download-artifact@v8` into `out/`.
    5. `configure-aws-credentials@v6` with `vars.AWS_ROLE_ARN` and `vars.AWS_REGION`.
    6. Upload static, assets, pages, without delete, excluding `404/*` and `_not-found/*`
       (research R6).
    7. `create-invalidation --paths "/*"` plus `wait invalidation-completed`.
    8. The same syncs with `--delete`.
    9. `npm run check-site` against `vars.SITE_URL` with `--expect-hsts --expect-cache`.
    10. Job summary.
  - Every step after the variable check has `if: steps.vars.outputs.configured == 'true'`.

  The sync passes live in `.github/scripts/sync-site.sh` (`upload` / `delete` modes) so the
  filters exist once.

  Commit: `ci: deploy the tested build to s3 and cloudfront on main`

---

## Phase 6: User Story 5 - A bad release can be undone (Priority: P3)

**Goal**: manual deploy of an earlier commit of `main`.

**Independent Test**: the workflow shows "Run workflow" with a `ref` input. A SHA that is not on
`main` fails the ancestry step.

- [ ] T009 [US5] Add `workflow_dispatch` with input `ref` (string, optional, description "Commit SHA
  on main to deploy; empty = latest main") to `.github/workflows/ci.yml`:
  - Every `actions/checkout` uses `ref: ${{ inputs.ref || github.sha }}`.
  - The `deploy` job checks out with `fetch-depth: 0`. It passes the input through `env:`, validates
    it against `^[0-9a-f]{7,40}$`, and fails unless `git merge-base --is-ancestor "$REF" origin/main`
    succeeds (research R3).
  - `pr-title` keeps running only on `pull_request`.

  Commit: `ci: allow manual rollback to an earlier commit of main`

---

## Phase 7: User Story 3 - The maintainer sets up AWS once by following a runbook (Priority: P2)

**Goal**: every AWS and Cloudflare step is documented, with least-privilege policies ready to paste.

**Independent Test**: someone reading only `docs/deploy.md` and `infra/` can build the stack; every
step has a check.

- [ ] T010 [P] [US3] Add `infra/iam/github-oidc-trust-policy.json` (research R4: federated principal
  `arn:aws:iam::<<ACCOUNT_ID>>:oidc-provider/token.actions.githubusercontent.com`, `aud` and `sub`
  conditions with `StringEquals`) and `infra/iam/deploy-permissions-policy.json` (research R13).
  Commit: `feat(infra): add least-privilege deploy role policies`
- [ ] T011 [US3] Write `docs/deploy.md` in Portuguese (spec FR-022, FR-023), with sections in this
  order:
  - Overview with a Mermaid diagram.
  - Costs and a budget alert (research R17).
  - Prerequisites: MFA, IAM/Identity Center user, region `us-east-1`.
  - 1 certificate (ACM, DNS validation in Cloudflare, grey cloud).
  - 2 bucket (settings from research R12, lifecycle from `infra/s3/lifecycle.json`).
  - 3 function (paste `infra/cloudfront/url-handler.js`, test it in the console with two events,
    publish).
  - 4 headers policy (values from `infra/cloudfront/response-headers-policy.json`).
  - 5 distribution: pay-as-you-go pricing (flat-rate plans mentioned), OAC, aliases, certificate,
    viewer protocol, `CachingOptimized`, function on viewer request, headers policy, default root
    object, error response 404 only → `/404.html` with code 404 and TTL 60, price class all,
    HTTP/2+3, IPv6, TLS policy. Note that `http://www` takes two hops, which is fine.
  - 6 bucket policy (`infra/s3/bucket-policy.json`).
  - 7 GitHub OIDC provider and role (both `infra/iam` files, max session 1 h; copy the `sub`
    exactly, since it is case-sensitive).
  - 8 Cloudflare DNS (apex and `www` CNAMEs, grey cloud, CAA note).
  - 9 GitHub environment `production`, with "Deployment branches and tags" set to `main` only
    (spec FR-021: without it, a workflow on another branch could get credentials), and its variables
    (data-model.md RepositoryVariables).
  - 10 first deploy.
  - 11 verification (quickstart.md list).
  - 12 rollback: manual run with `ref` (only for commits after this feature), or re-run.
  - 13 troubleshooting: orange cloud, pending certificate, 403 on every page (bucket policy or OAC,
    since missing pages are 404), `AccessDenied` in the pipeline (trust `sub`, environment branch
    rule), stale content (invalidation).
  - 14 teardown, in reverse order.

  Each step says what the piece is for, what to fill in, and how to check it. CLI equivalents go in
  collapsible notes. Commit: `docs(deploy): add aws and cloudflare runbook`

---

## Phase 8: Polish

- [ ] T012 [P] Update `README.md`:
  - Replace "Deployment to AWS … is feature 002" with a Deployment section: architecture line,
    automatic deploy on `main`, rollback, link to `docs/deploy.md` and `infra/README.md`.
  - Add `test:unit`, `check-site` and `serve-headers` to the commands table.

  Commit: `docs: document deployment in the readme`
- [ ] T013 [P] Record decisions in `docs/decisions.md`, including the accepted queueing on `main`
  (research R2) and the constitution 1.0.1 wording:
  - Deploy job inside CI with the tested artifact.
  - No cancel on `main`.
  - OIDC trust on the `production` environment.
  - Four-pass sync and cache headers.
  - CSP with `'unsafe-inline'`.
  - Function rules and the `www` redirect.
  - Versioned bucket.
  - Infra files with placeholders as the single source for the runbook.

  Update `docs/open-questions.md` if needed. Commit: `docs: record deploy decisions`
- [ ] T014 Run the quickstart.md local checks, fix anything found, and mark tasks complete. Commit:
  `chore: validate quickstart and close 002 tasks`

---

## Dependencies & Execution Order

- T001 → T002 → US2 (T003, T004) → US4 (T005 → T006) → US1 (T007 → T008) → US5 (T009) → US3
  (T010, T011) → Polish (T012–T014).
- T004 and T010 are independent files and can be done at any time after T002 (the infra test checks
  them).
- T011 refers to every infra file, so it comes after T003–T005 and T010.

## Parallel Opportunities

- T003 and T004; T010 alongside T007–T009; T012 and T013.

## Implementation Strategy

1. US2 + US4 first: the behavior that will run at the edge is built and tested locally.
2. US1 + US5: the pipeline, harmless until the maintainer adds the variables.
3. US3: the runbook that turns everything on.
4. The feature ships in a single PR to `main` after a blind review. Merging it does not deploy
   anything until the AWS resources and variables exist.
