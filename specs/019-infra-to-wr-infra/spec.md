# Feature Specification: Move the AWS infrastructure to wr-infra

**Feature Branch**: `019-infra-to-wr-infra`
**Created**: 2026-12-24
**Status**: Implemented
**Input**: Owner: "The site's AWS infrastructure moves to a separate repository (wr-tecnologia/wr-infra), managed with Terraform. Remove the infra/ folder from this repository and adjust what depends on it: delete tests/unit/url-handler.test.mjs and tests/unit/infra-files.test.mjs; in scripts/serve-headers.mjs keep the security headers inside the script (copy the values from response-headers-policy.json) so local testing keeps working; in docs/deploy.md, docs/decisions.md and README.md replace the manual step-by-step with a note that the infra lives in wr-infra and this repository only deploys the files (build → S3 → CloudFront invalidation). Keep specs/002-aws-deploy as history, with a note at the top saying it was superseded. Run lint, tests and build at the end."

## User Scenarios & Testing _(mandatory)_

### User Story 1 - This repository only ships the site (Priority: P1)

A maintainer reading this repository finds no AWS resource definitions. The docs say plainly that the bucket, CDN, certificate, URL function, headers policy, deploy role and DNS live in `wr-tecnologia/wr-infra` (Terraform), and that this repository's job is build → sync to S3 → CloudFront invalidation.

**Acceptance Scenarios**:

1. **Given** the repository, **Then** `infra/`, `tests/unit/url-handler.test.mjs` and `tests/unit/infra-files.test.mjs` no longer exist and nothing references them.
2. **Given** `docs/deploy.md`, **Then** it no longer has the console step-by-step; it states where the infra lives, what the deploy job does, the five GitHub environment variables it needs (filled from wr-infra), how to roll back and how to check the live site.
3. **Given** `README.md`, **Then** the Deployment section and the scripts table say the same, without links to `infra/`.
4. **Given** `docs/decisions.md`, **Then** a new decision records the move, and the earlier decisions about the manual console setup and the `infra/` files are marked as superseded by it (the log keeps its history).
5. **Given** `specs/002-aws-deploy/spec.md` and `plan.md`, **Then** each starts with a note that the infrastructure part was superseded by feature 019 and moved to wr-infra.

### User Story 2 - Local tests keep the production headers (Priority: P1)

The Playwright server still sends the same security headers as production, so the content security policy keeps being enforced in every test.

**Acceptance Scenarios**:

1. **Given** `npm run serve-headers`, **Then** it writes a `serve.json` identical to the current one, with the header values now defined inside `scripts/serve-headers.mjs`.
2. **Given** a change to the headers in the script without regenerating `serve.json`, **Then** a unit test fails (the guarantee that used to live in `infra-files.test.mjs`).

### Edge Cases

- The CI deploy job stays as is (it only needs the five variables); its notices point to wr-infra instead of the console guide.
- The headers in the script must be kept in step with wr-infra by hand; the script says so in a comment.
- The constitution's hosting rules still describe the production setup; they gain a pointer to wr-infra (PATCH bump).

## Requirements _(mandatory)_

- **FR-001**: Delete `infra/` and the two unit tests.
- **FR-002**: `scripts/serve-headers.mjs` defines the production header values itself (CSP without `upgrade-insecure-requests` locally, no HSTS locally, as today) and `serve.json` stays byte-identical.
- **FR-003**: New `tests/unit/serve-headers.test.mjs` checks `serve.json` matches the script's output and that the CSP keeps the expected directives.
- **FR-004**: `docs/deploy.md` is rewritten as a short Portuguese note (infra in wr-infra, deploy flow, variables, rollback, live check); `README.md` and the CI comments/notices updated.
- **FR-005**: Decision 049 added; decisions 007 and 030 get a "superseded by 049" line; 025, 028 and 029 (still true in production) get "implementation moved to wr-infra (049)"; the wrong "decisão 008" references to the Terraform study become 007; `docs/open-questions.md` "Conta AWS" item points to wr-infra.
- **FR-006**: `specs/002-aws-deploy/spec.md`, `plan.md` and `quickstart.md` get a superseded note at the top; nothing else in 002 changes.
- **FR-007**: Constitution 4.0.1: the hosting section says the infrastructure is managed in `wr-tecnologia/wr-infra` with Terraform, and "infrastructure changes are documented for the maintainer to apply" becomes "infrastructure changes go to wr-infra, applied by the maintainer".
- **FR-008**: `docs/deploy.md` keeps, as the contract wr-infra must meet: the role trust `sub` `repo:wr-tecnologia/site-institucional:environment:production` and audience; exactly six role actions; the `production` environment rule allowing only `main` (and why); what CloudFront must do (folder index, `/pt` → `/pt/`, `www` → apex, HTTP → HTTPS, 404 page, security headers); the deploy-side troubleshooting rows; the rollback caveats (7-day artifact, queued run discarded).

## Success Criteria _(mandatory)_

- **SC-001**: `grep -r "infra/"` outside `specs/` and the decisions history finds only references to the `wr-infra` repository.
- **SC-002**: `npm run lint`, `npm run typecheck`, `npm run build`, `npm test` pass; `git diff serve.json` is empty after `npm run serve-headers`.
