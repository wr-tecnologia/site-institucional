import type { Locale } from '../config'
import type { Dictionary } from '../types'
import { en } from './en'
import { pt } from './pt'

const dictionaries: Record<Locale, Dictionary> = { pt, en }

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}
