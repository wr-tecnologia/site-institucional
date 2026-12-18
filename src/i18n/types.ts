import type { Locale } from './config'

export type ServiceId = 'custom-software' | 'migration' | 'applied-ai' | 'full-stack'

/** All user-facing copy for one locale. Both dictionaries must match this type exactly. */
export type Dictionary = {
  meta: { title: string; description: string; ogAlt: string }
  nav: {
    ariaLabel: string
    services: string
    about: string
    clients: string
    cta: string
    menuOpen: string
    menuClose: string
    languageLabel: string
    languageNames: Record<Locale, string>
    themeToDark: string
    themeToLight: string
    skipToContent: string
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
  }
  services: {
    eyebrow: string
    title: string
    items: { id: ServiceId; title: string; description: string }[]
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
    brandsLabel: string
    ticto: { category: string; description: string }
  }
  finalCta: { title: string; subtitle: string; ctaWhatsapp: string }
  footer: { location: string }
  whatsappGreeting: string
  root: { chooseLanguage: string; link: string }
  notFound: { title: string; message: string; homeLink: string }
}
