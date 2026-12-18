import type { Locale } from '../config'
import type { Dictionary } from '../types'
import { pt } from './pt'

const dictionaries: Partial<Record<Locale, Dictionary>> = { pt }

export function getDictionary(locale: Locale): Dictionary {
  const dictionary = dictionaries[locale]
  if (!dictionary) throw new Error(`Missing dictionary for locale "${locale}"`)
  return dictionary
}
