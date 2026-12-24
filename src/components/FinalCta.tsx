import { site } from '@/content/site'
import type { Dictionary } from '@/i18n/types'

import { EmailLink, WhatsAppLink } from './ContactLinks'
import { WrMark } from './WrMark'
import { Reveal } from './motion/Reveal'

export function FinalCta({ t }: { t: Dictionary }) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="bg-bg">
      <div className="mx-auto max-w-[1200px] px-5 pt-16 pb-16 md:px-12 md:pt-22 md:pb-22">
        <Reveal className="bg-action relative overflow-hidden rounded-3xl px-6 py-14 md:px-15 md:py-20">
          <WrMark
            className="absolute -top-7 -right-7 h-[171px] w-[280px] text-white opacity-15"
            strokeWidth={13}
          />
          <h2
            id="contact-title"
            className="font-display relative max-w-[640px] text-[34px] leading-[1.05] font-extrabold tracking-[-0.02em] text-white md:text-5xl"
          >
            {t.finalCta.title}
          </h2>
          <p className="relative mt-4 max-w-[520px] text-lg text-white">{t.finalCta.subtitle}</p>
          <div className="relative mt-9 flex flex-wrap gap-4">
            <WhatsAppLink
              t={t}
              className="interactive font-display inline-flex min-h-13 items-center rounded-[14px] bg-white px-7 py-4 text-base font-bold text-[#2f5f61]"
            >
              {t.finalCta.ctaWhatsapp}
            </WhatsAppLink>
            <EmailLink className="interactive font-display inline-flex min-h-13 max-w-full items-center rounded-[14px] border border-white/60 bg-white/15 px-5 py-4 text-[15px] font-semibold text-white sm:px-7 sm:text-base">
              {site.contact.email}
            </EmailLink>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
