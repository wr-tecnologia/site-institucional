import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import '../globals.css'

import { fontVariables } from '../fonts'
import { localeRedirectScript, THEME_COLOR, themeScript } from '@/lib/inline-scripts'

/** Dark fallback (no JavaScript); themeScript sets the device or saved theme (feature 016). */
export const viewport: Viewport = { colorScheme: 'dark', themeColor: THEME_COLOR.dark }

export const metadata: Metadata = {
  title: 'WR Tecnologia',
  robots: { index: false, follow: true },
}

/** Root layout for "/": a language redirect page (indexed pages are /pt/ and /en/). */
export default function RootRedirectLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`no-js ${fontVariables}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: localeRedirectScript }} />
      </head>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  )
}
