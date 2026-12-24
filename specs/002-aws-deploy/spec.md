# Feature Specification: Publish the website on AWS

> **Superseded (feature 019, 2026-12-24):** the AWS infrastructure (the `infra/` files, the console runbook and their tests) moved to the `wr-tecnologia/wr-infra` repository, managed with Terraform. This repository keeps only the deploy job (build → S3 sync → CloudFront invalidation), described in `docs/deploy.md`. This document is kept as history.

**Feature Branch**: `002-aws-deploy`

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "Publish the static website built by feature 001 at https://wrtecnologia.app. The build output is uploaded to a private S3 bucket and served by CloudFront (HTTPS with an ACM certificate, Origin Access Control). DNS stays on Cloudflare in DNS-only mode, pointing to CloudFront. Every merge to main deploys automatically from GitHub Actions using OIDC (no stored AWS keys), only after the quality checks pass. A CloudFront Function rewrites directory URLs to index.html. Security headers (HSTS, CSP, X-Content-Type-Options, Referrer-Policy, frame protection) come from a CloudFront response headers policy. The maintainer creates the AWS resources by hand following a step-by-step runbook (docs/deploy.md) written for someone learning AWS; Terraform comes later as a study exercise. The agent never creates or changes AWS resources or DNS records. Cost should stay within a few dollars a month."

## Clarifications

### Session 2026-12-18

- Q: Should the content security policy allow inline scripts, or list a hash for each one? → A: Allow
  inline scripts (`'unsafe-inline'`) for scripts and styles, nothing else external. The static build
  puts about 17 inline scripts on each page and their content changes with every build, so per-page
  hashes cannot live in one CDN-wide header. The site loads no third-party code and has no user
  input, which keeps the risk low. Hash-based CSP stays a possible later upgrade.
- Q: Which edge locations should the CDN use? → A: All of them, because only the full set includes
  South America, where most visitors are. At the expected traffic the price difference is cents.
- Q: Should the bucket keep old versions of files? → A: Yes, with versions older than 30 days
  deleted automatically. It protects against an accidental delete at almost no cost. Rollback still
  happens by redeploying an earlier commit (User Story 5).
- Q: Which name is canonical, with or without `www`? → A: Without (`wrtecnologia.app`); `www`
  redirects to it (FR-014), matching the canonical URLs from feature 001.
- Q: Should the post-deploy check fail the pipeline if the live site is wrong even though the upload
  worked? → A: Yes (FR-007); a red pipeline is the alert, since there is no other monitoring.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Merging to main publishes the site (Priority: P1)

The maintainer merges a pull request into `main`. Without any manual step, the new version of the site
is live at `https://wrtecnologia.app` a few minutes later. A change that fails the quality checks
never reaches visitors.

**Why this priority**: it is the reason for the feature: the site must be online and stay current
without manual uploads.

**Independent Test**: with the AWS resources and repository settings in place, merge a visible copy
change and see it on the live site; merge a change that breaks a test and see that nothing is
published.

**Acceptance Scenarios**:

1. **Given** the AWS resources and repository settings exist, **When** a pull request is merged into
   `main` and the quality checks pass, **Then** the new build is uploaded, cached copies are
   refreshed, and the live site shows the change within 10 minutes of the merge.
2. **Given** the quality checks fail on `main`, **When** the deploy would run, **Then** nothing is
   uploaded and the live site keeps the previous version.
3. **Given** the AWS resources or repository settings do not exist yet, **When** a commit lands on
   `main`, **Then** the deploy is skipped with a clear notice and the pipeline stays green.
4. **Given** a deploy finished, **When** the pipeline checks the live site, **Then** `/`, `/pt/`,
   `/en/`, `/sitemap.xml` and an unknown URL answer as listed in
   [contracts/routes.md of feature 001](../001-landing-page/contracts/routes.md), and the pipeline fails
   loudly if they do not.
5. **Given** a file was removed from the build, **When** the next deploy runs, **Then** it is removed
   from the bucket as well.

---

### User Story 2 - Visitors get the site fast and safely over HTTPS (Priority: P1)

A visitor opens `wrtecnologia.app` (or `www.wrtecnologia.app`, or `http://`) on any device. They land
on the HTTPS site, every page URL from feature 001 works, missing pages show the bilingual 404, and
repeat visits are fast because static files are cached.

**Why this priority**: without correct URL handling the site is broken even if files are uploaded.

**Independent Test**: request each URL listed below against the live site (or the distribution's
default domain) and compare status codes, redirect targets and headers.

**Acceptance Scenarios**:

1. **Given** the site is live, **When** a visitor opens `http://wrtecnologia.app/pt/`, **Then** they
   are redirected to `https://wrtecnologia.app/pt/`.
2. **Given** the site is live, **When** a visitor opens `https://www.wrtecnologia.app/en/#clients`,
   **Then** they are permanently redirected to `https://wrtecnologia.app/en/` (the browser keeps the
   `#clients` part).
3. **Given** the site is live, **When** a visitor opens `/pt` (no trailing slash), **Then** they are
   permanently redirected to `/pt/`, keeping any query string.
4. **Given** the site is live, **When** a visitor opens `/`, `/pt/` or `/en/`, **Then** the matching
   `index.html` is served with status 200.
5. **Given** the site is live, **When** a visitor opens a URL that does not exist, **Then** the
   bilingual 404 page is shown with status 404.
6. **Given** a file under `/_next/static/` is requested twice, **When** it is served, **Then** browsers
   and the CDN may keep it for a year; HTML, `sitemap.xml` and `robots.txt` are always revalidated so a
   deploy is visible at once.
7. **Given** the site is live, **When** someone requests a file from the bucket directly (bypassing the
   CDN), **Then** access is denied.

---

### User Story 3 - The maintainer sets up AWS once by following a runbook (Priority: P2)

The maintainer, who is learning AWS, follows `docs/deploy.md` step by step in the AWS console and in
Cloudflare. Each step says what to click or type, what the piece is for, and how to check it worked.
At the end, the site is live and the pipeline can deploy without any long-lived AWS key stored
anywhere.

**Why this priority**: the agent may not touch AWS or DNS (constitution), so the runbook is the only
path to production. It also doubles as study material.

**Independent Test**: a person who has not set up CloudFront before follows the runbook on a fresh
AWS account and gets a working site without asking questions.

**Acceptance Scenarios**:

1. **Given** an AWS account and access to the Cloudflare zone, **When** the maintainer follows the
   runbook in order, **Then** they create: the certificate, the bucket, the function, the headers
   policy, the distribution, the identity provider and role for GitHub, the DNS records, and the
   repository settings, and each step ends with a check.
2. **Given** the runbook is complete, **When** the role's permissions are inspected, **Then** it can
   only upload to this one bucket and refresh this one distribution, and only a workflow run from
   `main` of this repository can use it.
3. **Given** the policy documents the runbook refers to, **When** they are copied into the console,
   **Then** only clearly marked placeholders (account ID, bucket name, distribution ID) need to be
   replaced.

---

### User Story 4 - Pages carry security headers without breaking (Priority: P3)

Every response carries security headers (HSTS, a content security policy, no MIME sniffing, a strict
referrer policy, no framing by other sites). The site keeps working with those headers: theme,
language redirect, menu, and fonts all work, and the browser reports no blocked resources.

**Why this priority**: it hardens the site and is checked by security scanners, but the site works
without it.

**Independent Test**: serve the build locally with the same headers and run the page tests while
watching for blocked-resource reports; then check the live headers after deploy.

**Acceptance Scenarios**:

1. **Given** the headers are applied, **When** `/`, `/pt/`, `/en/` and the 404 page load, **Then** the
   browser reports no content-security-policy violation and every feature from feature 001 works.
2. **Given** the site is live, **When** its headers are inspected, **Then** HSTS (at least one year),
   the content security policy, `X-Content-Type-Options: nosniff`, `Referrer-Policy:
   strict-origin-when-cross-origin` and frame protection are present on HTML and on static files.

---

### User Story 5 - A bad release can be undone (Priority: P3)

If a release goes out with a problem that the checks did not catch, the maintainer can put the
previous version back in a few minutes without AWS console work.

**Why this priority**: rare, but without it a broken site could stay up for a long time.

**Independent Test**: run the deploy manually for an earlier commit and see the live site return to
that version.

**Acceptance Scenarios**:

1. **Given** a broken release, **When** the maintainer runs the deploy workflow manually and picks an
   earlier commit of `main`, **Then** that commit is built, checked and published the same way as a
   normal deploy.
2. **Given** a deploy is running, **When** another merge lands, **Then** the deploys run one after the
   other, never at the same time, and the last merge wins.

### Edge Cases

- The deploy upload fails halfway (network, permission): the job fails, cached copies are not
  refreshed, and the next successful deploy fixes the bucket. Old hashed files stay until the next
  full sync, so pages cached by browsers keep working.
- A visitor has an old page open while a deploy happens: old hashed files are deleted only after
  the new pages are uploaded and the CDN is refreshed, so a page loaded before that still finds its
  files; HTML is always revalidated, so the next load gets the new version.
- The certificate is still pending validation: the runbook says to wait and how to check, and the
  distribution step comes after it.
- The maintainer turns the Cloudflare proxy on (orange cloud) by mistake: the runbook warns against
  it and says how to spot it (response headers show Cloudflare instead of CloudFront).
- Repository settings are partly filled (role set, bucket missing): the deploy is skipped with a
  notice that names what is missing, never a half-configured upload.
- A request for a path with a dot in the last segment that does not exist (`/foo.png`): 404 page, no
  redirect.
- A request for `/index.html` or `/pt/index.html`: served as is (no redirect loop).
- The pull request workflow from a fork: never gets AWS credentials.
- A workflow added on another branch that asks for the `production` environment: GitHub refuses the
  job because the environment only accepts `main`.
- Rollback to a commit from before this feature: not supported (that commit has no deploy job or
  check script); the runbook says so.

## Requirements *(mandatory)*

### Functional Requirements

**Pipeline**

- **FR-001**: Every push to `main` MUST run the existing quality checks and, only if they all pass,
  build once and publish that build.
- **FR-002**: The pipeline MUST authenticate to AWS with short-lived credentials issued for the
  workflow run (OIDC). No long-lived AWS key may be stored in the repository or its settings.
- **FR-003**: The account, bucket, distribution and role identifiers MUST be read from repository
  variables. If any is missing, the deploy MUST be skipped with a notice that names the missing
  variables, and the pipeline MUST stay green.
- **FR-004**: The upload MUST mirror the build output: new and changed files uploaded, files no
  longer in the build deleted (hashed static files last, see FR-006).
- **FR-005**: The upload MUST set caching per file type:
  - `/_next/static/**`: cacheable for one year, immutable.
  - HTML, `.txt` (React Server Component payloads), `sitemap.xml`, `robots.txt`: no caching without
    revalidation.
  - Everything else (images, icons, fonts outside `_next/static`): cacheable for one day.
  - Content types MUST match file extensions (HTML, CSS, JS, PNG, XML, TXT, WOFF2).
  - Build files that only duplicate the 404 page (`404/index.html`, `_not-found/index.html`) MUST NOT
    be published, so `/404/` does not answer 200.
- **FR-006**: After the upload, the pipeline MUST refresh the CDN's cached copies with a single
  wildcard request (one billable path), then remove hashed files under `/_next/static/` that are no
  longer in the build.
- **FR-007**: After the refresh, the pipeline MUST check the live site (status codes for `/`,
  `/pt/`, `/en/`, `/pt` redirect, `/sitemap.xml`, `/robots.txt`, an unknown URL, and the presence of
  the security headers) and fail if any check fails.
- **FR-008**: Deploys MUST never run in parallel; a newer deploy waits for the running one.
- **FR-009**: The maintainer MUST be able to run the deploy by hand for a chosen commit of `main`
  (rollback). Commits that are not on `main` MUST be rejected.
- **FR-010**: Pull request runs, including those from forks, MUST NOT be able to obtain AWS
  credentials.
- **FR-011**: The deploy job MUST run in a named GitHub environment (`production`) so that its runs
  are listed and the role can trust that environment.

**URL handling at the CDN**

- **FR-012**: A request whose path ends with `/` MUST be served from that folder's `index.html`.
- **FR-013**: A request whose last path segment has no file extension and no trailing slash MUST be
  permanently redirected (301) to the same path with a trailing slash, keeping the query string.
- **FR-014**: Requests to `www.wrtecnologia.app` MUST be permanently redirected to
  `https://wrtecnologia.app` with the same path and query string.
- **FR-015**: HTTP requests MUST be redirected to HTTPS.
- **FR-016**: A request for a missing object MUST return the build's `404.html` with status 404,
  while an access problem between the CDN and the bucket MUST still show up as an error (403) instead
  of being disguised as a missing page.
- **FR-017**: The URL handling code MUST hold no other logic (no language detection: that stays in the
  browser, per feature 001) and MUST be covered by automated tests that run in CI.

**Security**

- **FR-018**: The bucket MUST block all public access; only the distribution may read it.
- **FR-018a**: The bucket MUST keep previous versions of objects and delete versions that have
  been non-current for 30 days.
- **FR-019**: Every response MUST carry:
  - `Strict-Transport-Security: max-age=31536000; includeSubDomains` (preload not requested yet).
  - A content security policy that allows only the site's own origin for scripts, styles, fonts,
    images and connections, plus inline scripts and styles (see Clarifications) and `data:` images.
    Framing by other sites, plugins (`object-src`), `base-uri` changes and form submissions are
    blocked.
  - `X-Content-Type-Options: nosniff`.
  - `Referrer-Policy: strict-origin-when-cross-origin`.
  - `X-Frame-Options: DENY`.
  - `Permissions-Policy` that turns off camera, microphone, geolocation and payment.
- **FR-020**: The content security policy MUST be tested locally against the build: the page tests
  run with the same headers and fail on any violation.
- **FR-021**: The role used by the pipeline MUST allow only: listing, reading, writing and deleting
  objects in the site bucket, and creating invalidations on the site distribution. Its trust MUST be
  limited to this repository's `production` environment, and that environment MUST accept
  deployments only from the `main` branch, so a workflow on any other branch cannot obtain
  credentials.

**Runbook and infrastructure documents**

- **FR-022**: `docs/deploy.md` MUST be written in Portuguese, in plain language, for the maintainer.
  It covers, in order: overview diagram, costs, prerequisites, certificate, bucket, function, headers
  policy, distribution, bucket policy, GitHub identity provider and role, Cloudflare DNS, repository
  variables and environment, first deploy, verification, rollback, troubleshooting, and how to tear it
  all down.
- **FR-023**: Each runbook step MUST say what the resource is for, what to fill in, and how to check
  it worked.
- **FR-024**: Every policy or configuration the runbook asks the maintainer to paste (bucket policy,
  role trust and permission policies, headers policy, function code) MUST live in the repository as a
  file, with placeholders in one obvious format, so the runbook and the pipeline use the same source.
- **FR-025**: The repository MUST record the infrastructure decisions in `docs/decisions.md` and
  update the README's deployment section.

### Key Entities

- **Site bucket**: private storage holding the build output; one per environment (only production
  for now).
- **Distribution**: the CDN in front of the bucket; holds the certificate, the alternate domains
  (`wrtecnologia.app`, `www.wrtecnologia.app`), the URL function and the headers policy.
- **URL function**: tiny code that runs on each viewer request to rewrite folder URLs, add trailing
  slashes and redirect `www`.
- **Headers policy**: the set of security headers attached to every response.
- **Deploy role**: the AWS identity the pipeline assumes through GitHub's identity provider.
- **Repository variables**: non-secret identifiers (AWS region, role ARN, bucket name,
  distribution ID, site URL) that switch the deploy on.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A merged change is visible on the live site within 10 minutes, with no manual step.
- **SC-002**: 100% of failing pipelines publish nothing.
- **SC-003**: Every URL scenario in User Story 2 returns the expected status and target on the live
  site, checked automatically after each deploy.
- **SC-004**: The live site gets grade A or better on a public security-headers scan.
- **SC-005**: The live site keeps the feature 001 Lighthouse scores (95+ in all four categories,
  mobile).
- **SC-006**: Monthly AWS cost stays under US$ 2 at the expected traffic (under 10,000 visits a
  month), excluding the domain.
- **SC-007**: Rolling back to an earlier commit takes under 10 minutes from the moment the
  maintainer starts it.
- **SC-008**: No AWS access key exists in the repository, its settings, or the runbook.

## Assumptions

- The maintainer has (or creates) an AWS account with billing alerts and can sign in to the
  console; the runbook tells them to enable MFA on the root user and to work as an IAM user or
  Identity Center user.
- The domain `wrtecnologia.app` stays registered and managed on Cloudflare; the `.app` top-level
  domain already requires HTTPS in browsers (HSTS preload list), which matches this design.
- Region: `us-east-1` for the certificate (a CDN requirement); the bucket also lives in
  `us-east-1` to keep the runbook simple. The CDN uses all edge locations so visitors in Brazil are
  served from South America.
- Only production exists. Preview environments per pull request remain an open question
  (`docs/open-questions.md`).
- Terraform is out of scope; the runbook is written so it can later be translated resource by
  resource.
- Out of scope: e-mail on the domain, analytics, Cloudflare proxy features, WAF (cost), access logs
  (can be added later; the runbook mentions the option).
