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

**Decisão:** o CI roda Lighthouse CI contra o build estático (preset mobile, `/pt/` e `/en/`) e testes de acessibilidade com axe dentro do Playwright, nos dois temas. Também entra o passo `npm run typecheck`.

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

**Contexto:** a constituição exige WCAG 2.2 AA nos dois temas. Algumas cores do protótipo não passam: o cinza `#8079A0` tem 3,9:1 no fundo claro, o `#A49CC0` tem 2,5:1, o roxo `#7C5CFC` como texto pequeno tem 4,2:1, e texto branco sobre o gradiente `#7C5CFC → #C13BFF` tem 4,4:1 e 3,9:1 nas pontas.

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

**Decisão:** o Playwright serve `out/` com o `serve` na porta 3001 (para não brigar com o `next dev` na 3000) e roda em desktop e mobile. O axe roda nas páginas `/`, `/pt/` e `/en/`, nos dois temas. O Lighthouse CI roda no job separado do CI.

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
