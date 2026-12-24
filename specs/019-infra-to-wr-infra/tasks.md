# Tasks: Move the AWS infrastructure to wr-infra

- [ ] T001 [US2] Inline the header values in `scripts/serve-headers.mjs`; add `tests/unit/serve-headers.test.mjs`; `serve.json` unchanged — commit `refactor(scripts): keep local security headers in the serve script`
- [ ] T002 [US1] Remove `infra/`, `tests/unit/url-handler.test.mjs`, `tests/unit/infra-files.test.mjs` — commit `chore(infra): move aws infrastructure to the wr-infra repository`
- [ ] T003 [US1] Rewrite `docs/deploy.md`; update `README.md` and `.github/workflows/ci.yml` notices — commit `docs(deploy): point the infrastructure to wr-infra`
- [ ] T004 [US1] Decision 049 and superseded notes in `docs/decisions.md`; `docs/open-questions.md`; notes at the top of `specs/002-aws-deploy/spec.md` and `plan.md`; constitution 4.0.1 — commit `docs: record the move of the infrastructure to wr-infra`
