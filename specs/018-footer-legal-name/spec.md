# Feature Specification: Legal name and CNPJ in the footer

**Feature Branch**: `018-footer-legal-name`
**Created**: 2026-12-24
**Status**: Implemented
**Input**: Owner: "the legal name and CNPJ are in my Google Drive". Source: the Junta Comercial certificate (Certidão de Inteiro Teor) and the service contracts: **WR TECNOLOGIA LTDA**, CNPJ **49.613.025/0001-50**.

## User Scenarios & Testing _(mandatory)_

### User Story 1 - A visitor can identify the company legally (Priority: P1)

A prospective client checking who stands behind the site finds the registered company name and CNPJ in the footer's bottom line, in both languages.

**Acceptance Scenarios**:

1. **Given** /pt/ or /en/, **Then** the footer bottom line reads "© {year} WR Tecnologia Ltda. · CNPJ 49.613.025/0001-50", with "CNPJ" and the number never split across lines (the year stays live).
2. **Given** a 320 px screen, **Then** the line wraps cleanly with no horizontal scroll.

### Edge Cases

- The registered address (a fiscal address in São Paulo) is not shown; the footer keeps "João Pessoa, PB".
- "CNPJ" is a proper name of the Brazilian registry and is kept in English too, as dictionary copy (`footer.cnpjLabel`) with an `<abbr title>` explaining it (`footer.cnpjTitle`).

## Requirements _(mandatory)_

- **FR-001**: `site.company` holds `legalName` ("WR Tecnologia Ltda.", the usual abbreviation of "Limitada") and `cnpj` ("49.613.025/0001-50") as the single source.
- **FR-002**: The footer bottom line shows the legal name and CNPJ after the live year, in both locales, in the existing muted mono style.
- **FR-003**: Tests check the text in both locales and no horizontal scroll at 320 px; `docs/open-questions.md` closes the legal name, country label and logo authorization items.

## Success Criteria _(mandatory)_

- **SC-001**: The CNPJ appears exactly once per page, in the footer, on /pt/ and /en/.
- **SC-002**: axe and the existing footer tests keep passing.
