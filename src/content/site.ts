/**
 * Language-neutral site data. Copy lives in src/i18n/dictionaries.
 * To add the founder photo or a client logo: put the file under public/ and set its path here.
 */

export type LogoTile = 'light' | 'dark' | null

export type Brand = {
  name: string
  /** Path under /public, e.g. '/clients/zupper.png'. null → the name is shown as text. */
  logo: string | null
  logoTile: LogoTile
  /** Marks a company outside Brazil (shown as a small country tag). */
  country?: 'us'
}

/** One company in the client logo strip (feature 006). */
export type ClientLogo = {
  name: string
  /** Path under /public/clients. null → the name is set in the display font, same colour. */
  logo: string | null
  /** Intrinsic size of the file, for its aspect ratio. */
  width: number
  height: number
  /** Display height in px (20–36), tuned so marks and wordmarks look the same size. */
  displayHeight: number
  country?: 'us'
}

export type ClientGroup = {
  id: 'kontik' | 'elyon' | 'bbr' | 'ticto' | 'invisto'
  name: string
  logo: string | null
  logoTile: LogoTile
  /** Wordmark logos (Ticto) replace the visible name; the name stays as alt text. */
  logoReplacesName: boolean
  brands: Brand[]
  /** 'platform' shows the dictionary's category/description instead of a brand list. */
  kind: 'brands' | 'platform'
  /** Spans the full row from 768px. */
  wide: boolean
}

export type SiteConfig = {
  url: string
  domainLabel: string
  /** WR's own product (section #solutions). */
  juntosUrl: string
  contact: {
    whatsappNumber: string
    phoneDisplay: string
    email: string
  }
  founder: {
    name: string
    /** ISO date (YYYY-MM-DD). */
    birthDate: string
    /** Path under /public, e.g. '/founder/wesley.webp'. null → branded placeholder. */
    photo: string | null
  }
  clientGroups: ClientGroup[]
  /** Logo strip order (spec 006, US1-1). Sources: docs/decisions.md, decision 036. */
  clientLogos: ClientLogo[]
}

const brand = (name: string): Brand => ({ name, logo: null, logoTile: null })

export const site: SiteConfig = {
  url: 'https://wrtecnologia.app',
  domainLabel: 'wrtecnologia.app',
  juntosUrl: 'https://juntos.wrtecnologia.app',
  contact: {
    whatsappNumber: '5583991784922',
    phoneDisplay: '+55 83 99178-4922',
    // Provisional address (docs/open-questions.md).
    email: 'wrtecnologiadev@gmail.com',
  },
  founder: {
    name: 'Wesley Ribeiro',
    birthDate: '1997-07-28',
    photo: '/founder/wesley.webp',
  },
  clientGroups: [
    {
      id: 'kontik',
      name: 'Grupo Kontik',
      logo: null,
      logoTile: 'light',
      logoReplacesName: false,
      brands: [brand('Zupper')],
      kind: 'brands',
      wide: false,
    },
    {
      id: 'elyon',
      name: 'Grupo Elyon',
      logo: null,
      logoTile: 'dark',
      logoReplacesName: false,
      brands: [brand('Gráfica Elyon'), brand('mr.print'), brand('Ampliz')],
      kind: 'brands',
      wide: false,
    },
    {
      id: 'bbr',
      name: 'Grupo BBR',
      logo: null,
      logoTile: 'light',
      logoReplacesName: false,
      brands: [brand('CargoBR')],
      kind: 'brands',
      wide: false,
    },
    {
      id: 'ticto',
      name: 'Ticto',
      logo: null,
      logoTile: 'dark',
      logoReplacesName: true,
      brands: [],
      kind: 'platform',
      wide: false,
    },
    {
      id: 'invisto',
      name: 'Grupo Invisto',
      logo: null,
      logoTile: null,
      logoReplacesName: false,
      brands: [{ ...brand('FineWolf'), country: 'us' }, brand('Invisto')],
      kind: 'brands',
      wide: true,
    },
  ],
  clientLogos: [
    { name: 'Kontik', logo: '/clients/kontik.svg', width: 1789, height: 335, displayHeight: 26 },
    { name: 'Zupper', logo: '/clients/zupper.svg', width: 118, height: 22, displayHeight: 20 },
    {
      name: 'Gráfica Elyon',
      logo: '/clients/elyon.webp',
      width: 175,
      height: 96,
      displayHeight: 36,
    },
    { name: 'mr.print', logo: '/clients/mrprint.webp', width: 359, height: 96, displayHeight: 26 },
    { name: 'Ampliz', logo: '/clients/ampliz.webp', width: 251, height: 56, displayHeight: 26 },
    { name: 'Ticto', logo: '/clients/ticto.svg', width: 105, height: 30, displayHeight: 30 },
    { name: 'CargoBR', logo: null, width: 0, height: 0, displayHeight: 24 },
    { name: 'Invisto', logo: null, width: 0, height: 0, displayHeight: 24 },
    { name: 'FineWolf', logo: null, width: 0, height: 0, displayHeight: 24, country: 'us' },
  ],
}
