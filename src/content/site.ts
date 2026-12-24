/**
 * Language-neutral site data. Copy lives in src/i18n/dictionaries.
 * To add the founder photo or a client logo: put the file under public/ and set its path here.
 */

/** One company in the client logo strip (feature 006). */
export type ClientLogo = {
  name: string
  /** Path under /public/clients. null → the name is set in the display font, same colour. */
  logo: string | null
  /** Intrinsic size of the file, for its aspect ratio. */
  width: number
  height: number
  /**
   * Display height in px from 768 px wide (30–54; 0.75× below), tuned so marks and wordmarks
   * look the same size.
   */
  displayHeight: number
  country?: 'us'
}

export type SiteConfig = {
  url: string
  domainLabel: string
  /** Registered company, from the Junta Comercial certificate (decision 048). */
  company: { legalName: string; cnpj: string }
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
  /** Logo strip order (spec 006, US1-1). Sources: docs/decisions.md, decision 036. */
  clientLogos: ClientLogo[]
}

export const site: SiteConfig = {
  url: 'https://wrtecnologia.app',
  domainLabel: 'wrtecnologia.app',
  company: { legalName: 'WR Tecnologia Ltda.', cnpj: '49.613.025/0001-50' },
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
  clientLogos: [
    {
      name: 'Grupo Kontik',
      logo: '/clients/grupo-kontik.webp',
      width: 290,
      height: 90,
      displayHeight: 48,
    },
    { name: 'Zupper', logo: '/clients/zupper.svg', width: 118, height: 22, displayHeight: 30 },
    {
      name: 'Gráfica Elyon',
      logo: '/clients/elyon.webp',
      width: 175,
      height: 96,
      displayHeight: 54,
    },
    { name: 'mr.print', logo: '/clients/mrprint.webp', width: 359, height: 96, displayHeight: 39 },
    { name: 'Ampliz', logo: '/clients/ampliz.webp', width: 251, height: 56, displayHeight: 39 },
    { name: 'Ticto', logo: '/clients/ticto.svg', width: 105, height: 30, displayHeight: 45 },
    {
      name: 'Grupo Invisto',
      logo: '/clients/grupo-invisto.webp',
      width: 375,
      height: 98,
      displayHeight: 48,
    },
    // Stacked mark (shield above the name): taller than the others so the name stays legible.
    {
      name: 'FineWolf',
      logo: '/clients/finewolf.webp',
      width: 183,
      height: 167,
      displayHeight: 64,
      country: 'us',
    },
  ],
}
