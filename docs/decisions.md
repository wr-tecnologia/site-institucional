# Decisões técnicas

Uma entrada por decisão relevante: contexto, decisão, alternativas e consequência.

---

## 001 — Fluxo de branches: tudo via PR para a `main`

**Contexto:** o projeto é portfólio e precisa mostrar um fluxo profissional. Ninguém deve commitar direto na `main`.

**Decisão:** toda mudança sai de uma branch criada a partir da `main` atualizada e volta por Pull Request. O título do PR segue Conventional Commits, porque é ele que vira a mensagem do commit no squash merge.

**Alternativas:** commitar direto na `main` (mais rápido, mas sem revisão e sem CI antes do merge); Git Flow com `develop` (pesado demais para um site de uma pessoa).

**Consequência:** a `main` fica sempre estável. É preciso ativar a proteção de branch no GitHub (exigir PR e CI verde), o que é feito manualmente no repositório.

---

## 002 — CI no GitHub Actions desde o primeiro commit

**Contexto:** a constituição exige build, lint e teste em todo PR. O app Next.js ainda não existe.

**Decisão:** o workflow `.github/workflows/ci.yml` roda em todo PR e push na `main`, com dois jobs:
- `pr-title`: valida o título do PR em Conventional Commits.
- `checks`: instala, roda lint, build (export estático) e smoke tests com Playwright. Enquanto não existir `package.json`, os passos são pulados, para o pipeline ficar verde.

**Alternativas:** só criar o CI depois do app (perde a garantia desde o início); usar commitlint em todos os commits (mais rígido, mas o squash merge torna o título do PR suficiente).

**Consequência:** quando o app for criado, o `package.json` precisa ter os scripts `lint`, `build` e `test`. A guarda de "app existe" pode ser removida depois.

---

## 003 — Deploy: S3 privado + CloudFront, com DNS no Cloudflare

**Contexto:** o site é 100% estático (`output: 'export'`). O domínio `wrtecnologia.app` já está no Cloudflare.

**Decisão:** o build gera a pasta `out/`, que é enviada para um bucket S3 privado. O CloudFront serve o site com HTTPS (certificado do ACM em `us-east-1`) e lê o bucket via OAC. O Cloudflare fica só como DNS (sem proxy), com CNAME para o CloudFront. O deploy é feito pelo GitHub Actions com login via OIDC (sem chave da AWS guardada no GitHub).

**Alternativas:**
- Docker + nginx num droplet (plano original): exige manter um servidor para servir arquivos estáticos.
- Cloudflare como CDN direto no S3: o bucket teria que ser público e o trecho Cloudflare → S3 ficaria sem HTTPS.
- Vercel ou Cloudflare Pages: mais simples, mas mostra menos conhecimento de AWS no portfólio.

**Consequência:** custo de centavos a poucos dólares por mês e nenhum servidor para manter. Precisa de `trailingSlash: true` no Next (para `/pt/` virar `pt/index.html`) e de uma CloudFront Function que só reescreve `/pt/` → `/pt/index.html`, porque o S3 acessado via OAC não resolve índice de pasta sozinho. O redirecionamento de idioma da raiz é feito no navegador (decisão 011), não na CDN. Criar os recursos na AWS e mexer no DNS fica a cargo do Wesley.

---

## 004 — Sem Docker neste projeto

**Contexto:** o `PADROES.md` diz que `docker compose up` sobe tudo em cada repositório.

**Decisão:** este projeto não usa Docker. É uma exceção à regra.

**Alternativas:** Dockerfile com nginx só para preview local.

**Consequência:** em produção não existe servidor para empacotar, só arquivos no S3. Localmente `npm run dev` basta, e o CI usa as imagens do próprio GitHub/Playwright. Docker aqui seria complexidade sem ganho.

---

## 005 — Versões mais recentes de tudo

**Contexto:** o site é vitrine técnica.

**Decisão:** usar a versão estável mais recente de cada ferramenta. Em 2026-12-17: Next.js 16.5, React 19.3, Tailwind CSS 4.3, TypeScript 7.1, Playwright 1.66, ESLint 10. No CI, Node na última LTS.

**Alternativas:** fixar versões mais antigas e testadas.

**Consequência:** se alguma combinação não funcionar (ex.: TypeScript 7 com o Next), cai para a última versão compatível e registra aqui o motivo.

---

## 006 — Conteúdo e comportamento definidos

- Experiência: **6+ anos**.
- Idade do fundador: calculada em JavaScript no navegador, para nunca ficar desatualizada no site estático.
- Dois temas (claro e escuro) via tokens de cor. Padrão segue o sistema do visitante, com botão para trocar. A escolha final de manter um ou os dois fica para depois.
- E-mail de contato: `wrtecnologiadev@gmail.com` (provisório).
- Idioma: a raiz `/` detecta o idioma do navegador e redireciona para `/pt` ou `/en`. A troca manual fica salva.
- Sem analytics por enquanto.
- Clientes: todos os do protótipo serão exibidos.
- Cargo: "Fundador & CEO · Desenvolvedor Full Stack" / "Founder & CEO · Full-Stack Developer".

---

## 007 — Infra da AWS criada à mão primeiro, Terraform depois

> **Substituída pela decisão 049:** a infraestrutura agora é mantida com Terraform no repositório `wr-tecnologia/wr-infra`.

**Contexto:** o Wesley quer usar Terraform na WR no futuro, mas ainda está aprendendo. Na entrevista ele precisa saber explicar cada peça da infraestrutura.

**Decisão:** o primeiro deploy é feito à mão pelo console da AWS, seguindo um passo a passo documentado em `docs/deploy.md` (S3, CloudFront, OAC, ACM, CloudFront Function, IAM com OIDC e DNS no Cloudflare). Depois, como projeto de estudo separado, essa mesma infraestrutura é reescrita em Terraform e importada (`terraform import`).

**Alternativas:** escrever o Terraform agora (ficaria código que ele ainda não sabe explicar); AWS CDK (menos comum em vagas internacionais que o Terraform).

**Consequência:** ele entende cada recurso antes de automatizar. Migrar para Terraform depois vira um bom exercício e um bom post no LinkedIn ("de ClickOps para IaC").

---

## 008 — Proteção da `main` com conta gratuita

**Contexto:** a conta do GitHub é gratuita.

**Decisão:** usar regras de proteção (rulesets) na `main`. No plano gratuito elas funcionam em repositórios **públicos**, e este repositório será público.

**Consequência:** se o repositório virar privado, a proteção para de valer e o fluxo de PR passa a depender só de disciplina.

---

## 009 — O agente faz push das branches e squash merge dos PRs

**Contexto:** a regra original era nunca dar push. Com o fluxo de PR (decisão 001), isso deixava todo PR parado esperando o Wesley.

**Decisão:** o agente pode dar push das branches de feature, abrir o PR e fazer o merge por **squash**, sempre depois do CI verde. Nunca dá push direto na `main` nem force push. A única exceção foi o primeiro push da `main`, para criar o repositório.

**Alternativas:** o Wesley faz todo push e merge de manhã (mais controle, mas trava o fluxo); merge commit ou rebase (o squash deixa a `main` com um commit por PR, mais fácil de ler).

**Consequência:** a revisão de manhã passa a ser feita na `main` e nos PRs já mergeados (`git log`, descrição dos PRs, `docs/decisions.md`). O título do PR vira a mensagem do commit na `main`, por isso ele também segue Conventional Commits.

---

## 010 — Spec Kit 1.5 e constituição v1.0.0

**Contexto:** o projeto segue Spec-Driven Development. O Spec Kit atual instala os comandos como skills do Claude Code (`/speckit-specify`, `/speckit-plan`...), não mais como `/speckit.*`.

**Decisão:** instalar o Spec Kit (build `1.5.2.dev0`, a versão atual do repositório oficial) com a integração do Claude (`specify init --here --integration claude`) e ratificar a constituição v1.0.0 com seis princípios: paridade bilíngue, só export estático, qualidade medida (Lighthouse 95+, WCAG 2.2 AA, mobile first), fidelidade à marca (tokens e dois temas), privacidade e segurança por padrão, e testado e simples.

**Alternativas:** não usar Spec Kit e trabalhar só com issues (menos rastreável); constituição genérica (não serviria como critério de revisão).

**Consequência:** toda spec, plano e PR é revisado contra a constituição. Mudar um princípio exige PR e nova versão da constituição. O fluxo de cada feature é: specify → clarify → plan → checklist → tasks → analyze → revisão cega → implement → PR → revisão cega → squash merge.

---

## 011 — Idioma da raiz decidido no navegador, preferências em `localStorage`

**Contexto:** a raiz `/` precisa mandar o visitante para `/pt/` ou `/en/`. O site é estático e a constituição proíbe cookies.

**Decisão:** `/` é uma página estática com um script curto que redireciona para o idioma salvo no `localStorage`, senão para o idioma do navegador, senão para `pt`. Sem JavaScript, a página mostra links para os dois idiomas. Tema e idioma escolhidos ficam no `localStorage`.

**Alternativas:** CloudFront Function lendo o header `Accept-Language` (rápido, mas não sabe a escolha manual do visitante sem cookie); cookie de preferência (exigiria aviso de consentimento).

**Consequência:** há um redirecionamento no navegador na primeira visita à raiz (alguns milissegundos). As páginas `/pt/` e `/en/` continuam indexáveis e independentes.

---

## 012 — Lighthouse CI e axe como portões de qualidade

**Contexto:** a constituição exige Lighthouse 95+ e WCAG AA. Sem medir, é só promessa.

**Decisão:** o CI roda Lighthouse CI contra o build estático (preset mobile, `/pt/` e `/en/`) e testes de acessibilidade com axe dentro do Playwright, nos dois temas. Também entra o passo `npm run typecheck`. _(Parte de temas substituída pela decisão 042: o site tem só o tema escuro.)_

**Alternativas:** rodar o Lighthouse à mão antes de publicar (esquecível e sem histórico).

**Consequência:** o PR quebra se a nota cair. O CI fica alguns minutos mais lento.

---

## 013 — TypeScript 6.0.3 em vez do 7.1 (ajusta a decisão 005)

**Contexto:** a decisão 005 pede a versão mais recente de tudo. O TypeScript mais recente é o 7.1, mas o `typescript-eslint` e o `eslint-config-next` só aceitam `typescript >=4.8.4 <6.1.0`.

**Decisão:** usar o TypeScript 6.0.3, a versão mais nova que o lint suporta.

**Alternativas:** TypeScript 7.1 com `--legacy-peer-deps` (o lint pode quebrar, e a constituição exige lint em todo PR); TypeScript 5.x (mais antigo do que o necessário).

**Consequência:** quando o `typescript-eslint` aceitar o TS 7, atualizar com um PR `chore(deps)`. Todas as outras dependências estão na versão mais recente (Next 16.5.3, React 19.3.1, ESLint 10.17).

---

## 014 — Ajustes de cor para passar no contraste WCAG AA

_(As cores desta decisão eram da marca roxa; a decisão 043 troca tudo pelo verde-petróleo.)_

**Contexto:** a constituição exige WCAG 2.2 AA nos dois temas. Algumas cores do protótipo não passam: o cinza `#8079A0` tem 3,9:1 no fundo claro, o `#A49CC0` tem 2,5:1, o roxo `#7C5CFC` como texto pequeno tem 4,2:1, e texto branco sobre o gradiente `#7C5CFC → #C13BFF` tem 4,4:1 e 3,9:1 nas pontas. _(Parte de temas substituída pela decisão 042: o site tem só o tema escuro.)_

**Decisão:**
- Os cinzas de apoio viram `#665E8A` (5,9:1). O `#8079A0` só fica como borda de controle, onde basta 3:1.
- Texto em roxo (links, rótulos) usa `#6345E8` no tema claro e `#A58DFF` no escuro.
- O gradiente da marca continua igual em áreas decorativas e no texto grande do título (que só precisa de 3:1). Botões e o bloco final com texto branco usam um gradiente mais escuro da mesma família, `#6A48F0 → #A51FE6` (5,5:1 e 5,3:1).
- O tema escuro usa as cores do brand guide, e todas passam.

**Alternativas:** manter as cores do protótipo (reprovaria a acessibilidade); usar cor sólida nos botões (perderia a identidade do gradiente).

**Consequência:** o visual fica quase idêntico ao protótipo, um pouco mais escuro nos botões. Os tokens ficam em `src/app/globals.css`, e mudar uma cor é mexer em um lugar só.

---

## 015 — Dois layouts raiz: `/` separado de `/pt/` e `/en/`

**Contexto:** cada idioma precisa do próprio `<html lang>`, e a raiz `/` não é uma página de conteúdo, só redireciona.

**Decisão:** dois layouts raiz no App Router. `src/app/[locale]/` gera `/pt/` e `/en/`, cada um com `lang` certo. `src/app/(root)/` gera `/`, com um script que manda para o idioma salvo, senão o do navegador, senão português. Sem JavaScript, a raiz mostra um link para cada idioma. Ela tem `noindex`.

**Alternativas:** um layout único com `lang` trocado por script (o HTML estático sairia com o idioma errado para buscadores e leitores de tela); middleware de redirecionamento (não existe em export estático).

**Consequência:** trocar de `/pt/` para `/en/` recarrega a página inteira, o que é aceitável num site de uma página.

---

## 016 — Página 404 com `global-not-found`

**Contexto:** com dois layouts raiz, o `not-found.tsx` comum não tem um `<html>` para usar.

**Decisão:** usar `src/app/global-not-found.tsx` (ligado por `experimental.globalNotFound`). Ele gera `out/404.html`, bilíngue, com link para cada idioma. O próprio Next põe `noindex` nessa página, então não repetimos a tag.

**Alternativas:** escrever `public/404.html` à mão (duplicaria estilos e tokens).

**Consequência:** depende de uma opção experimental do Next 16. Se ela mudar, o teste de 404 em `tests/e2e/seo.spec.ts` acusa.

---

## 017 — Imagens de compartilhamento (OG) geradas por script

**Contexto:** cada idioma precisa de uma imagem 1200×630 para o link aparecer bonito no WhatsApp, LinkedIn etc.

**Decisão:** `scripts/generate-og.tsx` (rodado com `npm run og`) desenha as imagens com `ImageResponse` do `next/og` e grava `public/og/pt.png` e `public/og/en.png`, que entram no git. A fonte Sora Bold fica em `src/assets/fonts/` com a licença OFL.

**Alternativas:** `opengraph-image.tsx` dinâmico do Next (no export estático sai sem extensão `.png`, e o S3 serviria com o tipo errado); desenhar à mão no Figma (sai do padrão quando o texto muda).

**Consequência:** ao mudar o título do hero, é preciso rodar `npm run og` e commitar as imagens.

---

## 018 — `x-default` aponta para `/pt/`

**Contexto:** o `hreflang="x-default"` diz ao Google qual página mostrar para quem não fala nenhum dos idiomas listados.

**Decisão:** apontar para `/pt/`, a página principal, e não para `/` (que é só um redirecionamento sem índice).

**Alternativas:** `x-default` → `/` (o Google receberia uma página `noindex`).

**Consequência:** o sitemap e as tags `<link rel="alternate">` usam a mesma regra.

---

## 019 — Scripts inline e o cabeçalho de segurança (CSP)

**Contexto:** o tema e o redirecionamento da raiz rodam em scripts inline no `<head>`, antes de pintar a tela. Uma CSP rígida (`script-src 'self'`) bloquearia esses scripts e também os que o Next injeta.

**Decisão:** manter os scripts inline. A CSP fica para a feature 002 (CloudFront), que vai decidir entre `'unsafe-inline'` só para scripts ou hashes calculados no build.

**Alternativas:** carregar o script do tema como arquivo externo (a página piscaria no tema errado).

**Consequência:** a feature 002 precisa tratar a CSP de propósito. Está anotado lá.

---

## 020 — Testes contra o build real, servido na porta 3001

**Contexto:** o site em produção é o `out/`. Testar no `next dev` não pega problemas do export estático (barra no fim da URL, 404, arquivos gerados).

**Decisão:** o Playwright serve `out/` com o `serve` na porta 3001 (para não brigar com o `next dev` na 3000) e roda em desktop e mobile. O axe roda nas páginas `/`, `/pt/` e `/en/`, nos dois temas. O Lighthouse CI roda no job separado do CI. _(Parte de temas substituída pela decisão 042: o site tem só o tema escuro.)_

**Alternativas:** testar só no `next dev` (não reflete produção).

**Consequência:** `npm test` faz o build antes de testar, então demora um pouco mais.

---

## 021 — Squash merge mantendo os commits do PR como histórico

**Contexto:** a regra é um commit por tarefa, mas a `main` recebe só squash merge.

**Decisão:** dentro do PR ficam os commits por tarefa (é a história detalhada). No merge, o commit da `main` leva o título do PR e, no corpo, a lista dos commits que entraram.

**Alternativas:** merge commit (a `main` ficaria com dezenas de commits por feature).

**Consequência:** para ver o passo a passo de uma feature, abra o PR no GitHub.

---

## 022 — Ajustes durante a implementação da 001

**Contexto:** algumas coisas só apareceram ao rodar o código.

**Decisão:**
- O link do logo usa o texto visível "WR TECNOLOGIA" como nome acessível (o axe reprovou um `aria-label` diferente do texto visível, regra WCAG 2.5.3).
- Links internos usam o `Link` do Next, como pede o lint. A troca de idioma, porém, faz um carregamento completo da página (`window.location.assign`), com a regra do lint desligada só nessa linha: os dois idiomas usam o mesmo layout raiz, e a navegação do roteador recriava o `<html>`, perdendo o tema escolhido e os controles que dependem de JavaScript (achado da revisão do PR).
- Sem JavaScript, no celular, a linha de links do cabeçalho também mostra o seletor PT/EN.
- `tsx` entrou como dependência de desenvolvimento só para rodar o script das imagens OG.

**Alternativas:** desligar as regras de lint (perderia o aviso para os próximos casos).

**Consequência:** nenhuma mudança visível para o visitante.

---

## 023 — Deploy como um job dentro do CI, publicando o build testado

**Contexto:** o site só pode ir ao ar depois de passar em lint, tipos, testes e Lighthouse, e o que vai ao ar tem que ser exatamente o que foi testado.

**Decisão:** o `ci.yml` ganhou o job `deploy`, que depende de `checks` e `lighthouse` e só roda na `main` (push ou execução manual). O job `checks` guarda o `out/` como artefato, e o `deploy` baixa esse mesmo artefato, sem fazer outro build. Enquanto as variáveis da AWS não existem, o deploy mostra um aviso e termina verde.

**Alternativas:** um workflow separado disparado por `workflow_run` (mais difícil de seguir, e roda o arquivo da branch padrão); fazer o build de novo no deploy (o publicado não seria o testado).

**Consequência:** um único workflow para ler. O PR que trouxe o deploy pôde ser mergeado antes de a AWS existir.

---

## 024 — Na `main`, uma execução nova espera a anterior em vez de cancelar

**Contexto:** o CI cancelava execuções antigas da mesma branch. Na `main`, isso poderia interromper um upload no meio e deixar o bucket pela metade.

**Decisão:** o cancelamento automático vale só para PRs. Na `main` as execuções fazem fila, e o deploy tem o próprio grupo `deploy-production`, que nunca cancela. Se chegarem três merges seguidos, o do meio é descartado e o último vence (o que inclui rollbacks manuais).

**Alternativas:** manter o cancelamento (risco de site quebrado).

**Consequência:** um merge logo depois de outro demora um pouco mais para ir ao ar, porque espera o anterior.

---

## 025 — Login na AWS por OIDC, preso ao ambiente `production` e à branch `main`

> **Implementação movida para o `wr-infra` (decisão 049).** A regra continua valendo: a role confia só no ambiente `production`, que só aceita a `main`.

**Contexto:** guardar uma chave da AWS no GitHub é o jeito mais comum de vazar acesso.

**Decisão:** o GitHub prova a identidade a cada execução (OIDC) e recebe uma credencial de uma hora. A role `wr-site-deploy` só aceita o `sub` `repo:wr-tecnologia/site-institucional:environment:production`. O ambiente `production` só aceita a branch `main` (regra configurada no GitHub, seção "Ambiente `production`" do `docs/deploy.md`). A role só pode listar, ler, gravar e apagar arquivos daquele bucket e invalidar aquela distribuição.

**Alternativas:** chave de acesso nos secrets (proibida pela spec); confiar na branch (`ref:refs/heads/main`) em vez do ambiente (não cobriria a execução manual e perderia o histórico de deploys do ambiente).

**Consequência:** sem a regra de branch no ambiente, um workflow em outra branch poderia pedir o ambiente e ganhar acesso. Por isso o runbook marca o passo como obrigatório.

---

## 026 — Upload em três categorias, com apagamento só no fim

**Contexto:** arquivos com hash no nome (`_next/static`) nunca mudam e podem ficar em cache por um ano; as páginas mudam a cada deploy e precisam ser revalidadas sempre.

**Decisão:** `.github/scripts/sync-site.sh` sincroniza três categorias, cada uma com seu `Cache-Control`:
- estáticos com hash: 1 ano, `immutable`;
- outros arquivos (imagens, ícones): 1 dia;
- páginas, `.txt`, sitemap e robots: `max-age=0, must-revalidate`.

A ordem é: primeiro tudo sobe sem apagar nada (estáticos, depois arquivos, depois páginas); depois a CDN é invalidada com um único `/*` (conta como 1 caminho); só então os arquivos que saíram do build são apagados. As cópias `404/` e `_not-found/` que o Next gera não são publicadas (e o `postbuild` já as remove), para `/404/` não responder 200.

**Alternativas:** um `sync --delete` único (cache errado para metade dos arquivos e risco de uma página nova apontar para arquivo ainda não enviado); actions de terceiros para deploy (mais código de terceiros com acesso à AWS).

**Consequência:** uma página aberta durante o deploy continua funcionando, e o visitante vê a versão nova na próxima visita.

---

## 027 — CSP com `'unsafe-inline'` para scripts e estilos

**Contexto:** a política de segurança de conteúdo (CSP) diz ao navegador de onde pode vir código. O build estático do Next coloca uns 17 scripts inline em cada página, e o conteúdo deles muda a cada build. Um header global da CDN não consegue listar hashes que mudam por página e por build.

**Decisão:** liberar scripts e estilos inline **do próprio site**, e mais nada externo (`default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `form-action 'none'`, `base-uri 'self'`). O site não carrega código de terceiros nem recebe dados do visitante, o que mantém o risco baixo. Os testes rodam com os mesmos headers e falham se o navegador bloquear qualquer coisa.

**Alternativas:** CSP por página com hashes num `<meta>` gerado depois do build (não suporta `frame-ancestors` e adiciona um passo de build; possível melhoria futura); sem CSP (perde proteção e nota em scanners).

**Consequência:** nota A (não A+) no securityheaders.com. Está registrado em `docs/open-questions.md` para revisar se valer o esforço.

---

## 028 — CloudFront Function só normaliza URLs (constituição 1.0.1)

> **Implementação movida para o `wr-infra` (decisão 049).** A regra continua valendo; `infra/cloudfront/url-handler.js` e seus testes saíram deste repositório.

**Contexto:** o S3 privado não entende `/pt/` como `/pt/index.html`. A constituição dizia que a função "só reescreve URLs de pasta para index.html", mas o site também precisa adicionar a barra final e mandar `www` para o domínio principal.

**Decisão:** a função `infra/cloudfront/url-handler.js` faz três coisas: `www` → domínio sem `www` (301), `/pt/` → `/pt/index.html`, e `/pt` → `/pt/` (301), mantendo a query string. A constituição passou para a versão 1.0.1, com o texto "só normaliza URLs (índice de pasta, barra final, domínio canônico)". O código tem testes unitários com `node --test`.

**Alternativas:** Lambda@Edge (mais caro e pesado); redirecionar `www` por uma regra do Cloudflare (exigiria ligar o proxy, a nuvem laranja).

**Consequência:** nenhuma lógica de idioma na CDN; a escolha de idioma continua no navegador (decisão 011).

---

## 029 — Bucket com versionamento e só 404 mapeado para a página de erro

> **Implementação movida para o `wr-infra` (decisão 049).** A regra continua valendo.

**Contexto:** um arquivo apagado por engano não tem volta sem versionamento. E, com OAC, o S3 responde 403 para arquivo inexistente se o CloudFront não puder listar o bucket.

**Decisão:** versionamento ligado, com versões antigas apagadas depois de 30 dias (`infra/s3/lifecycle.json`). A política do bucket dá ao CloudFront `GetObject` e `ListBucket`, então arquivo inexistente vira 404. Só o 404 é mapeado para `/404.html`; um 403 continua 403 e indica problema de permissão.

**Alternativas:** mapear 403 e 404 para a página de erro (esconderia um bucket mal configurado atrás de "página não encontrada").

**Consequência:** custo extra de centavos pelo versionamento; diagnóstico mais fácil.

---

## 030 — Arquivos de infraestrutura no repositório, com placeholders

> **Substituída pela decisão 049:** a pasta `infra/` e os testes dela saíram deste repositório.

**Contexto:** a infraestrutura é criada à mão (decisão 007), mas as políticas precisam ser revisadas e testadas como código.

**Decisão:** tudo que o runbook manda colar fica em `infra/`, com placeholders no formato `<<ACCOUNT_ID>>`, `<<BUCKET_NAME>>`, `<<DISTRIBUTION_ID>>`. Testes unitários garantem que os JSON são válidos, que só esses placeholders existem, que a role só tem as seis permissões previstas e que o `serve.json` local manda os mesmos headers que o CloudFront.

**Alternativas:** colar as políticas direto no runbook (ficariam sem teste e sairiam do controle de versão).

**Consequência:** cada arquivo corresponde a um recurso, o que facilita a tradução futura para Terraform.

---

## 031 — Troca de idioma usa a seção que está na tela no momento do clique

**Contexto:** ao trocar de idioma, o site levava o visitante para a seção que estava no endereço (`#servicos`, por exemplo). O endereço só muda quando se clica num link do menu, então quem clicava em "Serviços" e depois rolava até "Clientes" voltava para Serviços no outro idioma.

**Decisão:** no clique, o site mede a página e escolhe a última seção cujo topo já passou de uma "linha de leitura" logo abaixo do cabeçalho (altura do cabeçalho + um quarto do resto da tela). No fim da página vale sempre a última seção, porque em telas altas o Contato nunca chega à linha. No topo (hero) a troca vai sem seção. A regra é uma função pura (`src/lib/current-section.ts`), testada isoladamente e com testes de navegador em celular, desktop e desktop alto (1920×1200).

**Alternativas:** atualizar o endereço enquanto o visitante rola (sujaria o histórico do navegador e roda código a cada rolagem); um `IntersectionObserver` guardando a seção atual (mais código e estado para a mesma resposta, que só importa no clique).

**Consequência:** os testes que chegam por `#clients` agora esperam a rolagem suave terminar antes de clicar, como faria uma pessoa. Se o visitante clicar num link do menu e trocar de idioma em menos de meio segundo, a medida pega a rolagem no meio e pode escolher a seção vizinha; antes valia o endereço. É um caso raro e aceito.

---

## 032 — Sobre focado na empresa, com foto e sem GitHub pessoal nem tecnologias

**Contexto:** o site é da empresa. O link para o GitHub pessoal levava o visitante para fora sem chegar ao contato, e as tags de tecnologia faziam o Sobre parecer um currículo.

**Decisão:** o Sobre fica com nome, cargo, os dois parágrafos, a idade e a foto. GitHub e tags saíram, e o site não tem lista de tecnologias em outro lugar (decisão do Wesley). A foto passa por `scripts/prepare-founder-photo.mjs`: recorta na proporção do quadro (380:440) sem aumentar, converte as cores para sRGB, gera WebP sem metadados (câmera, localização, perfil de cor) numa única compressão e se recusa a gravar acima de 100 KB, mantendo a foto anterior. O resultado tinha 674×780 e 29 KB _(foto trocada na decisão 044)_. O `sharp`, que já vinha com o Next, virou dependência explícita de desenvolvimento.

**Alternativas:** deixar o Next otimizar a imagem (não funciona em export estático, que usa `images.unoptimized`); publicar a foto original (767×780, com metadados e mais pesada).

**Consequência:** trocar a foto é um comando. Como arquivos de `public/` ficam um dia no cache do navegador, uma foto nova com o mesmo nome pode demorar até um dia para aparecer para quem já visitou; o README explica.

---

## 033 — Hero com animação única, só em CSS

**Contexto:** o Wesley gostou da apresentação do orddum.com. A análise mostrou que o efeito vem de CSS simples: movimento pequeno, lento e com a mesma curva em tudo.

**Decisão:** o hero ganhou uma coluna visual (`HeroVisual`): a marca WR se desenha sozinha (traço SVG com `pathLength="1"` e `stroke-dashoffset`) e três cartões sobem para o lugar (painel, cartão de código e chip "em produção"; na 004 eram um celular com saldo e um chip de IA, trocados na decisão 035). Tudo termina em cerca de 1,5 s e não repete. As animações só existem dentro de `@media (prefers-reduced-motion: no-preference)`; o estilo base já é o estado final. Assim, quem pede menos movimento, navegadores antigos e visitas sem JavaScript veem a composição pronta. Zero JavaScript e zero imagem. Os números (proporções, curva, fundo de pontos em vez de grade, tamanhos) são nossos, para ser inspiração e não cópia.

**Alternativas:** cartões flutuando sem parar como na referência (movimento automático de mais de 5 s exige botão de pausa, WCAG 2.2.2); bibliotecas de animação (GSAP, Framer Motion: peso de JavaScript para um efeito que o CSS faz); WebGL.

**Consequência:** os testes de acessibilidade (axe) rodam com "reduzir movimento" para medir as cores finais, não um cartão no meio do fade. O título do hero diminuiu de 78 px para 64–70 px no desktop para caber na coluna. O menu completo do cabeçalho passou a aparecer a partir de 1024 px (com o quarto link, quebrava em duas linhas a 768 px); o menu de celular fecha sozinho ao passar desse tamanho, com o mesmo limite no JavaScript.

---

## 034 — Seção "Nossas soluções" com o Juntos

**Contexto:** a WR tem um produto próprio, o Juntos (finanças da família com IA), e isso é a melhor prova de que a empresa entrega.

**Decisão:** nova seção `#solutions` entre Serviços e Sobre, com link no menu. Um cartão apresenta o Juntos: ícone (redesenhado em SVG a partir do ícone do app), nome como título h3, frase, pergunta de abertura, quatro destaques em mosaico 2×2 (o MCP com selo "em breve") e o botão "Conhecer o Juntos", que abre o app em nova aba. Ao lado, um celular feito em HTML/CSS com dados fictícios, traduzido e no tema da página, escondido de leitores de tela. O verde do Juntos aparece só como destaque (ícone, números do celular, brilho); o botão segue o violeta da WR, porque branco sobre o verde do app não chega ao contraste AA.

**Alternativas:** capturas reais do app (pesadas, só em português, não acompanham o tema); página própria para o produto (cedo demais com um produto só).

**Consequência:** o seletor de idioma reconhece a seção nova sem mudança de código (ele lê as seções com âncora). A âncora `#solutions` entra na lista da 001 (FR-003a).

---

## 035 — Hero sem cara de produto

**Contexto:** depois da 004, o Wesley não gostou do cartão "Saldo do mês" (R$ 12.480) no primeiro banner e achou que o chip "IA · categorizado" lembrava demais o Juntos. Ele também viu o sublinhado de "sob medida" encostar no acento de "negócio", na linha de baixo.

**Decisão:** o hero fala da WR como empresa, sem lembrar nenhum produto. O celular com saldo virou um cartão de código abstrato (nome de arquivo `app.ts`, barras coloridas no formato de linhas de código e "testes passando" com um check), e o chip virou "em produção" / "live in production". O sublinhado passou a ser medido em `em` (sobe 0,17 do tamanho da fonte e tem 0,06 de espessura), então a folga do acento da linha de baixo se mantém em qualquer tamanho de tela. Abaixo de 1024 px os elementos ficaram menores e mais separados: de 320 a 1023 px nada se sobrepõe nem é cortado (testado em 320, 390, 480, 600 e 768). A partir de 1024 px o cartão de código encosta no canto da marca WR, a mesma composição em camadas da 004.

**Alternativas:** manter o celular só trocando os números (continuaria parecendo um app de finanças); um terminal com comandos de deploy (texto demais num espaço pequeno, e "deploy" não diz nada para quem não é técnico); tirar o sublinhado (perde o destaque que a marca usa).

**Consequência:** a IA do Juntos aparece só na seção Soluções. Um teste garante que o visual do hero não tenha valores em R$ nem as palavras saldo, IA ou categorização, e outros checam que nada se sobrepõe no celular e que o sublinhado tem folga.

## 036 — Faixa de logos dos clientes em uma cor só

- **Contexto:** o Wesley pediu as logos dos clientes numa faixa passando, todas na mesma cor neutra (como outros sites mostram "quem usa"), e destacar que a FineWolf é dos EUA.
- **Decisão:**
  - **Onde:** no topo da seção Clientes, acima dos cards. Os cards continuam mostrando qual marca é de qual grupo.
  - **Origem de cada logo** (só fontes oficiais, para nunca mostrar a logo de outra empresa com o mesmo nome):
    - Kontik: SVG do cabeçalho de kontik.com.br, recortado no "kontik" (sem "Business Travel");
    - Zupper: SVG do cabeçalho de zupper.com.br;
    - Ticto: ticto.com.br/logo.svg;
    - Gráfica Elyon: logo do cabeçalho de graficaelyon.com.br;
    - mr.print e Ampliz: arquivos dos próprios repositórios dos produtos do Grupo Elyon;
    - FineWolf, CargoBR e Invisto: sem fonte oficial confirmada (finewolf.com é de outra pessoa e cargobr.com não existe), então aparecem como o nome escrito, na mesma cor, até o Wesley mandar as logos.
  - **Cor única:** cada logo é desenhada com uma máscara CSS (`mask-image`) pintada com `--color-muted`, a mesma cor dos textos secundários. A cor vem do token do tema, então fica igual em todas as logos, no tema claro, no escuro e sem JavaScript. As cores originais dos arquivos nunca aparecem.
  - **Movimento:** a faixa só se move com JavaScript ligado e sem "reduzir movimento" no sistema. Pausa com o botão "Pausar animação" (primeiro item da faixa, 44×44 px) e, em aparelhos com mouse, enquanto o ponteiro está sobre as logos. O foco do teclado não pausa sozinho: com o foco no botão, "retomar" pareceria quebrado (achado da revisão do PR). Sem JavaScript ou com movimento reduzido, as logos ficam paradas, em linhas centralizadas. Assim, sempre que há movimento existe como parar (WCAG 2.2.2).
  - **Loop sem emenda:** duas cópias iguais da lista lado a lado e a animação anda −50 %. A segunda cópia fica escondida de leitores de tela (`aria-hidden` + `inert`).
  - **Segurança:** SVG de terceiros pode trazer script. Os três SVGs foram reescritos só com formas, e um teste unitário (`tests/unit/client-logos.test.mjs`) falha se aparecer elemento ou atributo fora da lista, ou se um arquivo passar de 12 KB.
  - **FineWolf:** etiqueta "EUA"/"USA" na faixa e no card (o leitor de tela ouve "Estados Unidos" uma vez só), e o subtítulo "Clientes no Brasil e nos Estados Unidos.".
- **Alternativas:**
  - `filter: brightness(0)` nas imagens: dá preto ou branco puro, diferente da cor dos nomes escritos.
  - Biblioteca de carrossel: JavaScript a mais para algo que o CSS resolve.
  - Faixa logo abaixo do hero: mais destaque, mas repete o título "Empresas que confiam na WR".
- **Consequência:**
  - As logos são marcas dos clientes, mostradas com autorização do Wesley como lista de clientes. Se algum cliente pedir, a logo sai: basta trocar `logo` por `null` em `src/content/site.ts`, e o nome continua em texto.
  - Recolorir pode contrariar o manual de marca de algum cliente; se isso acontecer, usar a versão monocromática oficial.
  - Trocar ou adicionar uma logo: colocar o arquivo em `public/clients/` e ajustar `clientLogos` (tamanho do arquivo e `displayHeight` para equilíbrio visual).
  - O loop sem emenda precisa que uma cópia da lista seja mais larga que a faixa (hoje ≈ 1 400 px contra 1 048 px). Se a lista encolher muito (remover várias empresas), aparece um vão: aí repetir os itens dentro de cada cópia.

## 037 — Seção Clientes só com a faixa, maior, e pausa escondida até o Tab

- **Contexto:** o Wesley gostou da faixa de logos (036) e pediu para tirar o botão de pausa, tirar os cards dos grupos que vinham depois, aumentar a faixa e deixar o "WR" na mesma linha do título "Empresas que confiam na WR".
- **Decisão:**
  - **Cards removidos:** a seção tem só título, subtítulo e a faixa. Saíram os dados dos grupos (`clientGroups`), os textos "Marcas" e a descrição da Ticto, e as cores de "tile" que só eles usavam. O site não mostra mais qual marca é de qual grupo.
  - **Faixa maior:** as logos ficaram 1,5× maiores (30 a 54 px de altura a partir de 768 px; 0,75 disso no celular), com mais espaço entre elas. A animação passou de 45 s para 65 s por volta, para manter a mesma velocidade com a faixa mais longa.
  - **Botão de pausa:** o Wesley escolheu deixá-lo invisível até alguém chegar nele com o Tab, como o "Pular para o conteúdo". Ele aparece por cima da ponta esquerda da faixa (44×44 px, com o anel de foco) e continua visível enquanto a faixa estiver pausada, para dar para retomar. O mouse continua pausando a faixa ao passar sobre as logos.
  - **Título:** espaço que não quebra entre "na" e "WR" ("trust" e "WR" em inglês), e o título da seção pode passar de 640 px a partir de 768 px, então fica numa linha só.
- **Alternativas:** tirar o botão de vez (o Wesley preferiu a versão escondida até o Tab); manter os cards abaixo da faixa (repetiam as mesmas empresas).
- **Consequência:**
  - **Concessão em acessibilidade (WCAG 2.2.2):** quem usa teclado ou leitor de tela consegue parar a faixa, e quem pede "reduzir movimento" no sistema a vê parada. Quem usa celular sem tecnologia assistiva não tem um botão visível para pausar. Foi uma escolha consciente do dono do site.
  - **Troca de idioma em monitor alto (1920×1200):** sem os cards, a página chega ao fim antes de Clientes alcançar o topo. Nesse caso a troca de idioma leva para Contato, pela regra "no fim da página vale a última seção". O teste passou a esperar isso. O rodapé maior da feature 008 deve devolver a altura.

## 038 — Rodapé em colunas

- **Contexto:** o Wesley pediu um rodapé inspirado no do orddum.com (coluna da marca com uma frase, colunas de links com títulos pequenos, linha divisória, linha final com o copyright). Usei só a estrutura; textos e visual são da WR.
- **Decisão:**
  - **Colunas:** WR (logo e uma frase sobre a empresa), Navegação (Serviços, Soluções, Sobre, Clientes, Contato), Soluções (Juntos, abre em nova aba) e Contato (WhatsApp com o número, e-mail e a cidade). A cidade aparece uma vez só, na coluna Contato.
  - **Layout:** quatro colunas numa linha a partir de 1024 px; entre 768 e 1023 px a marca ocupa a linha de cima e as três colunas ficam lado a lado embaixo; no celular, Navegação e Soluções dividem uma linha e Contato vem depois.
  - **Acessibilidade:** Navegação e Soluções ficam num `nav` chamado "Rodapé" (diferente do "Principal" do cabeçalho), feito como item normal da grade (sem `display: contents`, que já fez o Safari perder o papel de landmark). Os títulos das colunas são `h2`, os links têm no mínimo 24 px de altura (WCAG 2.5.8) e os que abrem em nova aba avisam isso ao leitor de tela.
  - **Linha final:** "© ano WR Tecnologia" e "Este site não usa cookies. · wrtecnologia.app". Troquei "sem rastreamento" por "não usa cookies" porque é isso que os testes garantem (nenhum cookie e nenhuma chamada a terceiros); "rastreamento" é uma promessa mais ampla.
- **Alternativas:** manter o rodapé de uma linha (o Wesley pediu mais conteúdo); repetir a frase do hero na descrição (quebrava um teste e repetia texto).
- **Consequência:** o teste do menu do celular que falhava às vezes ("fecha ao crescer a janela") foi corrigido nesta feature: ele voltava a janela antes de o menu fechar, e sob carga o evento chegava atrasado. Agora ele espera o menu fechar na largura de desktop, encontrando o botão pelo menu que ele controla (o nome muda para "Fechar menu" com o menu aberto, e a 1100 px o botão fica escondido). A primeira tentativa procurava o botão pelo nome e falhava sempre; a revisão cega do PR pegou.

## 039 — Logos reais do Grupo Kontik, Grupo Invisto e FineWolf; faixa mais rápida

- **Contexto:** o Wesley mandou a imagem da logo do Grupo Kontik e apontou as logos do Grupo Invisto e da FineWolf nos projetos locais dele. Também pediu a faixa um pouco mais rápida.
- **Decisão:**
  - **Origem dos arquivos** (substitui as linhas da Kontik, da FineWolf e da Invisto na decisão 036):
    - Grupo Kontik: imagem enviada pelo Wesley (banner da empresa), com o fundo branco virando transparência e sem a faixa verde de baixo. Substitui o `kontik.svg`, que era só a palavra "kontik" do site da agência.
    - Grupo Invisto: `logo_grupo_invisto.png` do back-office do Grupo Invisto.
    - FineWolf: `fine-wolf-logo.png` da landing do Grupo Invisto, sem o lema pequeno ("seu capital em segurança"), que ficaria ilegível.
  - **Limpeza:** pontinhos quase transparentes (resíduo de compressão) foram apagados e cada arquivo ganhou 1 px de margem transparente; sem isso, a máscara de cor única mostrava "poeira" cinza em volta das letras, principalmente no tema escuro.
  - **Tamanhos:** Grupo Kontik 48 px (arquivo recortado rente à logo) e Grupo Invisto 48 px. A FineWolf tem 64 px, acima do teto de 54 da decisão 037, porque a logo é empilhada (escudo em cima do nome): o nome "FINE WOLF" ocupa só 1/8 da altura, então fica com uns 8 px no desktop e 6 px no celular (a 54 px seriam menos de 7). Mesmo assim ele é pequeno: quem identifica a marca na faixa é o escudo, e o nome completo vai para o leitor de tela. O ® da Kontik vira um ponto nesse tamanho; ficou, por ser parte da marca.
  - **Velocidade:** uma volta da faixa passa de 65 s para 50 s. Pausa ao passar o mouse, botão escondido até o Tab, movimento reduzido e sem JavaScript continuam iguais (WCAG 2.2.2 não muda).
- **Alternativas:** usar a logo da Kontik Business Travel (não é a marca do grupo cliente); manter os nomes em texto (o Wesley tinha os arquivos).
- **Consequência:** só a CargoBR continua como nome em texto.

## 040 — Textos em linguagem simples

- **Contexto:** o Wesley notou que termos como "anos de experiência", "full stack", "em produção", "testes passando" e "app.ts" não fazem sentido para quem contrata a WR, que normalmente não é da área.
- **Decisão:**
  - Os textos falam com o dono ou gestor da empresa: "6+ anos de atuação no mercado", "Web e mobile · todas as plataformas, com IA", "sistemas que não podem parar", "do planejamento ao lançamento", "Seu sistema · tudo certo", "no ar", "Do começo ao fim", "Modernização & manutenção". O cargo virou "Desenvolvedor de software" e a bio não repete mais o cargo.
  - O "Servidor MCP" do Juntos virou "No seu assistente de IA"; a palavra MCP continua só no detalhe, porque o Wesley contou que a ideia é construir um servidor MCP para o Juntos e pediu para anunciar isso como "em breve" (feature 004).
  - **Testes:** `tests/e2e/plain-language.spec.ts` passa por todas as frases dos dicionários já carregados (inclusive a descrição para o Google, o texto de compartilhamento e os textos alternativos; só os ids internos ficam de fora) e pelo texto da página em PT e EN, e reprova se aparecer full stack, deploy, stack, app.ts, testes passando, em produção, anos de experiência, squad ou nomes de tecnologia (PHP, Laravel, React, Docker, WordPress). A lista fica num lugar só, `tests/e2e/jargon.ts`. A primeira versão lia o arquivo como texto e deixava passar alguns formatos de frase; a revisão do PR pegou.
- **Alternativas:** "Todas as plataformas" e "Multiplataforma" como valor do número do meio (ficavam longos demais: quebravam no celular); "tudo funcionando" no cartão (estourava o cartão a 320 px).
- **Consequência:** o id interno `full-stack` do serviço continua (ele escolhe o ícone); só o texto mudou.

## 041 — Brilho do hero na largura da tela

- **Contexto:** num monitor de ~2300 px, o brilho violeta no canto superior direito do hero terminava numa linha reta. Ele era o fundo da seção, que tem no máximo 1200 px de largura.
- **Decisão:** a própria seção do hero passa a ocupar a largura toda e pinta o brilho; o conteúdo foi para um bloco interno que continua com 1200 px. O brilho fica preso ao mesmo ponto sobre a coluna (até 1200 px de tela ele é idêntico ao de antes) e cresce com a tela, com limite de 1600 × 900 px para não virar um borrão em 4K.
- **Alternativas:** uma caixa por fora da seção (a revisão cega mostrou que quebrava a estrutura `main > section` usada nos testes e na navegação); deixar o brilho fixo e só esconder a borda (continuaria pequeno em tela grande).
- **Consequência:** um teste a 2560 px, nos dois temas, compara a cor dos pixels dos dois lados da borda antiga e reprova se houver degrau; ele falha com o código antigo. _(Parte de temas substituída pela decisão 042: o site tem só o tema escuro.)_

## 042 — Só o tema escuro

_(Revertida em parte pela decisão 045: o tema claro voltou como opção.)_

_(Os valores de cor citados aqui eram roxos; ver a decisão 043.)_

- **Contexto:** o site tinha tema claro e escuro com botão para alternar, e a escolha final estava em aberto. O Wesley decidiu ficar só com o escuro.
- **Decisão:**
  - Um único conjunto de cores (os valores escuros) no `:root`, aplicado só pelo CSS: sem script de tema, sem botão, sem escolha salva. A página declara `color-scheme: dark` e `theme-color` escuro (barra do navegador no celular, barras de rolagem e campos).
  - O script do `<head>` continua, só para trocar `no-js` por `js`.
  - A constituição foi para a versão 2.0.0: a regra dela trata a mudança de um "deve" (dois temas) como versão maior.
  - Visitantes antigos podem ter `wr-theme` salvo no navegador; o valor é ignorado e não faz mal.
  - Substitui a parte de temas das decisões anteriores (cores do tema claro na 014, os dois temas, o axe nos dois temas e o botão de tema).
- **Alternativas:** manter o botão com o escuro como padrão (o Wesley preferiu uma identidade só).
- **Consequência:** os testes simulam um aparelho no modo claro (com e sem JavaScript, na página 404 também) e conferem que o site continua escuro; o teste novo também confirma que a marca `js` entra antes da primeira pintura, que era coberto pelo teste antigo do tema.

## 043 — Marca em verde-petróleo

- **Contexto:** o Wesley trocou a identidade visual da WR do roxo para verde-petróleo, para combinar com o perfil no LinkedIn e com o app Juntos. O manual e os logos novos já estavam no projeto de design dele no claude.ai.
- **Decisão:**
  - **Cores do site (tema escuro):** fundo `#16292B`, superfície `#1A2F31`, cartão `#1D3537`, texto `#F3F7F5`, texto secundário `#B4C8C4`, texto apagado `#9BB5B0` e `#8FAAA6`, destaque `#86BBAE`, foco `#A9D3C8` (sálvia), borda do seletor de idioma `#6F8E89`.
  - **Gradientes:** a marca usa `#2F5F61 → #3F7F75` (ícone, botões, chamada final). Texto e traço em destaque sobre o fundo escuro usam `#7FB5A8 → #A9D3C8`, que é o que o manual usa na "marca monolinha" para fundos escuros. Gradiente escuro em texto sobre fundo escuro ficaria ilegível (2:1).
  - **Por que o destaque não é a sálvia:** `#A9D3C8` fica quase igual ao texto secundário (1,07:1), e rótulos, números e links se confundiriam com o texto. Usei o verde dos rótulos do manual, `#86BBAE`. A sálvia ficou para o anel de foco e para o gradiente.
  - **Botões cheios e painel da chamada final:** o gradiente verde contrasta pouco com o fundo (2,1 a 3,2:1). Não é falha de acessibilidade, porque o texto branco identifica o botão (7,2:1 e 4,7:1), mas ganharam um contorno fino em sálvia para se destacar. No hover eles escurecem em vez de ficar transparentes (a transparência baixava o texto branco para 4,2:1), e o anel de foco dentro do painel verde fica quase branco (a sálvia dava 2,85:1 na ponta clara).
  - **Sombras:** o mapa trocava a sombra roxo-escura dos cartões pela cor do fundo, que sumiria. Usei um verde quase preto, `rgb(6 14 15)`. A sombra colorida sob os botões e o ícone virou um brilho verde, `rgb(63 127 117 / 0.35)`.
  - **Ordem das superfícies:** o manual chama `#1D3537` de "Superfície" e usa `#1A2F31` no cartão de visita. No site eles ficam na ordem fundo < superfície < cartão, como antes.
  - **O dourado `#F0C27A`** fica reservado para detalhes e não entrou no site por enquanto.
  - Ícones (192 e 180 px) e imagens de compartilhamento gerados de novo. Os PNGs do logo em `brand/` vieram do projeto de design, com o mesmo monograma. O manual e o protótipo em `brand/` também vieram de lá; no protótipo mantive "6+ anos".
  - O verde do Juntos continua o do app.
  - A constituição foi para a versão 2.1.0, porque o Princípio IV citava o gradiente roxo.
- **Alternativas:** aplicar o mapa ao pé da letra (destaque em sálvia, sombras na cor do fundo), que deixaria a hierarquia e as sombras invisíveis.
- **Consequência:** um teste (`tests/unit/no-purple.test.mjs`) reprova o CI se qualquer cor da marca roxa voltar em `src/`, `scripts/`, `brand/`, nos SVGs de `public/` ou no CSS e HTML gerados (no CI ele roda de novo depois do build). O `INSTRUCOES.md` é histórico e continua citando a paleta roxa de propósito.

## 044 — Foto nova do fundador

- **Contexto:** o Wesley mandou uma foto nova de perfil (quadrada, fundo verde-petróleo, combinando com a marca da decisão 043).
- **Decisão:** a foto passou pelo mesmo script da decisão 032 (`npm run photo:founder`): corte central na proporção do quadro (380:440), WebP sem metadados. Resultado: 760×880 e 26 KB. O `site.ts` não mudou, porque guarda só o caminho e o quadro tem tamanho fixo no CSS.
- **Alternativas:** trocar o nome do arquivo para furar o cache do navegador. Não foi preciso: o deploy invalida o CloudFront e o site ainda não está no ar, então ninguém tem a foto antiga guardada.
- **Consequência:** se a foto for trocada depois do lançamento, quem já visitou pode ver a antiga por até 24 h (cache dos arquivos); nesse caso, vale trocar o nome do arquivo.

## 045 — Tema claro opcional e destaque do Juntos e do Sobre

- **Contexto:** o Wesley quis ver o site verde nas versões clara e escura, com um botão no site e o escuro como padrão, e quis que o Juntos e o Sobre se destacassem com um fundo próprio.
- **Decisão:**
  - **Escuro continua o padrão** para todo mundo, com ou sem JavaScript, qualquer que seja a configuração do aparelho. O claro só aparece quando o visitante aperta o botão (sol/lua no cabeçalho, ao lado do PT/EN; no celular, ao lado do menu). A escolha fica salva no navegador (`wr-theme`) e um script no `<head>` aplica o claro antes da primeira pintura, junto com a cor da barra do navegador (`theme-color`) e o `color-scheme`.
  - Sem atributo `data-theme` = escuro; o claro é `data-theme="light"`. Diferente da versão antiga (antes da decisão 042), o padrão não segue mais o aparelho.
  - **Cores do claro** (do mapa do Wesley): fundo `#F6F8F6`, superfície branca, texto `#16292B`, secundário `#3A5254`, apagado `#51686A` e `#587170`, destaque `#2F5F61`. O gradiente de destaque no claro é `#2F5F61 → #3F7F75`; no escuro continua `#7FB5A8 → #A9D3C8`. Todos os textos passam no AA nos dois temas, e o axe roda nos dois.
  - **Anel de foco dentro do painel verde da chamada final:** fixo em quase branco (`#F3F7F5`), porque no claro a cor do texto escuro ficaria abaixo de 3:1 sobre o gradiente. Os botões verdes soltos na página mantêm o anel normal, que fica por fora do botão, sobre o fundo.
  - **Destaque:** Solutions (Juntos) e Sobre ficam numa faixa de largura total, um tom mais escuro que o fundo nos dois temas (`#11201F` no escuro, `#EAF0ED` no claro), com brilho verde: o do Juntos no verde do app, o do Sobre no verde da marca. Como as duas seções são vizinhas, viram um bloco só, dividido pela borda do Sobre. Os cartões e a foto ficam mais claros que a faixa.
  - Depois da hidratação o React pode duplicar as metas `theme-color` e `color-scheme`; o navegador usa a primeira, que o script ajusta, e o botão atualiza todas.
  - Entre o script e a hidratação do React (frações de segundo), o botão aparece mas ainda não responde.
  - A constituição foi para a versão 3.0.0 (Princípio IV redefinido; III e VI ajustados).
- **Alternativas:** seguir a preferência do aparelho (o Wesley preferiu o escuro como padrão); faixas separadas para cada seção (não dá, porque são vizinhas).
- **Consequência:** a pergunta "qual tema fica" voltou a ficar aberta; se o Wesley escolher um só, basta tirar o botão e o bloco do tema que sair.

## 046 — O tema inicial segue o aparelho; textos do Sobre; logo e bandeiras em Clientes

- **Contexto:** o Wesley gostou dos dois temas e pediu que o site comece no modo do aparelho do visitante, mantendo o botão. Também pediu "Engenheiro de software", o nome da UFPB por extenso, a logo WR no lugar do "WR" escrito no título dos clientes e mais destaque para "Brasil e Estados Unidos", com bandeiras.
- **Decisão:**
  - **Tema:** o script no `<head>` decide antes da primeira pintura: a escolha salva pelo botão, senão o modo do aparelho (`prefers-color-scheme`). Com JavaScript o `data-theme` fica sempre `light` ou `dark`; sem JavaScript o site fica escuro. Se o visitante mudar o modo do sistema com o site aberto e ainda não tiver usado o botão, o site acompanha. O botão marca `data-theme-chosen` no `<html>`, para a escolha valer mesmo quando o navegador bloqueia o armazenamento.
  - O React às vezes acrescenta uma segunda cópia das metas `theme-color` e `color-scheme` (escura) depois do script; um `MutationObserver` no próprio script corrige qualquer meta nova na hora.
  - O Chromium trata "sem preferência" como claro, então na prática quase todo mundo cai em claro ou escuro conforme o sistema.
  - Nos testes, o Playwright simula aparelho escuro por padrão, e cada teste de tema escolhe o seu.
  - **Textos:** "Fundador & CEO · Engenheiro de software" / "Software Engineer"; "pela Universidade Federal da Paraíba (UFPB)" / "from the Federal University of Paraíba (UFPB)".
  - **Logo no título:** o componente troca o "WR" final do título pela logo (SVG decorativo) e mantém um "WR" só para leitores de tela, então o título falado continua "Empresas que confiam na WR". A logo fica grudada na palavra anterior e usa a cor de destaque de cada tema.
  - **Países:** "Clientes em dois países" seguido de dois selos com bandeira (Brasil, Estados Unidos). Sem preposição no rótulo porque "Clientes em Brasil" seria errado. As bandeiras são arquivos SVG simplificados em `public/flags/` (emoji de bandeira vira letras no Windows) e são decorativas; a constituição ganhou a exceção de cor para logos de clientes e bandeiras.
  - Constituição 4.0.0 (Princípio IV redefinido, VI ajustado).
  - **CargoBR:** saiu da faixa de clientes a pedido do Wesley, porque não havia logo disponível; o componente continua aceitando nome escrito se um dia faltar uma logo.
  - A logo WR do título ficou um pouco maior (1,2× a altura da fonte), a pedido do Wesley.
- **Alternativas:** emoji de bandeira (não funciona no Windows); manter "Clientes no Brasil e nos Estados Unidos" com bandeiras no meio da frase (fica poluído e quebra mal no celular); sem JavaScript seguir o aparelho via CSS (exigiria duplicar todas as cores do tema claro).
- **Consequência:** a pergunta "qual tema fica" foi encerrada: ficam os dois.

## 047 — Animações ao rolar com a biblioteca Motion

- **Contexto:** o Wesley pediu animações modernas conforme a página rola, usando uma biblioteca comum em Next/React. A constituição pede um motivo registrado para cada dependência nova.
- **Decisão:** usar a **Motion** (`motion`, antiga Framer Motion), a biblioteca de animação mais usada com React. Ela entra enxuta: `LazyMotion` com só os recursos de animação do DOM (`domAnimation`) e os componentes `m`. Um componente `Reveal` faz os blocos subirem 24 px e aparecerem quando cerca de 20% deles entra na tela, uma vez só; itens pequenos também saem de um leve desfoque, e a foto e o celular do Juntos crescem de 96% a 100%.
  - O HTML gerado já vem com o estado inicial escondido. Por isso o CSS mostra tudo na hora até a Motion carregar (classe `motion-ready` no `<html>`, posta depois da hidratação: cobre sem JavaScript, internet lenta e script que falhou), na impressão e para quem pediu menos movimento no sistema (regra `!important` em `[data-reveal]`). Foco de teclado dentro de um bloco o mostra na hora, e o desfoque é retirado no fim da animação. Assim o servidor e o navegador desenham o mesmo HTML, sem erro de hidratação.
  - Depois do primeiro teste o Wesley achou simples e rápido demais: as entradas passaram a durar cerca de 0,9 s, subir 48 px e ter intervalo de 0,12 s entre itens; a foto e o celular do Juntos entram pela esquerda e os textos pela direita; os cartões de serviço crescem de 92%; a foto e o celular ganharam um leve parallax (andam um pouco mais devagar que a página). O `#main` corta a sobra horizontal para as entradas laterais não criarem rolagem para o lado no celular.
  - Não animam: o topo (que já tem a animação própria), o cabeçalho, o título de Serviços (pode estar na primeira tela) e a faixa de logos (já se move, e o botão de pausa nunca pode ficar invisível).
- **Alternativas:** animações por rolagem só com CSS (`animation-timeline`), que não precisam de biblioteca mas ainda não funcionam no Firefox e não são o que o Wesley pediu; GSAP, mais pesada e com licença própria.
- **Consequência:** a página ganhou cerca de 32 KB de JavaScript comprimido (229 KB contra 197 KB, somando todos os arquivos JS do build), um pouco acima dos 25 KB estimados. O Lighthouse no CI continua exigindo 95+ no celular, e é ele quem garante que isso não pesou. Todos os testes rodam por padrão com "menos movimento"; os que conferem animação pedem o movimento explicitamente.

## 048 — Razão social e CNPJ no rodapé

- **Contexto:** o Wesley pediu razão social e CNPJ no site e disse que estavam no Google Drive dele.
- **Decisão:** usar os dados da Certidão de Inteiro Teor da Junta Comercial e dos contratos: **WR Tecnologia Ltda.**, CNPJ **49.613.025/0001-50**. Ficam em `site.company` e aparecem na linha de baixo do rodapé: "© ano WR Tecnologia Ltda. · CNPJ 49.613.025/0001-50". "Ltda." com ponto, que é a abreviação usual de "Limitada". "CNPJ" e o número nunca se separam em linhas diferentes. O rótulo "CNPJ" vem do dicionário, tem sublinhado pontilhado com a explicação ao passar o mouse e a mesma explicação escondida para leitores de tela (em inglês: "Brazilian company registry number").
  - O endereço registrado (Av. Paulista, em São Paulo, que é endereço fiscal) **não** aparece; o rodapé continua com João Pessoa.
- **Alternativas:** colocar o endereço completo (expõe um endereço que não é onde a empresa atende); dados estruturados (JSON-LD) com `legalName` e `taxID`, que podem vir numa feature futura.
- **Consequência:** fecha as perguntas de razão social, rótulo dos países e autorização das logos, que o Wesley respondeu na mesma mensagem.

## 049 — Infraestrutura da AWS no repositório `wr-infra`, com Terraform

- **Contexto:** o Wesley decidiu manter a infraestrutura da AWS do site num repositório separado, `wr-tecnologia/wr-infra`, gerenciado com Terraform. Até aqui, este repositório guardava as políticas e a função de URL em `infra/` e um passo a passo para criar tudo à mão no console (decisões 007 e 030).
- **Decisão:**
  - **O que saiu:** a pasta `infra/` e os testes `url-handler.test.mjs` e `infra-files.test.mjs`.
  - **O que este repositório faz agora:** só publica os arquivos (build → `aws s3 sync` → invalidação do CloudFront → checagem do site no ar). O job de deploy do CI não mudou: ele só precisa das cinco variáveis do ambiente `production`.
  - **Cabeçalhos de segurança:** os valores agora ficam dentro de `scripts/serve-headers.mjs`, copiados da política do CloudFront. O `serve.json` continuou idêntico, e um teste novo (`serve-headers.test.mjs`) reprova se ele ficar diferente do script.
  - **`docs/deploy.md`:** virou uma nota curta. Ela diz onde fica a infra, o que o deploy faz, as variáveis, o rollback, os problemas comuns e **o que o `wr-infra` precisa entregar**: o `sub` exato da trust policy, as seis permissões da role e o comportamento do CloudFront (índice de pasta, `/pt` → `/pt/`, `www` → domínio sem `www`, HTTP → HTTPS, 404 e headers).
  - **Decisões antigas:** 007 e 030 ficam marcadas como substituídas. 025, 028 e 029 continuam valendo, só a implementação mudou de lugar. A spec 002 fica como histórico, com uma nota no topo. A constituição foi para a 4.0.1.
- **Alternativas:**
  - Manter `infra/` aqui com Terraform: mistura o site com a infraestrutura de toda a WR.
  - Manter o passo a passo manual: era o plano de estudo (decisão 007), agora feito direto em Terraform.
- **Consequência:** os testes da função de URL e das políticas IAM devem ser refeitos no `wr-infra`. Os headers de segurança existem em dois lugares (o script daqui e o Terraform de lá), e quem mudar um precisa mudar o outro; o comentário no script e o `docs/deploy.md` avisam isso.

## 050 — Foto do fundador com luz corrigida no rosto

- **Contexto:** o Wesley editou a foto de perfil para deixar o rosto mais claro ("Foto de perfil - LinkedIn - luz corrigida.jpg", 1060×1060, mesma pose e fundo da foto da decisão 044).
- **Decisão:** a foto passou pelo mesmo script das decisões 032 e 044 (`npm run photo:founder`): corte central na proporção do quadro (380:440), 760×880, WebP sem metadados, 26,4 KB. Como a foto é quadrada, o corte tira só 60 px de cada lado (fundo e ombros); o rosto continua inteiro. A luminância média do rosto (recorte x 250–510, y 260–560 da imagem de 760×880, em tons de cinza) subiu de 121,8 para 132,9, uns 9% (escala de 0 a 255). O nome do arquivo continua o mesmo, porque o site ainda não está no ar (o deploy segue pulado, sem as variáveis da AWS).
- **Alternativas:** clarear mais a foto no próprio script (mexer na edição do Wesley sem pedir); trocar o nome do arquivo para furar cache (desnecessário antes do lançamento).
- **Consequência:** o rosto fica mais claro e mais quente, com o mesmo enquadramento. Se o Wesley quiser o rosto ainda mais claro, o ajuste deve ser feito na edição da foto, e o script roda de novo.

