import Image from 'next/image'

import { site } from '@/content/site'
import type { Dictionary } from '@/i18n/types'
import { ageOn } from '@/lib/age'

import { FounderPlaceholder } from './FounderPlaceholder'
import { LiveAge } from './LiveAge'
import { Reveal } from './motion/Reveal'
import { Parallax } from './motion/Parallax'

export function About({ t }: { t: Dictionary }) {
  const { founder } = site
  const age = ageOn(founder.birthDate, new Date())

  return (
    <section id="about" aria-labelledby="about-title" className="border-line section-band border-y">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-5 py-16 md:grid-cols-[minmax(0,380px)_1fr] md:gap-14 md:px-12 md:py-22">
        <Reveal scale from="left" className="relative mx-auto w-full max-w-[380px]">
          <div
            className="bg-brand absolute -inset-3.5 rounded-[28px] opacity-20 blur-2xl"
            aria-hidden="true"
          />
          <Parallax distance={30}>
            <div className="border-line relative aspect-[380/440] overflow-hidden rounded-3xl border">
              {founder.photo ? (
                <Image
                  src={founder.photo}
                  alt={t.about.photoAlt}
                  fill
                  sizes="(min-width: 768px) 380px, 100vw"
                  className="object-cover"
                />
              ) : (
                <FounderPlaceholder />
              )}
            </div>
          </Parallax>
        </Reveal>

        <Reveal from="right" index={1}>
          <p className="text-primary mb-3.5 font-mono text-xs tracking-[0.3em]">
            {t.about.eyebrow}
          </p>
          <h2
            id="about-title"
            className="font-display text-ink text-[32px] leading-[1.05] font-bold tracking-[-0.02em] md:text-[44px]"
          >
            {founder.name}
          </h2>
          <p className="font-display text-primary mt-2 text-base font-semibold">{t.about.role}</p>
          <p className="text-ink-2 mt-5 max-w-[560px] text-[17px] leading-[1.65]">
            {t.about.bio1Pre}
            <LiveAge birthDate={founder.birthDate} buildAge={age} />
            {t.about.bio1Post}
          </p>
          <p className="text-muted mt-4 max-w-[560px] text-[17px] leading-[1.65]">{t.about.bio2}</p>
        </Reveal>
      </div>
    </section>
  )
}
