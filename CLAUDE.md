# CLAUDE.md — site-institucional

Projeto: site institucional estático da WR Tecnologia (Next.js + TypeScript + Tailwind, export estático, PT/EN).

Regras permanentes:
- Seguir o fluxo do Spec Kit (`/speckit.*`). Nada de código sem spec e tasks aprovadas.
- Seguir `../PADROES.md` (branches, Conventional Commits em inglês, um commit por tarefa).
- **Nunca rodar `git push`**, nunca mexer em DNS, servidor, chaves ou `.env` reais.
- Código, commits, README e specs em inglês. Conversa comigo em português.
- Referência visual e de conteúdo: `brand/prototipo-site.html` e `brand/identidade-visual.html`.
- Antes de cada commit: `npm run lint`, `npm run build` e os testes precisam passar.
- Registrar toda decisão técnica relevante em `docs/decisions.md` (contexto, decisão, alternativas, consequência), em português simples, para eu estudar de manhã.
- Se travar numa decisão de produto (texto, número, cliente), não inventar: anotar em `docs/open-questions.md` e seguir com o resto.
