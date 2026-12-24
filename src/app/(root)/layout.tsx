import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import '../globals.css'

import { fontVariables } from '../fonts'
import { localeRedirectScript, jsClassScript } from '@/lib/inline-scripts'

/** Single dark theme (feature 012): browser UI, form controls and scrollbars match it. */
export const viewport: Viewport = { colorScheme: 'dark', themeColor: '#16292b' }

export const metadata: Metadata = {
  title: 'WR Tecnologia',
  robots: { index: false, follow: true },
}

/** Root layout for "/": a language redirect page (indexed pages are /pt/ and /en/). */
export default function RootRedirectLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`no-js ${fontVariables}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: jsClassScript }} />
        <script dangerouslySetInnerHTML={{ __html: localeRedirectScript }} />
      </head>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  )
}
