# Contract: Public routes and build output

`npm run build` produces `out/` with these files. URLs are what visitors and crawlers see on
`https://wrtecnologia.app`.

| URL | File in `out/` | Behavior |
|---|---|---|
| `/` | `index.html` | Inline script redirects to `/<locale>/` + hash (research R4). Body shows links to `/pt/` and `/en/`. `<meta name="robots" content="noindex, follow">`. |
| `/pt/` | `pt/index.html` | Portuguese one-page site. `lang="pt-BR"`. |
| `/en/` | `en/index.html` | English one-page site. `lang="en"`. |
| `/pt/opengraph-image.png` (hashed name allowed) | under `pt/` | 1200×630 PNG, Portuguese headline. |
| `/en/opengraph-image.png` (hashed name allowed) | under `en/` | 1200×630 PNG, English headline. |
| `/sitemap.xml` | `sitemap.xml` | Lists `https://wrtecnologia.app/pt/` and `/en/` with `xhtml:link` alternates. |
| `/robots.txt` | `robots.txt` | `User-agent: *`, `Allow: /`, `Sitemap: https://wrtecnologia.app/sitemap.xml`. |
| any unknown path | `404.html` | Bilingual "page not found", links to `/pt/` and `/en/`, `noindex`. |
| `/icon.png`, `/apple-icon.png` | root | Brand icons, linked from every page. |

## Head of each locale page

- `<title>` and `<meta name="description">` in that language.
- `<link rel="canonical" href="https://wrtecnologia.app/<locale>/">`.
- `<link rel="alternate" hreflang="pt" href=".../pt/">`, `hreflang="en"` → `/en/`,
  `hreflang="x-default"` → `https://wrtecnologia.app/`.
- `og:title`, `og:description`, `og:url`, `og:locale` (`pt_BR`/`en_US`), `og:image` (absolute URL,
  1200×630), `og:type=website`, `twitter:card=summary_large_image`.
- Inline theme script before stylesheets render (research R5).

## Constraints

- Every internal link ends with `/` (trailing slash).
- No request to any origin other than the site itself when a page loads.
- No `Set-Cookie`, no `document.cookie` writes.
