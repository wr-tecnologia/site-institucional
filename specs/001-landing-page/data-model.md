# Data Model: Institutional Landing Page

There is no database. The "data" is typed content compiled into the static pages. Types live in
`src/content/site.ts` and `src/i18n/dictionaries/pt.ts`.

## Locale

- `Locale = 'pt' | 'en'`; `defaultLocale = 'pt'`; `locales = ['pt', 'en']`.
- `isLocale(value: string): value is Locale`.
- Mapping to Open Graph locale: `pt → pt_BR`, `en → en_US`.

## Dictionary (one per locale)

`Dictionary` is the type of `pt.ts`; `en.ts` must `satisfies Dictionary`. A missing or extra key fails
`npm run typecheck`.

| Group | Keys |
|---|---|
| `meta` | `title`, `description`, `ogAlt` |
| `nav` | `services`, `about`, `clients`, `cta`, `menuOpen`, `menuClose`, `languageLabel`, `themeToDark`, `themeToLight`, `skipToContent` |
| `hero` | `badge`, `headlinePre`, `headlineAccent`, `headlinePost`, `subtitle`, `ctaWhatsapp`, `ctaEmail`, `stats[3] {value, label}` |
| `services` | `eyebrow`, `title`, `items[4] {id, title, description}` |
| `about` | `eyebrow`, `role`, `bio1(age: number) → string`, `bio2`, `photoAlt`, `githubLabel` |
| `clients` | `eyebrow`, `title`, `brandsLabel`, `ticto {category, description}` |
| `finalCta` | `title`, `subtitle`, `ctaWhatsapp` |
| `footer` | `location` |
| `whatsappGreeting` | pre-filled message |
| `root` | `title`, `chooseLanguage`, `linkPt`, `linkEn` (root page; both dictionaries are shown) |
| `notFound` | `title`, `message`, `homeLink` (404 page; both dictionaries are shown) |

Rules:
- Copy comes from `brand/prototipo-site.html` with the spec's FR-002 changes.
- `bio1` is a function so the age can be inserted at build time and at view time with the same wording.
- Service ids are `custom-software`, `migration`, `applied-ai`, `full-stack`, and map to icons.

## SiteConfig (language-neutral, `src/content/site.ts`)

```text
SiteConfig
├── url: 'https://wrtecnologia.app'
├── domainLabel: 'wrtecnologia.app'
├── contact
│   ├── whatsappNumber: '5583991784922'   # digits only, used in wa.me
│   ├── phoneDisplay: '+55 83 99178-4922'
│   └── email: 'wrtecnologiadev@gmail.com'   # provisional (FR-010)
├── founder
│   ├── name: 'Wesley Ribeiro'
│   ├── birthDate: '1997-07-28'           # ISO date, month is 1-based
│   ├── githubUrl: 'https://github.com/wesley-rfa'
│   ├── githubLabel: 'github.com/wesley-rfa'
│   ├── techTags: ['PHP','Laravel','React','React Native','WordPress','Docker']
│   └── photo: string | null              # path under /public; null → placeholder
└── clientGroups: ClientGroup[]           # order as in the prototype
```

## ClientGroup

| Field | Type | Notes |
|---|---|---|
| `id` | string | `kontik`, `elyon`, `bbr`, `ticto`, `invisto` |
| `name` | string | "Grupo Kontik", "Grupo Elyon", "Grupo BBR", "Ticto", "Grupo Invisto" |
| `logo` | `string \| null` | path under `/public/clients/`; null → name as text |
| `brands` | `Brand[]` | empty for Ticto |
| `kind` | `'brands' \| 'platform'` | `platform` renders the dictionary's `clients.ticto` category and description |
| `wide` | boolean | Grupo Invisto spans the full row on desktop, as in the prototype |

Brand: `{ name: string; logo: string | null }`.

Initial data: Kontik → [Zupper]; Elyon → [Gráfica Elyon, mr.print]; BBR → [CargoBR]; Ticto → platform;
Invisto → [FineWolf, Invisto]. All logos `null` until files are supplied.

## Browser state

| Key | Values | Written by | Read by |
|---|---|---|---|
| `wr-locale` | `pt` \| `en` | LanguageSwitch click | root redirect script |
| `wr-theme` | `light` \| `dark` | ThemeToggle click | head theme script |

Absent key means "follow the browser/device". All access is wrapped in `try/catch` (storage may be blocked).

## Derived values

- `ageOn(birth, date)`: full years between `birth` and `date`, decremented if the birthday has not
  happened yet in `date`'s year. Computed in local time.
- `currentYear`: `new Date().getFullYear()`.
- `whatsappHref(text) = 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(text)`.
- `mailtoHref = 'mailto:' + email`.
