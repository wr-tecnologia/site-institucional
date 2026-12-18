# Operations Requirements Quality Checklist: Publish the website on AWS

**Purpose**: Check pipeline, runbook and failure-handling requirements before tasks
**Created**: 2026-12-18
**Feature**: [spec.md](../spec.md)

`[x]` means the reviewer judged the requirement quality acceptable. It does not mean the work is
implemented.

## Pipeline

- [x] CHK001 Is "publish only after checks pass" defined so that the tested build is the published build? [Clarity, Spec FR-001, research R1]
- [x] CHK002 Is the behavior with missing configuration specified, including what the notice says? [Completeness, Spec FR-003, US1-3]
- [x] CHK003 Are cache rules defined for every file type in the build output? [Coverage, Spec FR-005, contracts/cdn.md]
- [x] CHK004 Is the order of upload, refresh and cleanup specified so open pages keep working? [Edge Case, Spec FR-006, Edge Cases]
- [x] CHK005 Is concurrent-deploy behavior specified (queue, never cancel)? [Completeness, Spec FR-008, research R2]
- [x] CHK006 Is the post-deploy verification list explicit and does a failure turn the pipeline red? [Measurability, Spec FR-007]
- [x] CHK007 Is the time to go live quantified? [Measurability, Spec SC-001]
- [x] CHK008 Is the failure mode "upload partly done" described, with how it is recovered? [Edge Case, Spec Edge Cases, data-model.md state]
- [x] CHK009 Is the verification step itself tested before it is trusted in production? [Coverage, research R15]

## URL handling

- [x] CHK010 Are trailing-slash, `www`, HTTP and missing-file behaviors each specified with status codes? [Completeness, Spec FR-012–FR-016, contracts/cdn.md]
- [x] CHK011 Is the query string's fate defined for every redirect? [Clarity, Spec FR-013, FR-014, contracts/cdn.md]
- [x] CHK012 Are files with dots and `index.html` paths covered so there is no redirect loop? [Edge Case, Spec Edge Cases]

## Runbook

- [x] CHK013 Is the runbook's audience, language and section order defined? [Completeness, Spec FR-022]
- [x] CHK014 Does every runbook step require a purpose and a check? [Measurability, Spec FR-023]
- [x] CHK015 Is there a single source for the pasted policies, shared by runbook and pipeline? [Consistency, Spec FR-024]
- [x] CHK016 Are teardown, rollback and troubleshooting (including the Cloudflare proxy mistake) required? [Coverage, Spec FR-022, Edge Cases]
- [x] CHK017 Is the expected cost stated with a ceiling and an alert? [Measurability, Spec SC-006, research R17]

## Notes

- All items passed after the FR-006 clarification on cleanup order (commit "order static file
  cleanup after the cache refresh").
