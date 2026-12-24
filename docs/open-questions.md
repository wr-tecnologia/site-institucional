# Perguntas em aberto

Decisões de produto que dependem do Wesley.

- [ ] **Preview por PR:** só produção por enquanto (sugestão) ou ambiente de preview por PR?
- [ ] **Logo que falta (features 006 e 009):** só a CargoBR aparece como nome escrito na faixa de clientes. Mandar o site oficial ou o arquivo (de preferência SVG). As outras vieram dos sites oficiais, dos repositórios do Grupo Elyon e do Grupo Invisto e da imagem do Grupo Kontik que você mandou (decisões 036 e 039).
- [ ] **Faixa de clientes (feature 006):** revisar o subtítulo "Clientes no Brasil e nos Estados Unidos." / "Clients in Brazil and the United States." e a etiqueta "EUA"/"USA" na FineWolf (só na faixa; os cards dos grupos saíram na feature 007). Confirmar que cada cliente aceita ter a logo no site (Elyon e Grupo Invisto inclusive, já que mr.print, Ampliz, Grupo Invisto e FineWolf vieram de repositórios internos).
- [x] **Foto do fundador:** foto nova de perfil (fundo verde-petróleo), publicada na feature 014; a primeira foi `perfil_2.jpg`, na feature 003.
- [x] **Tema final:** os dois ficam; o site começa no modo do aparelho do visitante e o botão continua (feature 016, decisão 046).
- [ ] **Mensagem pré-preenchida do WhatsApp** (decidida na clarificação da spec 001): "Olá! Vim pelo site da WR Tecnologia e quero conversar sobre um projeto." / "Hi! I found WR Tecnologia's website and would like to talk about a project." Ajustar o texto se quiser.
- [ ] **Textos novos** que não existem no protótipo (títulos e descrições para busca, página 404, links sem JavaScript): escritos no mesmo tom do protótipo. Revisar quando o site estiver no ar.
- [x] **Cargo x bio:** resolvido na feature 010: o cargo é "Fundador & CEO · Desenvolvedor de software" e a bio não repete mais o cargo.
- [ ] **Imagem de compartilhamento (OG):** fundo escuro com o título do hero e o domínio. Trocar se preferir outra arte (ver `npm run og`).
- [ ] **CSP com `'unsafe-inline'`** (clarificação da spec 002): o build estático tem scripts inline que mudam a cada build, então a política de segurança libera scripts inline do próprio site. Dá para endurecer depois com hashes, se valer o esforço.
- [ ] **Conta AWS:** a criação dos recursos segue `docs/deploy.md` e fica com o Wesley (região `us-east-1`, todos os pontos de presença da CDN). Custo esperado: menos de US$ 2/mês.
- [ ] **BLOQUEIA O PRIMEIRO DEPLOY — IA do Juntos:** o site anuncia a categorização com IA como disponível, mas o agente `CategorizarGasto` ainda não é chamado por nenhuma rota da API do Juntos. Ligar a rota antes de publicar o site, ou trocar o destaque para "em breve" (`soon: true` em `src/i18n/dictionaries/pt.ts` e `en.ts`). O hero não fala mais de IA (decisão 035).
- [ ] **Seção Soluções / Juntos (feature 004):** revisar os textos em PT e EN em `src/i18n/dictionaries`. Decidido com o Wesley: categorização com IA anunciada como **disponível** (o agente existe na API, mas ainda não é chamado por nenhuma rota — ligar antes de o site ir ao ar), servidor MCP como "em breve", "Gratuito, na web. iOS e Android em breve.", verde do Juntos só como destaque. O número do celular de exemplo (R$ 1.240) é fictício.
- [ ] **Hero animado (feature 004):** inspirado no orddum.com só na técnica (animação única, calma, só CSS). Se quiser mais movimento (por exemplo, cartões flutuando sem parar), isso exige um botão de pausa (WCAG 2.2.2).
- [ ] **Rodapé (feature 008):** revisar a frase "Sistemas, aplicativos e soluções com IA, feitos sob medida para empresas do Brasil e dos Estados Unidos." (texto atualizado na feature 010) e a linha "Este site não usa cookies.". Razão social e CNPJ não aparecem no rodapé porque não foram informados; mandar se quiser incluir.
- [ ] **Textos em linguagem simples (feature 010):** revisar os textos novos (decisão 040). Confirmar se "6+ anos de atuação no mercado" pode ficar no hero, já que os 6 anos são sua experiência e não a idade da WR.

- [ ] **Rótulo dos países (Clientes):** "Clientes em dois países" / "Clients in two countries" seguido de Brasil e Estados Unidos com bandeiras (feature 016). Revisar o texto.
- [ ] **Logo da CargoBR:** o link do Econodata bloqueia acesso automatizado e `cargobr.com.br` não responde. Mandar o arquivo da logo.
