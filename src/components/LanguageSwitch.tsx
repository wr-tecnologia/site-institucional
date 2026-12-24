'use client'

import Link from 'next/link'
import type { MouseEvent } from 'react'

import { htmlLang, locales, type Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/types'
import { sectionOnScreen } from '@/lib/current-section'
import { LOCALE_STORAGE_KEY } from '@/lib/inline-scripts'

type LanguageSwitchProps = {
  locale: Locale
  t: Dictionary
}

/**
 * Plain links to /pt/ and /en/ (they work without JavaScript). With JavaScript, the click also
 * remembers the choice for the root redirect and opens the other language at the section on screen
 * (measured at click time: the address #hash may point to a section visited earlier).
 */
export function LanguageSwitch({ locale, t }: LanguageSwitchProps) {
  const onClick = (target: Locale) => (event: MouseEvent<HTMLAnchorElement>) => {
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, target)
    } catch {
      // Storage may be blocked; the switch still works for this visit.
    }
    if (target === locale) return
    event.preventDefault()
    // A full page load, not a client-side navigation: both locales share one root layout, and a
    // client navigation would re-render <html> and drop the js state and theme set before paint.
    const section = sectionOnScreen()
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign(`/${target}/${section ? `#${section}` : ''}`)
  }

  return (
    <div
      role="group"
      aria-label={t.nav.languageLabel}
      className="border-control inline-flex overflow-hidden rounded-full border font-mono text-xs font-bold"
    >
      {locales.map((target) => {
        const current = target === locale
        return (
          <Link
            key={target}
            href={`/${target}/`}
            lang={htmlLang(target)}
            hrefLang={htmlLang(target)}
            aria-label={t.nav.languageNames[target]}
            aria-current={current ? 'page' : undefined}
            onClick={onClick(target)}
            className={`interactive inline-flex min-h-10 min-w-11 items-center justify-center px-3 ${
              current ? 'bg-action text-on-action' : 'text-subtle hover:text-primary'
            }`}
          >
            {target.toUpperCase()}
          </Link>
        )
      })}
    </div>
  )
}
