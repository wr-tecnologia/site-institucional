# Implementation Plan: Legal name and CNPJ in the footer

**Branch**: `018-footer-legal-name` | **Spec**: [spec.md](./spec.md)

- `src/content/site.ts`: `company: { legalName: 'WR Tecnologia Ltda', cnpj: '49.613.025/0001-50' }` in the type and the value.
- `src/components/Footer.tsx`: first bottom paragraph becomes `© <LiveYear/> {site.company.legalName} · CNPJ {site.company.cnpj}`; the CNPJ wrapped in `whitespace-nowrap` so the number never splits.
- `tests/e2e/footer.spec.ts`: text in both locales (CNPJ count 1 on the page), and 320 px no horizontal scroll (`expectNoHorizontalScroll`).
- Docs: decision 048 (source of the data, address left out), open questions closed.
- Constitution: no principle affected.
