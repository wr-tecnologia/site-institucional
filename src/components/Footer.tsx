import type { ReactNode } from 'react'

import { site } from '@/content/site'
import type { Dictionary } from '@/i18n/types'

import { EmailLink, WhatsAppLink } from './ContactLinks'
import { LiveYear } from './LiveYear'
import { WrMark } from './WrMark'

const linkClass = 'text-ink-2 hover:text-ink inline-flex min-h-6 items-center hover:underline'

function Column({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <div>
      <h2 id={id} className="text-primary mb-4 font-mono text-xs tracking-[0.3em]">
        {heading}
      </h2>
      <ul aria-labelledby={id} className="flex flex-col gap-2 text-[15px]">
        {children}
      </ul>
    </div>
  )
}

/** Footer in columns (feature 008): brand, navigation, solutions and contact. */
export function Footer({ t }: { t: Dictionary }) {
  const f = t.footer
  const sections = [
    { href: '#services', label: t.nav.services },
    { href: '#solutions', label: t.nav.solutions },
    { href: '#about', label: t.nav.about },
    { href: '#clients', label: t.nav.clients },
    { href: '#contact', label: f.contactLink },
  ]

  return (
    <footer className="border-line bg-surface border-t">
      <div className="mx-auto max-w-[1200px] px-5 pt-16 pb-10 md:px-12">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-3 lg:grid-cols-[1.4fr_2fr_1fr]">
          <div className="col-span-2 md:col-span-3 lg:col-span-1">
            <div className="flex items-center gap-3">
              <span className="bg-brand grid size-[34px] place-items-center rounded-[9px] text-white">
                <WrMark className="h-[13px] w-[22px]" />
              </span>
              <span className="font-display text-ink text-lg font-bold">WR Tecnologia</span>
            </div>
            <p className="text-muted mt-4 max-w-[340px] text-[15px] leading-relaxed">
              {f.description}
            </p>
          </div>

          <nav aria-label={f.navLabel} className="col-span-2 grid grid-cols-2 gap-10 lg:col-span-1">
            <Column id="footer-site" heading={f.headings.site}>
              {sections.map((section) => (
                <li key={section.href}>
                  <a href={section.href} className={linkClass}>
                    {section.label}
                  </a>
                </li>
              ))}
            </Column>
            <Column id="footer-solutions" heading={f.headings.solutions}>
              <li>
                <a
                  href={site.juntosUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkClass}
                >
                  Juntos
                  <span className="sr-only"> {t.a11y.newTab}</span>
                </a>
              </li>
            </Column>
          </nav>

          <div className="col-span-2 md:col-span-1">
            <Column id="footer-contact" heading={f.headings.contact}>
              <li>
                <WhatsAppLink t={t} className={linkClass}>
                  <span className="whitespace-nowrap">WhatsApp · {site.contact.phoneDisplay}</span>
                </WhatsAppLink>
              </li>
              <li>
                <EmailLink className={`${linkClass} [overflow-wrap:anywhere]`}>
                  {site.contact.email}
                </EmailLink>
              </li>
              <li className="text-muted min-h-6">{f.location}</li>
            </Column>
          </div>
        </div>

        <div className="border-line text-subtle mt-12 flex flex-col gap-2 border-t pt-6 font-mono text-xs md:flex-row md:justify-between">
          <p>
            © <LiveYear buildYear={new Date().getFullYear()} /> {site.company.legalName} ·{' '}
            <span className="whitespace-nowrap" data-testid="cnpj">
              <abbr title={f.cnpjTitle} className="cursor-help underline decoration-dotted">
                {f.cnpjLabel}
              </abbr>
              <span className="sr-only"> ({f.cnpjTitle})</span> {site.company.cnpj}
            </span>
          </p>
          <p>
            {f.privacy} · {site.domainLabel}
          </p>
        </div>
      </div>
    </footer>
  )
}
