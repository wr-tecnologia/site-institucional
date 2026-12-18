# Feature Specification: Plain-language copy

**Feature Branch**: `010-plain-language-copy`
**Created**: 2026-12-18
**Status**: Draft
**Input**: Owner: "Terms like years of experience, full stack, in production, tests passing, app.ts — do they make sense on an institutional site? People outside tech may not get them. Better: 6+ years in the market, solutions for every platform, etc."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A business owner understands every line (Priority: P1)

A visitor who is not a developer (the company owner or manager who hires WR) reads the page without meeting developer jargon.

**Acceptance Scenarios**:

1. **Given** the hero, **Then** the stats read (PT / EN):
   - "6+" · "anos de atuação no mercado" / "years in the industry"
   - "Web e mobile" · "todas as plataformas, com IA" / "Web & mobile" · "every platform, with AI" (short value so it does not wrap inside itself at 320 px; "Todas as plataformas" and "Multiplataforma" were tried and were too long)
   - "Grande escala" · "sistemas que não podem parar" / "Large scale" · "systems that can't go down"
2. **Given** the hero visual, **Then** the code card is titled "Seu sistema" / "Your system" (not a file name), its status line reads "tudo certo" / "all good" (short: the line cannot wrap inside a ~110 px card at 320 px), and the chip reads "no ar" / "live".
3. **Given** the hero subtitle and page description (meta.description: "Sistemas e aplicativos sob medida para o seu negócio, do planejamento ao lançamento, com inteligência artificial onde faz diferença." / "Custom systems and apps for your business, from planning to launch, with AI where it makes a difference."), **Then** "do levantamento ao deploy" / "from discovery to deploy" becomes "do planejamento ao lançamento" / "from planning to launch", and "sistemas web e mobile" / "web and mobile systems" becomes "sistemas e aplicativos" / "systems and apps".
4. **Given** the services, **Then**:
   - the fourth card "Full stack de ponta a ponta" / "End-to-end full stack" with a list of technologies becomes "Do começo ao fim" / "Start to finish": "Da ideia e do desenho das telas ao sistema no ar e à manutenção: uma única equipe cuida de tudo." / "From the idea and screen design to launch and upkeep: one team takes care of it all."
   - "Migração & gestão" / "Migration & maintenance" becomes "Modernização & manutenção" / "Upgrades & maintenance", and its description drops "stack": "Já tem um sistema? Assumimos a manutenção, modernizamos e levamos para uma base mais estável e pronta para crescer." / "Already have a system? We take over its upkeep, modernize it and move it to a more stable base, ready to grow."
5. **Given** the About block, **Then** the role reads "Fundador & CEO · Desenvolvedor de software" / "Founder & CEO · Software Developer", the bio no longer repeats the role: "À frente da WR Tecnologia está Wesley Ribeiro, {idade} anos, natural de João Pessoa (PB) e formado em Ciência da Computação pela UFPB." / "WR Tecnologia is led by Wesley Ribeiro, {age}, from João Pessoa, Brazil, with a Computer Science degree from UFPB." The second paragraph keeps "times de alto desempenho" (EN "development squads" → "development teams").
6. **Given** the Juntos highlights, **Then** "Servidor MCP" / "MCP server" becomes "No seu assistente de IA" / "In your AI assistant": "Pergunte sobre as finanças da família direto do Claude ou do ChatGPT, pelo servidor MCP do Juntos." / "Ask about your family finances right from Claude or ChatGPT, through the Juntos MCP server." (still "em breve" / "coming soon"; MCP stays as a detail because the owner said the plan is to build an MCP server for Juntos and asked to announce it, feature 004).
7. **Given** the footer, **Then** the description reads "Sistemas, aplicativos e soluções com IA, feitos sob medida para empresas do Brasil e dos Estados Unidos." / "Systems, apps and AI solutions, custom-built for companies in Brazil and the United States."

## Requirements *(mandatory)*

- **FR-001**: No dictionary string (visible copy, page description, social preview text, alt and aria labels) uses: full stack/fullstack, deploy, stack, app.ts, testes passando/tests passing, em produção/in production, anos de experiência/years of experience. A test walks every loaded dictionary string (skipping internal `id` values) and the rendered page text of /pt/ and /en/ (case-insensitive); the list also forbids squad and technology names (PHP, Laravel, React, Docker, WordPress).
- **FR-002**: PT and EN change together; the social preview text (generated from the dictionaries) follows.
- **FR-003**: Layout unchanged: the stats keep the same arrangement as before (two on the first row, one below, from 768 px), no text overflows its card at 320 px.
- **FR-004**: The internal service id `full-stack` stays (icon mapping); only the copy changes.

## Success Criteria *(mandatory)*

- **SC-001**: The jargon test passes on /pt/ and /en/; all existing tests pass with updated strings.
- **SC-002**: Lighthouse and axe unchanged.

## Assumptions

- The OG image renders only the headline and domain, so it is not regenerated.
- Wording is a proposal; it goes to `docs/open-questions.md` for the owner to revise, like previous copy.
