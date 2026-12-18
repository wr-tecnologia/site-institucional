import type { ReactNode } from 'react'

import '../globals.css'

import { fontVariables } from '../fonts'

export const dynamicParams = false

export function generateStaticParams() {
  return [{ locale: 'pt' }]
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  return (
    <html lang={locale === 'pt' ? 'pt-BR' : 'en'} className={fontVariables}>
      <body>{children}</body>
    </html>
  )
}
