import type { Metadata, Viewport } from 'next'
import Link from 'next/link'

import './globals.css'

import { fontVariables } from './fonts'
import { WrMark } from '@/components/WrMark'
import { getDictionary } from '@/i18n/dictionaries'
import { THEME_COLOR, themeScript } from '@/lib/inline-scripts'

const pt = getDictionary('pt')
const en = getDictionary('en')

/** Dark fallback (no JavaScript); themeScript sets the device or saved theme (feature 016). */
export const viewport: Viewport = { colorScheme: 'dark', themeColor: THEME_COLOR.dark }

export const metadata: Metadata = {
  title: `${pt.notFound.title} · WR Tecnologia`,
  // Next.js adds <meta name="robots" content="noindex"> to the not-found page by itself.
}

/** Bilingual 404 for any unknown URL (emitted as out/404.html). */
export default function GlobalNotFound() {
  return (
    <html lang="pt-BR" className={`no-js ${fontVariables}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans">
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-10 px-6 py-16">
          <Link
            href="/pt/"
            className="interactive bg-brand grid size-14 place-items-center rounded-2xl text-white"
          >
            <WrMark className="h-5 w-8" />
            <span className="sr-only">WR Tecnologia</span>
          </Link>
          <p className="text-primary font-mono text-sm tracking-[0.3em]">404</p>
          <section className="flex flex-col gap-3">
            <h1 className="font-display text-ink text-3xl font-bold">{pt.notFound.title}</h1>
            <p className="text-muted">{pt.notFound.message}</p>
            <Link href="/pt/" className="interactive text-primary font-semibold">
              {pt.notFound.homeLink}
            </Link>
          </section>
          <section lang="en" className="flex flex-col gap-3">
            <h2 className="font-display text-ink text-2xl font-bold">{en.notFound.title}</h2>
            <p className="text-muted">{en.notFound.message}</p>
            <Link href="/en/" className="interactive text-primary font-semibold">
              {en.notFound.homeLink}
            </Link>
          </section>
        </main>
      </body>
    </html>
  )
}
