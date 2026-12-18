# Implementation Plan: Plain-language copy

**Branch**: `010-plain-language-copy` | **Spec**: [spec.md](./spec.md)

## Constitution Check

Copy only; PT/EN parity kept; no new dependencies. ✓

## Design

- `src/i18n/dictionaries/pt.ts` and `en.ts`: meta.description, hero.subtitle, hero.stats, hero.visual (codeFile, codeStatus, liveChip), services migration + full-stack items, solutions MCP highlight, about.role/bio1Pre/bio1Post/bio2, footer.description — exact strings in spec US1.
- Tests: `home.spec.ts` (hero subtitle fragment, stats labels, service titles), `hero.spec.ts` (chip lookup by 'live in production' → dictionary value), any other literal checks found by grep; new test in `home.spec.ts`: page text of each locale contains none of the FR-001 terms (case-insensitive, whole words), checked on `document.body.innerText`.
- Visual check at 320, 390, 1024, 1280 for the hero stats row.
- Docs: decision 040; open-questions entry with the new copy; resolve the earlier "fullstack repeated in role and bio" question.
