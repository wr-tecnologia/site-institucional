# Deploy

A infraestrutura da AWS do site **não fica mais neste repositório**. Bucket S3, CloudFront,
certificado (ACM), CloudFront Function, política de headers de segurança, role de deploy (IAM +
OIDC) e DNS no Cloudflare são criados e mantidos com Terraform no repositório
**[`wr-tecnologia/wr-infra`](https://github.com/wr-tecnologia/wr-infra)** (decisão 049).

Este repositório só **publica os arquivos**: gera o build, sobe para o S3 e invalida o cache do
CloudFront.

> Nada aqui cria ou muda recursos na AWS ou no DNS. Mudanças de infraestrutura vão para o
> `wr-infra`, e quem aplica é o Wesley.

## O que o deploy faz

```mermaid
flowchart LR
    m[merge na main] --> ci[CI: lint, tipos, testes,<br/>axe, Lighthouse]
    ci --> b[build testado<br/>out/]
    b -->|OIDC, sem chave| role[role de deploy<br/>criada no wr-infra]
    role -->|aws s3 sync| s3[(S3 privado)]
    role -->|invalidação| cdn[CloudFront]
    cdn --> chk[checagem do site no ar<br/>npm run check-site]
```

1. Todo merge na `main` roda o CI. O job **Deploy to production** publica exatamente o build que os
   testes conferiram.
2. O job entra na AWS por OIDC: o GitHub gera uma credencial temporária a cada deploy, e nenhuma
   chave da AWS fica guardada.
3. `aws s3 sync` envia `out/` com o cache certo para cada tipo de arquivo (HTML sem cache, arquivos
   com hash por um ano) e apaga o que não existe mais.
4. Uma invalidação do CloudFront tira as páginas antigas do cache.
5. `npm run check-site -- <url>` confere o site publicado: status, redirecionamentos e headers.

Enquanto as variáveis abaixo não existirem, o job só mostra um aviso e termina verde.

## Ambiente `production` e variáveis no GitHub

GitHub → repositório → Settings → **Environments** → `production`:

1. **Deployment branches and tags** → **Selected branches and tags** → regra só para `main`.
   - **Obrigatório.** A role confia no ambiente, não na branch. Sem essa regra, um workflow em outra
     branch que pedisse o ambiente `production` ganharia acesso à AWS.
2. **Environment variables** (não são segredos), com os valores que o `wr-infra` gera:

| Name | Valor |
|---|---|
| `AWS_REGION` | `us-east-1` |
| `AWS_ROLE_ARN` | ARN da role de deploy |
| `AWS_S3_BUCKET` | nome do bucket (sem `s3://`) |
| `AWS_CLOUDFRONT_DISTRIBUTION_ID` | ID da distribuição |
| `SITE_URL` | `https://wrtecnologia.app` (sem barra no final) |

> **Antes do primeiro deploy:** confira `docs/open-questions.md`. Há um item marcado como "bloqueia o
> primeiro deploy" (a IA do Juntos anunciada no site precisa estar ligada no app).

O primeiro deploy é manual: Actions → CI → **Run workflow** → branch `main` → `ref` vazio → Run.
Depois disso, todo merge na `main` publica sozinho.

## O que o `wr-infra` precisa entregar

Este repositório conta com estas regras. Os testes que as garantiam (função de URL e políticas IAM)
saíram daqui e devem ser refeitos no `wr-infra`.

**Role de deploy**
- Trust policy: provedor OIDC `token.actions.githubusercontent.com`, `aud` = `sts.amazonaws.com` e
  `sub` = `repo:wr-tecnologia/site-institucional:environment:production`, exatamente.
- Exatamente seis permissões: `s3:ListBucket` no bucket; `s3:GetObject`, `s3:PutObject` e
  `s3:DeleteObject` nos objetos do bucket; `cloudfront:CreateInvalidation` e
  `cloudfront:GetInvalidation` na distribuição.

**CloudFront e S3**
- Bucket privado, lido só pelo CloudFront (OAC), com `s3:GetObject` **e** `s3:ListBucket`. Sem o
  `ListBucket`, página inexistente vira 403 em vez de 404.
- Versionamento ligado, com versões antigas apagadas depois de 30 dias.
- `/pt/` serve `/pt/index.html` (índice de pasta); `/pt` redireciona (301) para `/pt/`.
- `www.wrtecnologia.app` redireciona (301) para `wrtecnologia.app`, mantendo caminho e query string.
- HTTP redireciona para HTTPS.
- Página inexistente responde **404** com `/404.html`. Um 403 continua 403 (indica problema de
  permissão).
- Headers de segurança iguais aos de `scripts/serve-headers.mjs`, mais HSTS (1 ano, com
  subdomínios, sem `preload`). Se mudar um lado, mude o outro: os testes locais usam os valores do script.
- A CloudFront Function só normaliza URLs. Nenhuma regra de negócio (a escolha de idioma fica no
  navegador).

## Verificação manual

| Comando | Esperado |
|---|---|
| `curl -sI https://wrtecnologia.app/pt/` | `200`, headers de segurança, `cache-control: public, max-age=0, must-revalidate` |
| `curl -sI https://www.wrtecnologia.app/en/` | `301` para `https://wrtecnologia.app/en/` |
| `curl -sI http://wrtecnologia.app/` | `301` para `https://wrtecnologia.app/` |
| `curl -sI https://wrtecnologia.app/pt` | `301` para `/pt/` |
| `curl -sI https://wrtecnologia.app/nao-existe/` | `404` |
| [securityheaders.com](https://securityheaders.com) com o domínio | nota A |

## Voltar uma versão (rollback)

1. Ache o commit bom em GitHub → Commits da `main` e copie o **SHA completo** (40 caracteres).
2. Actions → CI → **Run workflow** → branch `main` → `ref` = esse SHA → Run.
3. O workflow testa e publica aquele commit do mesmo jeito que um deploy normal. Ele recusa commits
   que não estão na `main`.

Cuidados:
- Também dá para abrir uma execução antiga do CI e clicar em **Re-run all jobs**. Rodar de novo só o
  job de deploy funciona apenas enquanto o artefato do build existir (7 dias).
- O GitHub guarda só uma execução esperando na fila da `main`. Se outro merge chegar enquanto o
  rollback espera, o rollback é descartado, e você precisa rodar de novo.
- O rollback só funciona para commits depois da feature 002, que criou o job de deploy.

Depois, corrija o problema com um PR normal. O próximo merge volta a publicar a `main`.

## Problemas comuns no deploy

| Sintoma | Causa provável | Como resolver |
|---|---|---|
| "Configure AWS credentials" falha com `AccessDenied` / "Not authorized to perform sts:AssumeRoleWithWebIdentity" | `sub` diferente na trust policy, ou job rodando fora da `main` | Confira o `sub` no `wr-infra` letra por letra e a regra de branch do ambiente |
| Sync falha com `AccessDenied` | Bucket da variável diferente do bucket da política da role | Compare `AWS_S3_BUCKET` com o output do `wr-infra` |
| Site mostra versão antiga | Cache do navegador ou invalidação pendente | Veja a invalidação em CloudFront → Invalidations; recarregue com Ctrl+Shift+R |
| Job "Deploy to production" verde, mas não publicou | Variáveis faltando (o GitHub registra um "deployment" mesmo assim) | O resumo do job lista quais |
| "Check the live site" falha em headers ou redirecionamentos | Algo no CloudFront diferente da lista acima | Corrija no `wr-infra` |
