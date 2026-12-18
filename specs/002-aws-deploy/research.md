# Research: Publish the website on AWS

## R1. Where the deploy runs: a job in the existing CI workflow

- **Decision**: add a `deploy` job to `.github/workflows/ci.yml`. It `needs: [checks, lighthouse]` and
  runs only for `push` to `main` or `workflow_dispatch`. The `checks` job uploads `out/` as an
  artifact (`site-build`), and `deploy` downloads it, so the published files are exactly the tested
  ones (FR-001).
- **Rationale**: one workflow means one place to read and one run per commit. `needs` guarantees that
  a failing check publishes nothing.
- **Alternatives**:
  - A separate `deploy.yml` triggered by `workflow_run`: harder to follow, and it runs from the
    default branch's workflow file instead of the commit's.
  - Rebuilding in the deploy job: the published build would not be the one that was tested.

## R2. Concurrency: never cancel a deploy

- **Decision**: the workflow-level concurrency cancels in-progress runs only for pull requests
  (`cancel-in-progress: ${{ github.event_name == 'pull_request' }}`). The `deploy` job has its own
  group, `deploy-production`, with `cancel-in-progress: false`, so deploys queue (FR-008). GitHub
  keeps at most one pending run per group, so the latest merge wins.
- **Alternatives**: keep cancelling on `main` (a merge during an upload could leave a half-synced
  bucket).
- **Consequences, accepted**: on `main`, run B's checks wait for run A's whole run, including the
  deploy, because both share `ci-refs/heads/main`. A third run C replaces a pending B. Manual
  dispatches from `main` share the group, so "last one wins" includes rollbacks. SC-001's 10 minutes
  includes this queue time; with ~5-minute runs it holds for one queued merge.

## R3. Manual rollback

- **Decision**: `workflow_dispatch` with an optional input `ref` (commit SHA). With `ref`, every job
  checks out that commit. The deploy job first fetches `main` and runs
  `git merge-base --is-ancestor <ref> origin/main`; if the commit is not on `main`, it fails
  (FR-009). Without `ref`, it uses the head of `main`.
- The input reaches shell steps only through `env:` (never `${{ inputs.ref }}` inside `run:`, which
  allows script injection). The step validates it against `^[0-9a-f]{7,40}$` first.
- Limit: the workflow file comes from `main`, but scripts come from the old commit. Rollback works for
  commits made after this feature; the runbook says so.
- **Alternatives**: re-run an old workflow run in the Actions UI (works too, and the runbook mentions
  it, but artifacts expire after the retention period).

## R4. AWS authentication: GitHub OIDC with an environment-scoped trust

- **Decision**:
  - IAM OIDC identity provider for `token.actions.githubusercontent.com`, audience `sts.amazonaws.com`.
  - Role trust conditions:
    - `token.actions.githubusercontent.com:aud = sts.amazonaws.com`
    - `token.actions.githubusercontent.com:sub = repo:wr-tecnologia/site-institucional:environment:production`
  - The deploy job declares `environment: production` and `permissions: id-token: write` at job level
    only. Pull request jobs never get `id-token: write`, and fork pull requests cannot reach the
    environment (FR-010, FR-021).
  - The `sub` pins the environment, not the branch. The `production` environment is therefore set to
    "Deployment branches and tags: Selected branches → `main`". A workflow pushed on another branch
    that names `production` is refused by GitHub before it gets a token. Required reviewers are an
    optional extra (not used: every merge should deploy). `StringEquals` is case-sensitive, so the
    runbook asks to copy the `sub` exactly.
  - `aws-actions/configure-aws-credentials@v6` with `role-to-assume` and `aws-region`.
- **Rationale**: short-lived credentials (one hour), nothing stored. The `sub` claim pins one
  repository and one environment.
- **Alternatives**: an access key in secrets (forbidden by FR-002); trust on `ref:refs/heads/main`
  (would not cover manual runs, and the environment gives a run history).

## R5. Repository variables and the "not configured" path

- **Decision**: variables (not secrets, as none of them is sensitive): `AWS_REGION`, `AWS_ROLE_ARN`,
  `AWS_S3_BUCKET`, `AWS_CLOUDFRONT_DISTRIBUTION_ID`, `SITE_URL`. They are set on the `production`
  environment or on the repository. The first step of `deploy` lists the empty ones. If any is empty,
  it writes a `::notice::` naming them, adds them to the job summary, sets `configured=false`, and
  every later step is skipped. The job ends green (FR-003).
- **Alternatives**: a job-level `if` on the variables (cannot print which variables are missing).

## R6. Upload order and cache headers

- **Decision**: AWS CLI `s3 sync` in three categories, each with `--exclude "*"` and `--include`
  filters (plus `--exclude "404/*" --exclude "_not-found/*"` everywhere, FR-005). `--delete` only
  removes keys that match the pass's filters.
  - Categories and headers:
    - **static**: `_next/static/*` → `Cache-Control: public, max-age=31536000, immutable`.
    - **assets**: everything that is not static and not a page → `public, max-age=86400`.
    - **pages**: `*.html`, `*.txt`, `sitemap.xml`, `robots.txt` → `public, max-age=0, must-revalidate`.
  - Order:
    1. Upload static, then assets, then pages, all without `--delete`. A new page only goes live after
       every file it references exists.
    2. Invalidate (R7).
    3. Run the same three syncs again with `--delete` and the same `--cache-control`. Normally
       nothing is uploaded; stale files are removed only now (FR-006).
  - A small shell function in the workflow (`sync_category <name> <delete?>`) keeps the filters in
    one place.
- Content types: the CLI guesses from the extension. `.txt` should map to `text/plain` and `.woff2`
  to `font/woff2` on the runner's mime table. `check-site.ts` asserts the content types of the HTML,
  one `.txt` payload, one CSS, one JS and one `.woff2` file after deploy, so a wrong mapping fails
  loudly.
- **Alternatives**:
  - A single `sync --delete` with one cache header (HTML would be cached for too long, or static
    files too short).
  - Third-party deploy actions (extra trust in third-party code for something the CLI already does).

## R7. Invalidation

- **Decision**: `aws cloudfront create-invalidation --paths "/*"`, then
  `aws cloudfront wait invalidation-completed`. A wildcard path counts as one path against the 1,000
  free paths a month. Invalidating hashed files is harmless.
- **Alternatives**: list the changed HTML paths (more code, no savings).

## R8. CloudFront Function behavior (`url-handler.js`)

- **Decision**: viewer-request function on runtime `cloudfront-js-2.0`, in this order:
  1. If `host` starts with `www.`: return 301 to `https://<host without www>` + uri + query string.
  2. If uri ends with `/`: append `index.html` and pass the request on.
  3. If the last path segment has no `.`: return 301 to uri + `/` + query string.
  4. Otherwise, pass the request on unchanged.
- The query string is rebuilt from `event.request.querystring`, supporting multi-value entries.
  CloudFront parses `?flag` and `?flag=` the same way (empty value), so both come out as `flag=`.
  This normalization is documented and tested. Values are re-emitted as received (already encoded),
  never encoded twice.
- The code sticks to syntax the `cloudfront-js-2.0` runtime accepts (ES5 plus `const`/`let`, arrow
  functions and template literals). Node accepts more, so the runbook keeps the console's "Test
  function" step. The `Location` uses a relative path for rule 3 (same host) and an absolute
  URL for rule 1.
- Tests: `tests/unit/url-handler.test.mjs` reads the file, evaluates it with
  `new Function(source + '; return handler;')` (the runtime has no module system), and calls
  `handler(event)` with fixtures shaped like CloudFront events.
- **Alternatives**:
  - Lambda@Edge (heavier, costs more, and more than the constitution allows).
  - S3 website hosting endpoint with index documents (requires a public bucket, and no OAC).

## R9. HTTPS and the 404 page

- **Decision**:
  - Viewer protocol policy "Redirect HTTP to HTTPS" (FR-015).
  - Default root object `index.html`.
  - The bucket policy also grants `s3:ListBucket` to the distribution (R12), so S3 answers a missing
    key with 404 instead of 403.
  - Custom error response: only 404 from the origin → `/404.html` with response code 404 and an error
    caching TTL of 60 seconds. A 403 stays a 403 and points to an access problem (bucket policy, OAC)
    instead of looking like a missing page (FR-016).
- Minimum TLS policy `TLSv1.2_2021`, HTTP/2 and HTTP/3 on, IPv6 on.

## R10. Cache policy

- **Decision**: managed policy `CachingOptimized` (gzip + brotli, honors the origin's
  `Cache-Control` within its 1 second to 1 year range). No query strings or cookies in the cache key.
  The origin request policy is none.
- **Rationale**: HTML with `max-age=0, must-revalidate` is cached at the edge for at most the
  1-second minimum, and is invalidated on deploy anyway. Hashed files are cached for a year.

## R11. Response headers policy and CSP

- **Decision**: a custom response headers policy, stored as `infra/cloudfront/response-headers-policy.json`
  in the shape `aws cloudfront create-response-headers-policy` accepts:
  - `Strict-Transport-Security`: `max-age=31536000; includeSubDomains`, override on.
  - `X-Content-Type-Options: nosniff`.
  - `X-Frame-Options: DENY`.
  - `Referrer-Policy: strict-origin-when-cross-origin`.
  - Custom header `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`.
  - `Content-Security-Policy`:
    `default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'; upgrade-insecure-requests`
- Why `'unsafe-inline'`: the static build has about 17 inline scripts per page, and they change every
  build (spec clarification). `style-src 'unsafe-inline'` is needed for React's `style` attributes
  and any inline style tags.
- **Local parity**: `scripts/serve-headers.mjs` reads the policy file and writes the `headers` section
  of `serve.json`, so the Playwright server sends the same headers. Two exceptions: HSTS, which
  browsers ignore on `http://localhost`, and `upgrade-insecure-requests`, which would break plain
  HTTP locally. `tests/unit/infra-files.test.mjs` fails if `serve.json` drifts from the policy file.
  `tests/e2e/security-headers.spec.ts` reports `securitypolicyviolation` events to the test through
  `page.exposeBinding`, because the root page navigates away at once and an in-page array would be
  lost. It also fails on console messages that mention "Content Security Policy". It covers `/`,
  `/pt/`, `/en/` and the 404 (FR-020).
- `serve-headers.mjs` formats its output with Prettier's API, so `lint` and the drift test stay stable.
- **Alternatives**:
  - The managed `SecurityHeadersPolicy` (has no CSP).
  - A per-page `<meta>` CSP with hashes injected after build (cannot set `frame-ancestors`, and adds
    a post-build step; a possible later upgrade).

## R12. Bucket

- **Decision**:
  - Bucket `wrtecnologia-app-site` in `us-east-1` (the runbook lets the maintainer pick a name).
  - Block Public Access fully on.
  - Object ownership "bucket owner enforced" (no ACLs).
  - Default SSE-S3 encryption.
  - Versioning on, with the lifecycle rule from `infra/s3/lifecycle.json` (non-current versions
    expire after 30 days; expired delete markers removed).
  - Bucket policy grants `cloudfront.amazonaws.com`, with condition
    `AWS:SourceArn = arn:aws:cloudfront::<<ACCOUNT_ID>>:distribution/<<DISTRIBUTION_ID>>`:
    - `s3:GetObject` on `arn:aws:s3:::<<BUCKET_NAME>>/*`;
    - `s3:ListBucket` on `arn:aws:s3:::<<BUCKET_NAME>>`, so missing keys return 404 (R9).
- **Alternatives**: no versioning (spec clarification chose versioning).

## R13. Deploy role permissions (least privilege)

- **Decision**:
  - `s3:ListBucket` on `arn:aws:s3:::<<BUCKET_NAME>>`.
  - `s3:GetObject`, `s3:PutObject`, `s3:DeleteObject` on `arn:aws:s3:::<<BUCKET_NAME>>/*`.
  - `cloudfront:CreateInvalidation` and `cloudfront:GetInvalidation` on
    `arn:aws:cloudfront::<<ACCOUNT_ID>>:distribution/<<DISTRIBUTION_ID>>`.
  - Maximum session duration of 1 hour.

## R14. Placeholders

- **Decision**: `<<UPPER_SNAKE>>`, for example `<<ACCOUNT_ID>>`, `<<BUCKET_NAME>>`,
  `<<DISTRIBUTION_ID>>`, `<<OIDC_PROVIDER_ARN>>`. The test checks that every JSON file parses, and
  that the only `<<…>>` tokens are from the documented list in `infra/README.md`.

## R15. Live-site check (`scripts/check-site.ts`)

- **Decision**: `tsx scripts/check-site.ts <baseUrl> [--expect-hsts]` uses Node's `fetch` with
  `redirect: 'manual'`. It checks:
  - `/`, `/pt/`, `/en/`, `/sitemap.xml`, `/robots.txt` → 200, with the right content type.
  - `/pt` → 301 to `/pt/`.
  - `/does-not-exist/` and `/404/` → 404, with the 404 page text.
  - Security headers on `/pt/` and on one `_next/static` asset (`X-Content-Type-Options`,
    `Referrer-Policy`, `X-Frame-Options`, `Content-Security-Policy`, and HSTS when
    `--expect-hsts`).
  - `Cache-Control` of HTML vs a hashed asset, only when `--expect-cache` (the local server does not
    set it).
- It prints one line per check and exits 1 on any failure. CI runs it against the local `serve`
  (without HSTS and cache) so the script is tested on every pull request. The deploy job runs it
  against `SITE_URL` with `--expect-hsts --expect-cache`.
- `www` is not checked in CI (it needs DNS); the runbook verification step covers it with `curl`.

## R16. Cloudflare DNS

- **Decision**:
  - Apex `wrtecnologia.app` gets a CNAME to `dxxxx.cloudfront.net` (Cloudflare flattens it at the
    apex).
  - `www` gets a CNAME to the same target.
  - Both are DNS only (grey cloud).
  - ACM validation CNAMEs are added in Cloudflare, also DNS only.
  - Apex `CAA` records allowing `amazon.com` are recommended in the runbook (only needed if CAA
    records already exist).
- CloudFront pricing: the console now offers flat-rate plans next to pay-as-you-go. The runbook picks
  pay-as-you-go, whose always-free tier covers this traffic, with "price class all". The flat-rate
  plans are mentioned with a note to check their limits before switching.
- **Alternatives**:
  - Move DNS to Route 53 (costs US$ 0.50/month, and the user chose Cloudflare).
  - Proxy through Cloudflare (double CDN, the TLS chain gets more complex).

## R17. Costs (for the runbook)

- S3: a few MB stored plus requests: well under US$ 0.10/month.
- CloudFront: the always-free tier covers 1 TB transfer and 10 million requests a month; functions
  2 million invocations free.
- ACM public certificate: free. IAM/OIDC: free.
- Expected total under US$ 1/month. The runbook asks for an AWS Budget alert at US$ 5.
