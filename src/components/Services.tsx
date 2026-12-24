import type { Dictionary } from '@/i18n/types'

import { serviceIcons } from './icons'
import { Section } from './Section'
import { Reveal } from './motion/Reveal'

export function Services({ t }: { t: Dictionary }) {
  return (
    <Section
      id="services"
      eyebrow={t.services.eyebrow}
      title={t.services.title}
      revealHeading={false}
    >
      <ul className="mt-12 grid gap-5 md:grid-cols-2">
        {t.services.items.map((item, index) => {
          const Icon = serviceIcons[item.id]
          return (
            <Reveal
              as="li"
              key={item.id}
              index={index}
              scale
              blur
              className="border-line bg-card rounded-[20px] border p-8 md:p-[38px]"
            >
              <span className="bg-brand shadow-brand mb-5 grid size-13 place-items-center rounded-[14px] text-white">
                <Icon className="size-[26px]" />
              </span>
              <h3 className="font-display text-ink mb-2.5 text-[22px] font-semibold">
                {item.title}
              </h3>
              <p className="text-muted text-[15.5px] leading-relaxed">{item.description}</p>
            </Reveal>
          )
        })}
      </ul>
    </Section>
  )
}
