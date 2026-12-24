import type { Locale } from './config'

export type ServiceId = 'custom-software' | 'migration' | 'applied-ai' | 'full-stack'

/** All user-facing copy for one locale. Both dictionaries must match this type exactly. */
export type Dictionary = {
  meta: { title: string; description: string; ogAlt: string }
  nav: {
    ariaLabel: string
    services: string
    solutions: string
    about: string
    clients: string
    cta: string
    menuOpen: string
    menuClose: string
    languageLabel: string
    languageNames: Record<Locale, string>
    skipToContent: string
    themeToDark: string
    themeToLight: string
  }
  a11y: { newTab: string }
  hero: {
    badge: string
    headlinePre: string
    headlineAccent: string
    headlinePost: string
    subtitle: string
    ctaWhatsapp: string
    ctaEmail: string
    stats: { value: string; label: string }[]
    /** Text drawn inside the decorative hero visual (hidden from assistive tech). */
    visual: {
      dashboardTitle: string
      codeFile: string
      codeStatus: string
      liveChip: string
    }
  }
  services: {
    eyebrow: string
    title: string
    items: { id: ServiceId; title: string; description: string }[]
  }
  solutions: {
    eyebrow: string
    title: string
    support: string
    juntos: {
      headline: string
      leadQuestion: string
      leadAnswer: string
      highlights: { title: string; detail: string; soon: boolean }[]
      soon: string
      cta: string
      note: string
    }
    /** Fictitious data shown in the decorative phone mock. */
    mock: {
      balanceLabel: string
      balanceValue: string
      forecastLabel: string
      expense: string
      category: string
      ai: string
      familyLabel: string
    }
  }
  about: {
    eyebrow: string
    role: string
    bio1Pre: string
    bio1Post: string
    bio2: string
    photoAlt: string
  }
  clients: {
    eyebrow: string
    title: string
    countriesLabel: string
    countryBr: string
    marquee: { label: string; pause: string }
    countryUs: { short: string; full: string }
  }
  finalCta: { title: string; subtitle: string; ctaWhatsapp: string }
  footer: {
    location: string
    description: string
    navLabel: string
    headings: { site: string; solutions: string; contact: string }
    contactLink: string
    privacy: string
    cnpjLabel: string
    cnpjTitle: string
  }
  whatsappGreeting: string
  root: { chooseLanguage: string; link: string }
  notFound: { title: string; message: string; homeLink: string }
}
