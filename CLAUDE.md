# CLAUDE.md — site-institucional

Projeto: site institucional estático da WR Tecnologia (Next.js + TypeScript + Tailwind, export estático, PT/EN).

Regras permanentes:
- Seguir o fluxo do Spec Kit (skills `/speckit-*`) e a constituição em `.specify/memory/constitution.md`. Nada de código sem spec, plan e tasks revisados.
- Antes de implementar: revisão cega (agente independente) de spec, plan e tasks. Antes do merge: revisão cega do PR.
- Seguir `../PADROES.md` (branches, Conventional Commits em inglês, um commit por tarefa).
- Toda mudança sai de uma branch criada da `main` e entra por PR com **squash merge**, só com o CI verde. O agente pode dar push das branches e fazer o merge; **nunca dar push direto na `main`** nem force push.
- Commits e títulos de PR em Conventional Commits, em inglês. Sem linha de coautor nos commits e sem mencionar o Claude na descrição do PR; a descrição segue `.github/pull_request_template.md`.
- Nunca mexer em DNS, servidor, chaves ou `.env` reais.
- Código, commits, README e specs em inglês. Conversa comigo em português.
- Referência visual e de conteúdo: `brand/prototipo-site.html` e `brand/identidade-visual.html`.
- Antes de cada commit: `npm run lint`, `npm run typecheck`, `npm run build` e `npm test` precisam passar.
- Registrar toda decisão técnica relevante em `docs/decisions.md` (contexto, decisão, alternativas, consequência), em português simples, para eu estudar de manhã.
- Se travar numa decisão de produto (texto, número, cliente), não inventar: anotar em `docs/open-questions.md` e seguir com o resto.
