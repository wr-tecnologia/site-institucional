import type { ReactNode } from 'react'

import type { Dictionary } from '@/i18n/types'
import { mailtoHref, whatsappHref } from '@/lib/links'

type LinkProps = {
  t: Dictionary
  className?: string
  children: ReactNode
}

/** Opens a WhatsApp conversation in a new tab with the greeting in the page's language. */
export function WhatsAppLink({ t, className, children }: LinkProps) {
  return (
    <a
      href={whatsappHref(t.whatsappGreeting)}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
      <span className="sr-only"> {t.a11y.newTab}</span>
    </a>
  )
}

export function EmailLink({ className, children }: Omit<LinkProps, 't'>) {
  return (
    <a href={mailtoHref()} className={className}>
      {children}
    </a>
  )
}
