# Security Requirements Quality Checklist: Publish the website on AWS

**Purpose**: Check that the security requirements are complete, clear and testable before tasks
**Created**: 2026-12-18
**Feature**: [spec.md](../spec.md)

`[x]` means the reviewer judged the requirement quality acceptable. It does not mean the work is
implemented.

## Identity and access

- [x] CHK001 Is the ban on long-lived AWS keys stated as a testable requirement? [Clarity, Spec FR-002, SC-008]
- [x] CHK002 Is the scope of the deploy role's permissions listed action by action and resource by resource? [Completeness, Spec FR-021, contracts/pipeline.md]
- [x] CHK003 Is it specified which workflow runs may assume the role (repository + environment), and that pull requests and forks may not? [Coverage, Spec FR-010, FR-011, FR-021]
- [x] CHK004 Is the manual rollback limited to commits already on `main`? [Edge Case, Spec FR-009]
- [x] CHK005 Are console-access practices for the maintainer (MFA on root, non-root user) documented as assumptions? [Assumption, Spec Assumptions]

## Data exposure

- [x] CHK006 Is direct bucket access required to be denied, with a way to verify it? [Measurability, Spec US2-7, FR-018, quickstart step 6]
- [x] CHK007 Is the bucket policy required to trust one distribution only? [Clarity, contracts/cdn.md]
- [x] CHK008 Is it stated that repository variables are non-secret identifiers and why? [Clarity, data-model.md]

## Headers

- [x] CHK009 Are all required headers listed with exact values? [Completeness, Spec FR-019, contracts/cdn.md]
- [x] CHK010 Is the CSP's `'unsafe-inline'` exception justified and recorded as revisitable? [Consistency, Spec Clarifications, docs/open-questions.md]
- [x] CHK011 Is there a requirement that the CSP be tested against the real build before release? [Measurability, Spec FR-020]
- [x] CHK012 Is it specified that headers also apply to error responses and static files? [Coverage, Spec US4-2, contracts/cdn.md]
- [x] CHK013 Is HSTS `preload` explicitly excluded, with the reason? [Clarity, Spec FR-019, Assumptions (.app is already preloaded)]

## Supply chain

- [x] CHK014 Are third-party deploy actions avoided or justified? [Consistency, research R6]
- [x] CHK015 Are the GitHub Actions used pinned to major versions from their official publishers? [Completeness, plan Technical Context]

## Notes

- CHK016 and CHK017 were added after the blind design review. They are closed by the FR-021 wording, research R3/R4 and the runbook step 9.
