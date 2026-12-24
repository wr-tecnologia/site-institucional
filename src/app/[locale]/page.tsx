import { About } from '@/components/About'
import { Clients } from '@/components/Clients'
import { FinalCta } from '@/components/FinalCta'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { Hero } from '@/components/Hero'
import { LanguageSwitch } from '@/components/LanguageSwitch'
import { Services } from '@/components/Services'
import { Solutions } from '@/components/Solutions'
import { SkipLink } from '@/components/SkipLink'
import { ThemeToggle } from '@/components/ThemeToggle'
import { isLocale } from '@/i18n/config'
import { getDictionary } from '@/i18n/dictionaries'
import { MotionProvider } from '@/components/motion/MotionProvider'

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) throw new Error(`Unknown locale "${locale}"`)
  const t = getDictionary(locale)

  return (
    <>
      <SkipLink label={t.nav.skipToContent} />
      <Header
        t={t}
        locale={locale}
        languageSwitch={<LanguageSwitch locale={locale} t={t} />}
        themeToggle={
          <ThemeToggle toDarkLabel={t.nav.themeToDark} toLightLabel={t.nav.themeToLight} />
        }
      />
      <MotionProvider>
        <main id="main" tabIndex={-1} className="outline-none">
          <Hero t={t} />
          <Services t={t} />
          <Solutions t={t} />
          <About t={t} />
          <Clients t={t} />
          <FinalCta t={t} />
        </main>
      </MotionProvider>
      <Footer t={t} />
    </>
  )
}
