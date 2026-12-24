# Tasks: Move the AWS infrastructure to wr-infra

- [ ] T001 [US1] [US2] Remove `infra/`, `tests/unit/url-handler.test.mjs` and `tests/unit/infra-files.test.mjs`; inline the header values in `scripts/serve-headers.mjs`; add `tests/unit/serve-headers.test.mjs`; `serve.json` unchanged (one commit, so every commit passes) — commit `chore(infra): move aws infrastructure to the wr-infra repository`
- [ ] T002 [US1] Rewrite `docs/deploy.md`; update `README.md` and `.github/workflows/ci.yml` notices — commit `docs(deploy): point the infrastructure to wr-infra`
- [ ] T003 [US1] Decision 049 and notes in `docs/decisions.md`; `docs/open-questions.md`; notes at the top of `specs/002-aws-deploy/spec.md`, `plan.md`, `quickstart.md`; constitution 4.0.1 — commit `docs: record the move of the infrastructure to wr-infra`
