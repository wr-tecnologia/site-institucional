# Contract: UI structure and accessibility

Tests select elements by role, accessible name and these ids. Implementation may change markup as long as
this contract holds.

## Landmarks and order (each locale page)

1. Skip link "Pular para o conteúdo" / "Skip to content" → `#main`. It is the first focusable element.
2. `<header>` (banner), sticky. It contains:
   - Logo link to `/<locale>/`, whose accessible name is its visible text "WR TECNOLOGIA".
   - `<nav aria-label>` with links `#services`, `#about`, `#clients`.
   - Language switch: a group (labelled by `nav.languageLabel`) with links showing "PT" and "EN"; their
     accessible names start with the visible text ("PT – Português", "EN – English", WCAG 2.5.3), each
     link declares its own `lang`, and the current one has `aria-current="page"`.
   - Theme toggle: `<button>` whose accessible name says the target theme ("Ativar tema escuro" /
     "Switch to dark theme" and the light equivalents).
   - WhatsApp link ("Fale com a gente" / "Get in touch").
   - Below 768px: logo, theme toggle and a menu `<button aria-expanded aria-controls="mobile-menu">`.
     `#mobile-menu` holds the nav links, the language switch and the WhatsApp link. Opening moves focus
     to the first link; Escape closes and returns focus to the button. Without JS (`html.no-js`), the
     links are shown in a wrapped row and the button is hidden.
2a. `<header>`, `<main>` and `<footer>` are siblings in `<body>` (top-level landmarks); the layout does
    not wrap the page in `<main>`.
3. `<main id="main">` with sections, each with `aria-labelledby` pointing to its heading:
   - hero (contains the page's only `<h1>`)
   - `#services` (`<h2>`, four `<h3>`)
   - `#about` (`<h2>` founder name)
   - `#clients` (`<h2>`, five groups as a list)
   - `#contact` (final call to action, `<h2>`)
4. `<footer>` (contentinfo) with the © year in an element `data-testid="year"`.

## Testable hooks

| Element | Hook |
|---|---|
| Founder age | `data-testid="founder-age"` (number only) |
| Footer year | `data-testid="year"` |
| Photo placeholder | `data-testid="founder-placeholder"`, `aria-hidden="true"` |
| Client group card | `data-testid="client-<id>"` |
| WhatsApp links | `a[href^="https://wa.me/5583991784922"]` |
| E-mail links | `a[href="mailto:wrtecnologiadev@gmail.com"]` |
| Theme | `document.documentElement.dataset.theme` ∈ `light`, `dark` |

## Behavior

- Sections have `scroll-margin-top` ≥ the header height.
- `scroll-behavior: smooth` only inside `@media (prefers-reduced-motion: no-preference)`.
- Focus is visible on every interactive element in both themes (≥ 3:1 against its surroundings).
- Touch targets are at least 24×24 CSS px (WCAG 2.2 2.5.8); primary actions are at least 44px high.
- Decorative SVGs have `aria-hidden="true"` and `focusable="false"`.
- External links: `target="_blank"` and `rel="noopener noreferrer"`. Their accessible name says that
  they open in a new tab (visually hidden text).
