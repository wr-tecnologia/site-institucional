import type { Dictionary } from '@/i18n/types'

import { EmailLink, WhatsAppLink } from './ContactLinks'
import { HeroVisual } from './HeroVisual'
import { WhatsAppIcon } from './icons'

export function Hero({ t }: { t: Dictionary }) {
  return (
    // The section spans the full width so its glow (.hero-glow) is never cut on wide screens;
    // the content keeps the 1200 px column.
    <section aria-labelledby="hero-title" className="hero-glow">
      <div className="relative mx-auto grid max-w-[1200px] gap-10 px-5 pt-16 pb-16 md:px-12 md:pt-26 md:pb-23 lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-8">
        <div>
          <p className="border-tag-line bg-tag-bg mb-8 inline-flex items-center gap-2.5 rounded-full border px-4 py-2">
            <span className="bg-success size-[7px] rounded-full" aria-hidden="true" />
            <span className="text-muted font-mono text-xs tracking-[0.12em]">{t.hero.badge}</span>
          </p>

          <h1
            id="hero-title"
            className="font-display text-ink max-w-[920px] text-[40px] leading-[1.04] font-extrabold tracking-[-0.03em] sm:text-[56px] lg:text-[64px] lg:leading-[1.02] xl:text-[70px]"
          >
            {t.hero.headlinePre}
            <span className="relative whitespace-nowrap">
              <span className="text-brand">{t.hero.headlineAccent}</span>
              <span
                aria-hidden="true"
                className="hero-underline bg-brand absolute right-0 bottom-[0.17em] left-0 h-[0.06em] rounded-full"
              />
            </span>
            {t.hero.headlinePost}
          </h1>

          <p className="text-muted mt-7 max-w-[660px] text-lg leading-normal md:text-[21px]">
            {t.hero.subtitle}
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <WhatsAppLink
              t={t}
              className="interactive bg-action text-on-action font-display shadow-brand inline-flex min-h-13 items-center gap-2.5 rounded-[14px] px-7 py-4 text-base font-semibold"
            >
              <WhatsAppIcon className="size-[18px]" />
              {t.hero.ctaWhatsapp}
            </WhatsAppLink>
            <EmailLink className="interactive border-control bg-surface text-ink font-display inline-flex min-h-13 items-center rounded-[14px] border px-7 py-4 text-base font-semibold">
              {t.hero.ctaEmail}
            </EmailLink>
          </div>

          <dl className="mt-14 flex flex-wrap gap-x-14 gap-y-6">
            {t.hero.stats.map((stat) => (
              <div key={stat.value} className="flex flex-col-reverse">
                <dt className="text-subtle mt-1 text-sm">{stat.label}</dt>
                <dd className="font-display text-primary text-[28px] font-bold md:text-[34px]">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <HeroVisual t={t} />
      </div>
    </section>
  )
}
