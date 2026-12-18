import { site } from '@/content/site'
import type { Dictionary } from '@/i18n/types'

import { LogoMarquee } from './LogoMarquee'
import { Section } from './Section'

export function Clients({ t }: { t: Dictionary }) {
  return (
    <Section
      id="clients"
      eyebrow={t.clients.eyebrow}
      title={t.clients.title}
      titleClassName="max-w-[640px] md:max-w-none"
    >
      <p className="text-muted mt-4 text-lg">{t.clients.subtitle}</p>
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
