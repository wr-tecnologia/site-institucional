import type { ReactNode } from 'react'

import type { Locale } from '@/i18n/config'
import type { Dictionary } from '@/i18n/types'

import { WhatsAppLink } from './ContactLinks'
import { MobileMenu } from './MobileMenu'
import { WrMark } from './WrMark'

type HeaderProps = {
  t: Dictionary
  locale: Locale
  languageSwitch?: ReactNode
  themeToggle?: ReactNode
}

export function Header({ t, locale, languageSwitch, themeToggle }: HeaderProps) {
  const links = [
    { href: '#services', label: t.nav.services },
    { href: '#solutions', label: t.nav.solutions },
    { href: '#about', label: t.nav.about },
    { href: '#clients', label: t.nav.clients },
  ]

  const cta = (
    <WhatsAppLink
      t={t}
      className="interactive bg-action text-on-action font-display shadow-brand inline-flex min-h-11 items-center rounded-full px-5 py-2.5 text-[15px] font-semibold"
    >
      {t.nav.cta}
    </WhatsAppLink>
  )

  return (
    <header className="border-line bg-header sticky top-0 z-50 border-b backdrop-blur-md">
      <div className="relative mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-4 md:px-12">
        <a href={`/${locale}/`} className="interactive flex items-center gap-3">
          <span className="bg-brand shadow-brand grid size-10 place-items-center rounded-[11px] text-white">
            <WrMark className="h-4 w-[26px]" />
          </span>
          <span className="flex flex-col">
            <span className="font-display text-ink text-[17px] leading-[0.95] font-bold">WR</span>{' '}
            <span className="text-primary mt-0.5 font-mono text-[8px] tracking-[0.34em]">
              TECNOLOGIA
            </span>
          </span>
        </a>

        <div className="font-display hidden items-center gap-6 text-[15px] font-medium lg:flex">
          <nav aria-label={t.nav.ariaLabel}>
            <ul className="flex items-center gap-6">
              {links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="interactive text-ink-2 hover:text-primary">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {languageSwitch}
          {themeToggle}
          {cta}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {themeToggle}
          <MobileMenu
            openLabel={t.nav.menuOpen}
            closeLabel={t.nav.menuClose}
            navLabel={t.nav.ariaLabel}
            links={links}
          >
            {languageSwitch}
            {cta}
          </MobileMenu>
        </div>

        {/* Without JavaScript the menu button is hidden; show the links in a wrapped row instead. */}
        <div className="no-js-only flex w-full flex-wrap items-center justify-between gap-3 lg:hidden">
          <nav aria-label={t.nav.ariaLabel}>
            <ul className="font-display flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-medium">
              {links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="interactive text-ink-2 inline-block py-1">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {languageSwitch}
        </div>
      </div>
    </header>
  )
}
