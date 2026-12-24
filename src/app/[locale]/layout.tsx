import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

import '../globals.css'

import { fontVariables } from '../fonts'
import { site } from '@/content/site'
import { htmlLang, isLocale, locales, ogLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { THEME_COLOR, themeScript } from '@/lib/inline-scripts'

/** Dark fallback (no JavaScript); themeScript sets the device or saved theme (feature 016). */
export const viewport: Viewport = { colorScheme: 'dark', themeColor: THEME_COLOR.dark }

export const dynamicParams = false

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDictionary(locale)
  const url = `/${locale}/`
  const image = { url: `/og/${locale}.png`, width: 1200, height: 630, alt: t.meta.ogAlt }

  return {
    metadataBase: new URL(site.url),
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      canonical: url,
      languages: { pt: '/pt/', en: '/en/', 'x-default': '/pt/' },
    },
    openGraph: {
      type: 'website',
      url,
      siteName: 'WR Tecnologia',
      title: t.meta.title,
      description: t.meta.description,
      locale: ogLocale(locale),
      alternateLocale: locales.filter((other) => other !== locale).map(ogLocale),
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: t.meta.title,
      description: t.meta.description,
      images: [image],
    },
  }
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) throw new Error(`Unknown locale "${locale}"`)

  return (
    // The js/no-js class and the theme (saved choice, else device) are set by themeScript before paint.
    <html lang={htmlLang(locale)} className={`no-js ${fontVariables}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  )
}
