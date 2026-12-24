import Image from 'next/image'

import { site } from '@/content/site'
import type { Dictionary } from '@/i18n/types'

import { LogoMarquee } from './LogoMarquee'
import { Section } from './Section'
import { WrMark } from './WrMark'
import { Reveal } from './motion/Reveal'

const WR_SUFFIX = '\u00a0WR'

/**
 * Shows the WR monogram in place of the written "WR" that ends the title (feature 016), on the line
 * of the word before it. Screen readers still read the full sentence, "WR" included.
 */
function TitleWithMark({ title }: { title: string }) {
  if (!title.endsWith(WR_SUFFIX)) return title
  const head = title.slice(0, -WR_SUFFIX.length)
  const cut = head.lastIndexOf(' ') + 1
  return (
    <>
      {head.slice(0, cut)}
      <span className="whitespace-nowrap">
        {head.slice(cut)}
        {'\u00a0'}
        <span className="sr-only">WR</span>
        <WrMark
          className="text-primary inline-block h-[1.2em] w-[1.96em] align-[-0.18em]"
          strokeWidth={20}
        />
      </span>
    </>
  )
}

export function Clients({ t }: { t: Dictionary }) {
  const countries = [
    { name: t.clients.countryBr, flag: '/flags/br.svg' },
    { name: t.clients.countryUs.full, flag: '/flags/us.svg' },
  ]
  return (
    <Section
      id="clients"
      eyebrow={t.clients.eyebrow}
      title={<TitleWithMark title={t.clients.title} />}
      titleClassName="max-w-[640px] md:max-w-none"
    >
      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3">
        <p id="clients-countries" className="text-muted text-lg">
          {t.clients.countriesLabel}
        </p>
        {/* role="list": Safari drops list semantics when list-style is none. */}
        <ul role="list" aria-labelledby="clients-countries" className="flex flex-wrap gap-3">
          {countries.map((country, index) => (
            <Reveal
              as="li"
              key={country.flag}
              index={index}
              blur
              className="border-tag-line bg-tag-bg text-ink font-display inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-[17px] font-semibold"
            >
              <Image
                src={country.flag}
                alt=""
                width={22}
                height={16}
                className="rounded-[3px] shadow-[0_0_0_1px_var(--color-line)]"
              />
              {country.name}
            </Reveal>
          ))}
        </ul>
      </div>
      <div className="mt-12 md:mt-16">
        <LogoMarquee
          logos={site.clientLogos}
          label={t.clients.marquee.label}
          pauseLabel={t.clients.marquee.pause}
          countryUs={t.clients.countryUs}
        />
      </div>
    </Section>
  )
}
