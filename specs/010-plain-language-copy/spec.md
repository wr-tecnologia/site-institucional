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
   - "6+" · "anos de atuação no mercado" / "years in the market"
   - "Todas as plataformas" · "site, sistema, app e IA" / "Every platform" · "websites, systems, apps and AI"
   - "Grande escala" · "sistemas que não podem parar" / "Large scale" · "systems that can't stop"
2. **Given** the hero visual, **Then** the code card is titled "Seu sistema" / "Your system" (not a file name), its status line reads "tudo funcionando" / "all running", and the chip reads "no ar" / "live".
3. **Given** the hero subtitle and page description, **Then** "do levantamento ao deploy" / "from discovery to deploy" becomes "do planejamento ao lançamento" / "from planning to launch", and "sistemas web e mobile" / "web and mobile systems" becomes "sistemas e aplicativos" / "systems and apps".
4. **Given** the services, **Then**:
   - the fourth card "Full stack de ponta a ponta" / "End-to-end full stack" with a list of technologies becomes "Do começo ao fim" / "Start to finish": "Da ideia e do desenho das telas ao sistema no ar e à manutenção: uma equipe só cuida de tudo." / "From the idea and screen design to launch and upkeep: one team takes care of it all."
   - "Migração & gestão" keeps its title; its description drops "stack": "Já tem um sistema? Assumimos a manutenção, modernizamos e levamos para uma base mais estável e pronta para crescer." / "Already have a system? We take over its upkeep, modernize it and move it to a more stable base, ready to grow."
5. **Given** the About block, **Then** the role reads "Fundador & CEO · Desenvolvedor de software" / "Founder & CEO · Software Developer", the bio says "desenvolvedor de software" / "software developer" instead of "fullstack", and the second paragraph reads "São mais de 6 anos atuando em empresas de tecnologia, resolvendo problemas de grande escala e liderando equipes. É essa bagagem que a WR aplica em cada projeto sob medida." / "Over 6 years working at technology companies, solving large-scale problems and leading teams. That experience is what WR brings to every custom project."
6. **Given** the Juntos highlights, **Then** "Servidor MCP" / "MCP server" becomes "No seu assistente de IA" / "In your AI assistant": "Pergunte sobre as finanças da família direto do Claude ou do ChatGPT, pelo servidor MCP do Juntos." / "Ask about your family finances right from Claude or ChatGPT, through the Juntos MCP server." (still "em breve" / "coming soon"; MCP stays as a detail because the owner wants it mentioned).
7. **Given** the footer, **Then** the description reads "Sistemas, aplicativos e soluções com IA, feitos sob medida para empresas do Brasil e dos Estados Unidos." / "Systems, apps and AI solutions, custom-built for companies in Brazil and the United States."

## Requirements *(mandatory)*

- **FR-001**: No visible text uses: full stack/fullstack, deploy, stack, app.ts, testes passando/tests passing, em produção/in production, anos de experiência/years of experience. A test enforces this on both locales.
- **FR-002**: PT and EN change together; the social preview text (generated from the dictionaries) follows.
- **FR-003**: Layout unchanged: the longer stat value "Todas as plataformas" must fit at 320 px and on desktop without horizontal scroll or overlap.
- **FR-004**: The internal service id `full-stack` stays (icon mapping); only the copy changes.

## Success Criteria *(mandatory)*

- **SC-001**: The jargon test passes on /pt/ and /en/; all existing tests pass with updated strings.
- **SC-002**: Lighthouse and axe unchanged.

## Assumptions

- Wording is a proposal; it goes to `docs/open-questions.md` for the owner to revise, like previous copy.
