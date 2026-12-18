# Implementation Plan: Footer in columns

**Branch**: `008-footer-columns` | **Spec**: [spec.md](./spec.md)

## Constitution Check

Bilingual, accessible (landmark, labelled nav, new-tab announcements, AA colours from tokens), static, no new dependencies, no tracking. ✓

## Design

- `src/components/Footer.tsx` (server component):
  - `<footer>` → container `max-w-[1200px] px-5 md:px-12 pt-16 pb-10`.
  - Outer grid: `grid gap-10 grid-cols-2 md:grid-cols-3 lg:grid-cols-[1.4fr_2fr_1fr]`.
    - Brand: `col-span-2 md:col-span-3 lg:col-span-1` — WR mark tile + "WR Tecnologia" + description (`text-muted text-[15px] leading-relaxed max-w-[340px]`).
    - `<nav aria-label={t.footer.navLabel}>`: `col-span-2 grid grid-cols-2 gap-10` (a real grid item; no `display: contents`) with the Navigation and Solutions columns.
    - Contact column: `col-span-2 md:col-span-1`.
  - Column heading: `<h2 id>` with the section-eyebrow classes (`text-primary font-mono text-xs tracking-[0.3em]`), text in capitals in the dictionaries; `<ul aria-labelledby>`; links `inline-flex min-h-6 items-center text-ink-2 hover:text-ink hover:underline` (≥ 24 px target). E-mail link adds `[overflow-wrap:anywhere]`.
  - Divider `border-line mt-12 border-t pt-6`; bottom row `flex flex-col gap-2 md:flex-row md:justify-between font-mono text-xs text-subtle`: left `© <LiveYear> WR Tecnologia`, right `{privacy} · {domainLabel}`. `LiveYear` stays a single instance (tests use its test id).
- Reuse `WhatsAppLink`, `EmailLink`, `site.juntosUrl`; anchors `#services`, `#solutions`, `#about`, `#clients`, `#contact`.
- Copy under `footer`: `description` — PT "Sistemas web, mobile e com IA, feitos sob medida para empresas do Brasil e dos Estados Unidos." / EN "Web, mobile and AI systems, custom-built for companies in Brazil and the United States."; `navLabel` "Rodapé"/"Footer"; `headings` "NAVEGAÇÃO"/"NAVIGATION", "SOLUÇÕES"/"SOLUTIONS", "CONTATO"/"CONTACT"; `contactLink` "Contato"/"Contact"; `privacy` "Este site não usa cookies."/"This site uses no cookies."; `location` kept (PT "João Pessoa, PB · Brasil", EN as is). Nav link labels reuse `t.nav.*`.

## Tests

- New `tests/e2e/footer.spec.ts`: per locale — nav landmark name (a `navigation` role is exposed); heading texts; links ≥ 24 px tall; location appears once in the footer; every link's href (anchors exist on the page), external target/rel/sr text; contact phone/e-mail text; privacy line; year. Layout: at 1280 the four column tops are equal (one row); at 800 the brand block is above the three link columns, which share a top; at 375 Navigation and Solutions share a top and Contact is below. No horizontal scroll at 320 (document `scrollWidth ≤ clientWidth`) with the footer in view.
- Existing `home.spec` (single body > footer), a11y, privacy, i18n (bottom of page → contact) keep passing.
