# Deploy na AWS: passo a passo

Este guia coloca o site no ar em `https://wrtecnologia.app`. Você faz tudo **uma vez**, à mão, no
console da AWS, no Cloudflare e no GitHub. Depois disso, cada merge na `main` publica o site
sozinho.

> Nada no repositório cria recursos na AWS. Os arquivos em [`infra/`](../infra/README.md) são o que
> você vai colar no console. Onde aparecer `<<ACCOUNT_ID>>`, `<<BUCKET_NAME>>` ou
> `<<DISTRIBUTION_ID>>`, troque pelo valor real, incluindo os sinais `<< >>`.

Os nomes de menus e botões estão em inglês, como aparecem no console. Cada passo tem três partes:
**para que serve**, **o que fazer** e **como conferir**. Nos blocos "Pelo terminal" está o comando
equivalente do AWS CLI, que é opcional.

## Visão geral

```mermaid
flowchart LR
    v((Visitante)) -->|wrtecnologia.app| cf_dns[Cloudflare DNS<br/>só DNS, nuvem cinza]
    cf_dns --> cdn[CloudFront<br/>HTTPS · cache · headers]
    cdn -->|função| fn[url-handler<br/>/pt → /pt/ · www → apex]
    cdn -->|OAC| s3[(S3 privado<br/>arquivos do out/)]
    gh[GitHub Actions<br/>merge na main] -->|OIDC, sem chave| role[IAM role<br/>wr-site-deploy]
    role -->|sync| s3
    role -->|invalidação| cdn
```

- **S3**: guarda os arquivos do build (`out/`). É privado; ninguém acessa direto.
- **CloudFront**: a CDN. Entrega o site com HTTPS, do ponto de presença mais perto do visitante, e
  é o único que pode ler o bucket (via OAC, Origin Access Control).
- **ACM**: o certificado HTTPS, gratuito.
- **CloudFront Function**: um código minúsculo que arruma URLs (`/pt` → `/pt/`, `www` → sem `www`).
- **IAM + OIDC**: o GitHub ganha uma credencial temporária a cada deploy. Nenhuma chave da AWS fica
  guardada em lugar nenhum.
- **Cloudflare**: continua sendo o DNS do domínio e só aponta para o CloudFront.

## Custos

Com o tráfego esperado (menos de 10 mil visitas por mês):

| Serviço | Custo |
|---|---|
| S3 (alguns MB e poucas requisições) | menos de US$ 0,10/mês |
| CloudFront (pay-as-you-go: 1 TB e 10 milhões de requisições grátis por mês, sempre) | US$ 0 |
| CloudFront Functions (2 milhões de execuções grátis por mês) | US$ 0 |
| Certificado ACM, IAM, OIDC | grátis |
| **Total esperado** | **menos de US$ 1/mês** |

**Crie um alerta de orçamento antes de tudo.** Vá em Billing and Cost Management → Budgets →
Create budget → template "Monthly cost budget", com valor US$ 5 e o seu e-mail. Se algo der errado,
você fica sabendo.

## Pré-requisitos

1. **Conta AWS** com **MFA no usuário root**: em IAM → Security recommendations → Add MFA.
2. **Não use o root no dia a dia.** Crie um usuário no IAM Identity Center (ou um usuário IAM) com
   permissão de administrador e faça login com ele.
3. **Região:** selecione **US East (N. Virginia) `us-east-1`** no canto superior direito. O
   CloudFront só aceita certificados criados nessa região, e o bucket fica nela também, para
   simplificar.
4. **Acesso** ao painel do Cloudflare do domínio `wrtecnologia.app` e permissão de admin no
   repositório do GitHub.

Anote num bloco de notas os valores que você vai criando: account ID (no menu do canto superior
direito), nome do bucket e ID da distribuição.

---

## 1. Certificado HTTPS (ACM)

**Para que serve:** o certificado prova que o site é mesmo `wrtecnologia.app` e permite o HTTPS. Ele
vale para o domínio com e sem `www`.

**O que fazer:**
1. Confira que a região é `us-east-1`.
   - **CAA:** no Cloudflare (DNS → Records), veja se o domínio tem registros do tipo `CAA`. Se tiver,
     adicione um `CAA` em `@` com tag `issue` e valor `amazon.com` **antes** de pedir o
     certificado, senão a AWS não consegue emiti-lo. Sem nenhum `CAA`, não precisa fazer nada.
2. Certificate Manager → Request → **Request a public certificate**.
3. Fully qualified domain name: `wrtecnologia.app`. Clique em "Add another name to this certificate"
   e adicione `www.wrtecnologia.app`.
4. Validation method: **DNS validation**. Key algorithm: RSA 2048. Clique em Request.
5. Abra o certificado. Para cada domínio aparece um **CNAME name** e um **CNAME value**.
6. No Cloudflare (DNS → Records → Add record), crie cada um:
   - Type `CNAME`.
   - Name: cole o CNAME name **sem** o `.wrtecnologia.app.` do final. O Cloudflare completa sozinho.
   - Target: cole o CNAME value.
   - Proxy status: **DNS only (nuvem cinza)**.

**Como conferir:** em alguns minutos (às vezes até 30), o status do certificado muda para **Issued**.
Enquanto estiver "Pending validation", espere. Não siga para o passo 5 antes disso.

## 2. Bucket S3

**Para que serve:** é onde ficam os arquivos do site.

**O que fazer:**
1. S3 → Create bucket.
   - Bucket type: General purpose.
   - Name: por exemplo `wrtecnologia-app-site`. O nome é único no mundo; se já existir, escolha
     outro e anote.
   - Region: `us-east-1`.
2. Object Ownership: **ACLs disabled (Bucket owner enforced)**.
3. Block Public Access: deixe **Block all public access** marcado.
4. Bucket Versioning: **Enable**. Guarda versões antigas dos arquivos, caso algo seja apagado sem
   querer.
5. Default encryption: SSE-S3 (o padrão). Clique em Create bucket.
6. Abra o bucket → Management → **Create lifecycle rule**:
   - Name: `expire-old-versions`.
   - Scope: "Apply to all objects in the bucket" (confirme o aviso).
   - Marque "Permanently delete noncurrent versions of objects", com **30** dias.
   - Marque "Delete expired object delete markers or incomplete multipart uploads": expired delete
     markers, e incomplete multipart uploads após **7** dias.

   Isso é o mesmo que está em [`infra/s3/lifecycle.json`](../infra/s3/lifecycle.json).

**Como conferir:** a aba Permissions mostra "Block all public access: On". A aba Properties mostra
"Bucket Versioning: Enabled".

<details><summary>Pelo terminal</summary>

```bash
aws s3api put-bucket-lifecycle-configuration --bucket <<BUCKET_NAME>> \
  --lifecycle-configuration file://infra/s3/lifecycle.json
```
</details>

## 3. CloudFront Function (arrumar URLs)

**Para que serve:** o S3 privado não sabe que `/pt/` significa `/pt/index.html`. A função faz três
coisas:
- `/pt/` → busca `/pt/index.html`;
- `/pt` → redireciona para `/pt/`;
- `www.wrtecnologia.app` → redireciona para `wrtecnologia.app`.

Ela não tem nenhuma outra lógica. A escolha de idioma continua no navegador.

**O que fazer:**
1. CloudFront → Functions → **Create function**.
   - Name: `wr-site-url-handler`.
   - Runtime: **cloudfront-js-2.0**.
2. Na aba Build, apague o código de exemplo e cole todo o conteúdo de
   [`infra/cloudfront/url-handler.js`](../infra/cloudfront/url-handler.js). Clique em **Save changes**.
3. Aba **Test**, para testar dois casos:
   - Event type: Viewer Request. URL path `/pt`, Host header `wrtecnologia.app`. Clique em
     **Test function**. O resultado deve ter `statusCode: 301` e `location: /pt/`.
   - URL path `/pt/`. O resultado deve mostrar o request com `uri: /pt/index.html`.
4. Aba **Publish** → **Publish function**.

**Como conferir:** os dois testes passam e o status da função é "Published". O teste no console
importa porque o runtime da AWS aceita menos sintaxe que o Node usado nos testes do repositório.

## 4. Política de headers de segurança

**Para que serve:** faz o CloudFront mandar, em toda resposta, os headers que protegem o visitante.
- **HSTS**: o navegador só usa HTTPS.
- **CSP**: só roda código do próprio site.
- **nosniff**, **Referrer-Policy**, **X-Frame-Options**: bloqueiam alguns ataques e impedem que
  outros sites coloquem o nosso dentro de um frame.
- **Permissions-Policy**: desliga câmera, microfone, localização e pagamento.

**O que fazer:** CloudFront → Policies → Response headers → **Create response headers policy**.
- Name: `wr-site-security-headers`.
- Security headers. Ative cada item com **Origin override** marcado:
  - Strict-Transport-Security: max age `31536000`, marque **includeSubDomains**, deixe preload
    desmarcado.
  - Content-Type-Options: ligado (nosniff).
  - X-Frame-Options: `DENY`.
  - Referrer-Policy: `strict-origin-when-cross-origin`.
  - Content-Security-Policy: copie **exatamente** o valor de `ContentSecurityPolicy` em
    [`infra/cloudfront/response-headers-policy.json`](../infra/cloudfront/response-headers-policy.json).
  - X-XSS-Protection: deixe desligado (navegadores atuais ignoram).
- Custom headers → Add header: name `Permissions-Policy`, value
  `camera=(), microphone=(), geolocation=(), payment=()`, Origin override marcado.

**Como conferir:** a política aparece na lista com os valores acima.

<details><summary>Pelo terminal</summary>

```bash
aws cloudfront create-response-headers-policy \
  --response-headers-policy-config file://infra/cloudfront/response-headers-policy.json
```
</details>

## 5. Distribuição CloudFront

**Para que serve:** é a CDN em si. Junta o bucket, o certificado, a função e a política de headers.

**O que fazer:** CloudFront → Distributions → **Create distribution**.

O assistente do console muda de vez em quando. Os campos abaixo são os que importam.

- **Plano de preço:** se o console oferecer planos de preço fixo ("flat-rate") além do
  **pay-as-you-go**, escolha **pay-as-you-go**: o nível gratuito dele cobre este site. Os planos fixos
  têm limites próprios; leia antes de trocar.
- **Origin:**
  - Origin domain: escolha o bucket na lista (`<<BUCKET_NAME>>.s3.us-east-1.amazonaws.com`). Não use
    o endereço de "website endpoint".
  - Origin access: **Origin access control settings (recommended)** → Create new OAC (nome
    `wr-site-oac`, "Sign requests"). O console vai avisar que é preciso atualizar a política do
    bucket; isso é o passo 6.
- **Default cache behavior:**
  - Viewer protocol policy: **Redirect HTTP to HTTPS**.
  - Allowed HTTP methods: GET, HEAD.
  - Cache policy: **CachingOptimized**. Origin request policy: nenhuma.
  - Response headers policy: `wr-site-security-headers`.
  - Function associations → **Viewer request**: Function type "CloudFront Functions", function
    `wr-site-url-handler`.
- **Settings:**
  - Price class: **Use all edge locations**. Só essa opção inclui a América do Sul, onde está a
    maioria dos visitantes; a diferença de custo aqui é de centavos.
  - Alternate domain names (CNAMEs): `wrtecnologia.app` e `www.wrtecnologia.app`.
  - Custom SSL certificate: o certificado do passo 1.
  - Security policy: **TLSv1.2_2021**.
  - Supported HTTP versions: HTTP/2 e HTTP/3.
  - Default root object: `index.html`.
  - IPv6: On.
  - WAF: **não ativar** (custa por mês e não é necessário para um site estático).
- Clique em Create distribution e anote o **Distribution ID** (ex.: `E1ABCDEF2GHIJK`) e o
  **Distribution domain name** (ex.: `d111111abcdef8.cloudfront.net`).
- Depois de criada, abra a distribuição → **Error pages** → Create custom error response:
  - HTTP error code: **404**.
  - Error caching minimum TTL: `60`.
  - Customize error response: Yes. Response page path: `/404.html`. HTTP response code: **404**.
  - **Não** crie uma para 403. Um 403 indica problema de permissão, e mascará-lo como "página não
    encontrada" esconderia o erro.

**Como conferir:** o status muda de "Deploying" para a data da última modificação (leva alguns
minutos). Abrir `https://dxxxx.cloudfront.net/` ainda vai dar erro, porque o bucket está vazio e sem
política. Isso é normal até o passo 10.

> Um detalhe: `http://www.wrtecnologia.app` faz dois saltos, primeiro para HTTPS e depois para o
> domínio sem `www`. Está certo assim.

## 6. Política do bucket (deixar só o CloudFront ler)

**Para que serve:** autoriza **apenas esta distribuição** a ler os arquivos e a listar o bucket.
Listar é o que faz um arquivo inexistente responder 404, em vez de 403.

**O que fazer:**
1. Abra [`infra/s3/bucket-policy.json`](../infra/s3/bucket-policy.json) e troque os três
   placeholders: account ID, nome do bucket e ID da distribuição.
2. S3 → bucket → Permissions → Bucket policy → Edit. Cole e salve.

**Como conferir:** o editor salva sem erro, e o bucket continua "not public". Tentar abrir
`https://<<BUCKET_NAME>>.s3.amazonaws.com/index.html` no navegador deve dar **403 AccessDenied**, já
que o acesso direto é proibido.

## 7. Login do GitHub na AWS (OIDC) e role de deploy

**Para que serve:** a cada deploy, o GitHub prova para a AWS "sou o workflow do repositório
`wr-tecnologia/site-institucional`, no ambiente `production`" e recebe uma credencial que vale uma
hora. Não existe chave guardada.

**Antes de criar a role:** faça o item 1 do passo 9 (ambiente `production` com a regra de branch
`main`). A role vai confiar nesse ambiente. Se a regra vier depois, existe um intervalo em que um
workflow em outra branch poderia pedir o ambiente e ganhar acesso.

**O que fazer:**
1. IAM → Identity providers → **Add provider**:
   - Provider type: **OpenID Connect**.
   - Provider URL: `https://token.actions.githubusercontent.com`.
   - Audience: `sts.amazonaws.com`.

   Clique em Add provider. Se já existir um provider desse endereço na conta, reutilize.
2. IAM → Roles → **Create role** → Trusted entity type: **Custom trust policy**.
   - Abra [`infra/iam/github-oidc-trust-policy.json`](../infra/iam/github-oidc-trust-policy.json),
     troque `<<ACCOUNT_ID>>` e cole.
   - Confira o `sub` **letra por letra**:
     `repo:wr-tecnologia/site-institucional:environment:production`. A comparação diferencia
     maiúsculas e minúsculas.
   - Next.
3. Permissions: não marque nenhuma política pronta. Next.
   - Role name: `wr-site-deploy`. Create role.
4. Abra a role → Permissions → Add permissions → **Create inline policy** → JSON.
   - Cole [`infra/iam/deploy-permissions-policy.json`](../infra/iam/deploy-permissions-policy.json)
     com os três placeholders trocados.
   - Policy name: `wr-site-deploy`. Create policy.
5. Na role, em Summary → Edit, confira que **Maximum session duration** está em **1 hour**.
6. Copie o **ARN** da role (ex.: `arn:aws:iam::123456789012:role/wr-site-deploy`).

**Como conferir:**
- Na aba Trust relationships aparece o `sub` exatamente como acima.
- Na aba Permissions aparecem só seis ações:
  - `s3:ListBucket`;
  - `s3:GetObject`, `s3:PutObject` e `s3:DeleteObject`;
  - `cloudfront:CreateInvalidation` e `cloudfront:GetInvalidation`.

## 8. DNS no Cloudflare

**Para que serve:** faz o domínio apontar para o CloudFront.

**O que fazer:** Cloudflare → `wrtecnologia.app` → DNS → Records. Crie os dois registros e
**apague** qualquer registro `A`, `AAAA` ou `CNAME` antigo para `@` e `www`.

| Type | Name | Target | Proxy status |
|---|---|---|---|
| CNAME | `@` | `dxxxx.cloudfront.net` (o domain name do passo 5) | **DNS only (nuvem cinza)** |
| CNAME | `www` | `dxxxx.cloudfront.net` | **DNS only (nuvem cinza)** |

- No domínio raiz, o Cloudflare aceita CNAME e o "achata" (CNAME flattening). Pode ignorar o aviso.
- **A nuvem tem que ficar cinza.** Com a nuvem laranja, o tráfego passa pelo proxy do Cloudflare
  antes do CloudFront: duas CDNs, certificados misturados e headers diferentes.
- Do momento em que o DNS aponta para o CloudFront até o primeiro deploy (passo 10), o domínio
  responde erro, porque o bucket ainda está vazio. Se hoje houver algum site no domínio, faça os
  passos 9 e 10 logo em seguida.

**Como conferir:**
- `dig +short wrtecnologia.app` devolve IPs da AWS.
- `curl -sI https://wrtecnologia.app/` mostra headers `x-cache` e `via: ... (CloudFront)`.
- Se aparecer `server: cloudflare`, a nuvem está laranja.

## 9. Ambiente `production` e variáveis no GitHub

**Para que serve:** liga o deploy. Enquanto essas variáveis não existem, o job de deploy só mostra
um aviso e termina verde.

**O que fazer:** GitHub → repositório → Settings → **Environments** → `production`. Ele pode já
existir, porque o GitHub cria o ambiente sozinho na primeira execução do job de deploy. Se não
existir, clique em New environment.
1. **Deployment branches and tags** → **Selected branches and tags** → Add rule → `main`.
   - **Obrigatório.** A role confia no ambiente, não na branch. Sem essa regra, um workflow em outra
     branch que pedisse o ambiente `production` ganharia acesso à AWS.
   - "Required reviewers" é opcional. Não usamos, porque todo merge deve publicar.
2. **Environment variables** → Add variable, uma por linha (não são segredos):

| Name | Value |
|---|---|
| `AWS_REGION` | `us-east-1` |
| `AWS_ROLE_ARN` | ARN da role do passo 7 |
| `AWS_S3_BUCKET` | nome do bucket (sem `s3://`) |
| `AWS_CLOUDFRONT_DISTRIBUTION_ID` | ID da distribuição |
| `SITE_URL` | `https://wrtecnologia.app` (sem barra no final) |

**Como conferir:** a página do ambiente mostra a regra de branch `main` e as cinco variáveis.

## 10. Primeiro deploy

> **Antes do primeiro deploy:** confira `docs/open-questions.md`. Há um item marcado como "bloqueia o
> primeiro deploy" (a IA do Juntos anunciada no site precisa estar ligada no app).

**O que fazer:** Actions → CI → **Run workflow** → branch `main` → deixe `ref` vazio → Run.

**Como conferir:**
- Os jobs `Lint, build and test`, `Lighthouse` e `Deploy to production` ficam verdes.
- O resumo do deploy mostra o commit, o site e o ID da invalidação.
- O passo "Check the live site" lista todas as verificações com `ok`.

A partir daqui, todo merge na `main` publica sozinho.

## 11. Verificação manual

| Comando | Esperado |
|---|---|
| `curl -sI https://wrtecnologia.app/pt/` | `200`, headers de segurança, `cache-control: public, max-age=0, must-revalidate` |
| `curl -sI https://www.wrtecnologia.app/en/` | `301` para `https://wrtecnologia.app/en/` |
| `curl -sI http://wrtecnologia.app/` | `301` para `https://wrtecnologia.app/` |
| `curl -sI https://wrtecnologia.app/pt` | `301` para `/pt/` |
| `curl -sI https://wrtecnologia.app/nao-existe/` | `404` |
| `curl -sI https://<<BUCKET_NAME>>.s3.amazonaws.com/index.html` | `403` |
| [securityheaders.com](https://securityheaders.com) com o domínio | nota A |
| Abrir o site no celular, trocar idioma e tema | tudo funciona |

## 12. Voltar uma versão (rollback)

Se uma versão com problema for ao ar:
1. Ache o commit bom em GitHub → Commits da `main` e copie o **SHA completo** (40 caracteres).
2. Actions → CI → **Run workflow** → branch `main` → `ref` = esse SHA → Run.
3. O workflow testa e publica aquele commit do mesmo jeito que um deploy normal. Ele recusa commits
   que não estão na `main`.

Também dá para abrir uma execução antiga do CI e clicar em **Re-run all jobs**. Isso refaz o build
e os testes daquele commit e publica. Rodar de novo só o job de deploy funciona apenas enquanto o
artefato do build existir (7 dias).

Confira se a execução terminou e **não foi cancelada**. O GitHub guarda só uma execução esperando
na fila da `main`. Se outro merge chegar enquanto o rollback espera, o rollback é descartado, e você
precisa rodar de novo.

> O rollback só funciona para commits **depois** desta feature (002). Commits anteriores não têm
> o job de deploy nem o script de verificação.

Depois, corrija o problema com um PR normal. O próximo merge volta a publicar a `main`.

## 13. Problemas comuns

| Sintoma | Causa provável | Como resolver |
|---|---|---|
| Headers mostram `server: cloudflare` | Nuvem laranja no Cloudflare | Mude os dois CNAMEs para DNS only |
| Certificado não aparece na distribuição | Certificado fora de `us-east-1` ou ainda pendente | Crie em `us-east-1` e espere "Issued" |
| **403 em todas as páginas** | Política do bucket errada ou OAC não associado à origem | Refaça o passo 6 com o ID certo da distribuição; confira a origem no passo 5 |
| 404 em `/pt/`, mas `/pt/index.html` abre | Função não publicada ou não associada como viewer request | Passo 3 (Publish) e passo 5 (Function associations) |
| Deploy falha em "Configure AWS credentials" com `AccessDenied` / "Not authorized to perform sts:AssumeRoleWithWebIdentity" | `sub` diferente na trust policy, ou job rodando fora da `main` | Confira o `sub` letra por letra (passo 7) e a regra de branch do ambiente (passo 9) |
| Deploy falha no sync com `AccessDenied` | Nome do bucket diferente na política da role ou na variável | Compare `AWS_S3_BUCKET` com o `<<BUCKET_NAME>>` usado no passo 7 |
| Site mostra versão antiga | Cache do navegador ou invalidação pendente | Veja a invalidação em CloudFront → Invalidations; recarregue com Ctrl+Shift+R |
| Job "Deploy to production" verde, mas não publicou | Variáveis faltando. O GitHub registra um "deployment" no ambiente mesmo assim | O resumo do job lista quais; passo 9 |
| "Check the live site" falha só no HSTS | Política de headers não associada | Passo 5, Response headers policy |

## 14. Desmontar tudo

Na ordem inversa, para não deixar nada cobrando:
1. GitHub: apague o ambiente `production`. O deploy volta a ser pulado.
2. Cloudflare: apague os CNAMEs `@` e `www` e os de validação do certificado.
3. CloudFront: **Disable** a distribuição, espere terminar e depois **Delete**.
4. CloudFront: apague a função `wr-site-url-handler`, a política `wr-site-security-headers` e o OAC
   `wr-site-oac`.
5. S3: **Empty** o bucket. Com versionamento, isso apaga também as versões antigas. Depois,
   **Delete** o bucket.
6. ACM: apague o certificado.
7. IAM: apague a role `wr-site-deploy` e, se nada mais usar, o identity provider do GitHub.
8. Billing: confira no mês seguinte que o custo foi zero.

## Depois: Terraform

Cada passo acima corresponde a um recurso do Terraform. A tradução, como estudo, fica para depois
(decisão 008):
- `aws_acm_certificate`;
- `aws_s3_bucket` com `_versioning`, `_lifecycle_configuration`, `_policy` e
  `_public_access_block`;
- `aws_cloudfront_function`;
- `aws_cloudfront_response_headers_policy`;
- `aws_cloudfront_origin_access_control`;
- `aws_cloudfront_distribution`;
- `aws_iam_openid_connect_provider`;
- `aws_iam_role` e `aws_iam_role_policy`;
- `cloudflare_record`.

Os arquivos de `infra/` já estão separados por recurso, para facilitar essa tradução.
