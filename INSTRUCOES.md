# Site institucional WR Tecnologia — como começar

> **Histórico.** Este arquivo é o briefing inicial. Várias partes foram substituídas: deploy em S3 + CloudFront em vez de Docker/droplet, versões mais recentes em vez de Next 15, skills `/speckit-*`, push e squash merge feitos pelo agente. A fonte da verdade é `.specify/memory/constitution.md` e `docs/decisions.md` (decisões 003, 004, 005, 009, 010, 011, 012).

## Decisão de stack

**Next.js (App Router) + TypeScript + Tailwind CSS, com exportação estática (`output: 'export'`).**

Por quê:
- É um site estático (sem banco, sem login), então o Next gera HTML puro no build: rápido, barato e bom para SEO.
- Next.js é um gap que eu tenho no LinkedIn. Este site vira prova real de Next em produção (SSG, metadata/SEO, i18n, otimização de imagens).
- React + TypeScript reforçam a stack que eu já declaro.
- Se um dia precisar de algo dinâmico (formulário, blog), é só desligar o export estático e usar rotas do Next.

Deploy: imagem Docker com Nginx servindo a pasta `out/`, no droplet da DigitalOcean, atrás de um proxy (Caddy) com HTTPS automático, no domínio **wrtecnologia.app**. Deploy automático pelo GitHub Actions via SSH.

Repositório: na organização **wr-tecnologia** (é produto da empresa), público.

## Material de referência (já está em `brand/`)

- `brand/prototipo-site.html` → protótipo feito no Claude Design (textos PT/EN, seções, layout). É a referência visual e de conteúdo.
- `brand/identidade-visual.html` → identidade visual completa.
- Logos: `wr-icon-*.png`, `wr-mark-gradient.png`, `wr-mark-ink.png`, `wr-mark-white.png`, `wr-avatar-*.png`.
- Cores: gradiente `#7C5CFC → #C13BFF`; fundo escuro `#0A0816` / `#13102A`; texto claro `#F4F2FF`, `#C8C2E8`; secundários `#8B7FD6`, `#7C7599`.
- Fontes: **Sora** (títulos/texto), **JetBrains Mono** (rótulos, números), IBM Plex Sans (apoio). Todas do Google Fonts → usar `next/font`.

Experiência: usar **6+ anos** (igual ao LinkedIn). O protótipo já foi ajustado.

## Passo a passo no terminal

```bash
cd ~/"codigo/wr tecnologia/site-institucional"
git init -b main   # (já feito)

# 1. Instalar o Spec Kit no projeto (confira antes com: uv --version)
uvx --from git+https://github.com/github/spec-kit.git specify init --here --ai claude

# 2. Abrir o Claude Code
claude
```

Dentro do Claude Code, nesta ordem:

### 2.1 Constituição
```
/speckit.constitution Static marketing site for WR Tecnologia, a software studio. Principles: content in Portuguese and English with the same structure; static export only (no server runtime); Lighthouse 95+ on performance, accessibility, best practices and SEO; WCAG AA contrast; mobile first; brand tokens from brand/identidade-visual.html (colors, Sora and JetBrains Mono); no tracking scripts without consent; every change covered by build + lint + Playwright smoke test in CI; Conventional Commits as in ../PADROES.md; English for code, commits and README.
```

### 2.2 Spec
```
/speckit.specify Institutional one-page website for WR Tecnologia based on brand/prototipo-site.html. Sections: header with language switch (PT/EN), hero with badge "available for new projects", headline, subtitle and two CTAs (WhatsApp and e-mail), three stats, services (custom software, migration & maintenance, applied AI, end-to-end full stack), about the founder (Wesley Ribeiro, Founder & CEO), clients by industry, final call to action and footer. Visitors are small and mid-size companies in Brazil and abroad looking for a software partner. Each language must have its own URL (/pt and /en) for SEO, with correct metadata, Open Graph image and sitemap.
```

### 2.3 Depois
```
/speckit.clarify
/speckit.plan Next.js 15 App Router with TypeScript, Tailwind CSS v4, static export (output: 'export'), next/font for Sora and JetBrains Mono, i18n with dictionary files per locale and routes /pt and /en, next-sitemap, ESLint + Prettier, Playwright smoke tests, Dockerfile multi-stage (node build → nginx:alpine serving out/), docker-compose for local preview on port 3000, GitHub Actions: lint + build + tests on PR, and deploy to a DigitalOcean droplet over SSH on push to main.
/speckit.tasks
/speckit.analyze
/speckit.implement
```

## Regras para a sessão noturna

- Ler `CLAUDE.md` e `../PADROES.md` antes de começar.
- Um commit por tarefa, Conventional Commits, **sem push**.
- Registrar decisões em `docs/decisions.md`.
- Não tocar em DNS, servidor nem segredos — o deploy eu configuro com calma de dia.

## De manhã

Seguir a seção "Revisão de manhã" do `../PADROES.md`. Depois do primeiro deploy: post no LinkedIn sobre o site (Next.js estático + Docker + CI) e adicionar no Featured.
