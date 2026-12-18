export const locales = ['pt', 'en'] as const satisfies readonly Locale[]

export type Locale = 'pt' | 'en'

export const defaultLocale: Locale = 'pt'

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}

const HTML_LANG: Record<Locale, string> = { pt: 'pt-BR', en: 'en' }
const OG_LOCALE: Record<Locale, string> = { pt: 'pt_BR', en: 'en_US' }

export const htmlLang = (locale: Locale) => HTML_LANG[locale]
export const ogLocale = (locale: Locale) => OG_LOCALE[locale]
