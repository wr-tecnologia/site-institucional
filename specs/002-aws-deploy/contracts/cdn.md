# Contract: CDN behavior

Base: `https://wrtecnologia.app`. "→ 301 X" means status 301 with `Location: X`.

## URL handling (viewer request function + distribution settings)

| Request | Response |
|---|---|
| `http://wrtecnologia.app/pt/` | → 301 `https://wrtecnologia.app/pt/` (viewer protocol policy) |
| `https://www.wrtecnologia.app/en/?a=1` | → 301 `https://wrtecnologia.app/en/?a=1` |
| `/` | 200, `index.html` (root redirect page) |
| `/pt/`, `/en/` | 200, `pt/index.html`, `en/index.html` |
| `/pt` | → 301 `/pt/` |
| `/pt?x=1&x=2&flag` | → 301 `/pt/?x=1&x=2&flag=` (CloudFront parses `flag` as an empty value) |
| `/pt/index.html` | 200 (served as is, no redirect) |
| `/sitemap.xml`, `/robots.txt`, `/og/pt.png`, `/_next/static/...` | 200, file as is |
| `/does-not-exist/`, `/nope`→`/nope/`, `/foo.png` (missing), `/404/`, `/_not-found/` | 404 with `404.html` body |
| any request when the CDN cannot read the bucket (policy/OAC broken) | 403 (not mapped to the 404 page) |

## Caching (set on upload as `Cache-Control`)

| Path | Cache-Control |
|---|---|
| `/_next/static/**` | `public, max-age=31536000, immutable` |
| `**/*.html`, `**/*.txt`, `/sitemap.xml`, `/robots.txt` | `public, max-age=0, must-revalidate` |
| anything else | `public, max-age=86400` |

## Security headers (every response, including errors)

| Header | Value |
|---|---|
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` |
| `Content-Security-Policy` | see research R11 (exact string in `infra/cloudfront/response-headers-policy.json`) |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=()` |

## Origin access

- Direct request to the bucket's S3 URL → 403.
- The distribution reads with OAC (SigV4). The bucket policy allows that distribution only, with
  `s3:GetObject` on objects and `s3:ListBucket` on the bucket (so missing keys are 404, not 403).
- Not published: `404/index.html` and `_not-found/index.html` from the build.
