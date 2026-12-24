import { site } from '@/content/site'
import type { Dictionary } from '@/i18n/types'

import { JuntosIcon } from './JuntosIcon'
import { JuntosPhone } from './JuntosPhone'
import { Section } from './Section'
import { Reveal } from './motion/Reveal'
import { Parallax } from './motion/Parallax'

/** "Our solutions": WR's own products. Juntos is the first one. */
export function Solutions({ t }: { t: Dictionary }) {
  const s = t.solutions
  const j = s.juntos
  return (
    <Section
      id="solutions"
      eyebrow={s.eyebrow}
      title={s.title}
      tone="band"
      bandClassName="section-band--juntos"
    >
      <p className="text-muted mt-4 max-w-[640px] text-lg leading-relaxed">{s.support}</p>

      <Reveal
        as="article"
        className="border-line bg-surface relative mt-12 grid gap-10 overflow-hidden rounded-3xl border p-6 md:p-10 lg:grid-cols-2 lg:items-center lg:gap-14"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -left-40 size-[480px] rounded-full bg-[radial-gradient(circle,var(--color-juntos-soft),transparent_70%)]"
        />

        <div className="relative order-2 lg:order-1">
          <Reveal scale from="left" index={1}>
            <Parallax>
              <JuntosPhone t={t} />
            </Parallax>
          </Reveal>
        </div>

        <div className="relative order-1 lg:order-2">
          <h3 className="font-display text-ink flex items-center gap-3 text-[28px] font-bold">
            <JuntosIcon className="size-12 rounded-[14px]" />
            Juntos
          </h3>
          <p className="font-display text-ink mt-4 text-[22px] leading-snug font-semibold md:text-2xl">
            {j.headline}
          </p>
          <p className="text-ink-2 mt-4 text-[17px] leading-relaxed">
            <strong className="text-ink font-semibold">{j.leadQuestion}</strong>
            {j.leadAnswer}
          </p>

          <ul className="mt-7 grid gap-3 sm:grid-cols-2">
            {j.highlights.map((item, index) => (
              <Reveal
                as="li"
                key={item.title}
                from="right"
                index={index + 1}
                blur
                className="border-line bg-card rounded-2xl border p-4"
              >
                <p className="font-display text-ink flex flex-wrap items-center gap-2 text-[15px] font-semibold">
                  {item.title}
                  {item.soon && (
                    <span className="border-tag-line bg-tag-bg text-tag rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold">
                      {j.soon}
                    </span>
                  )}
                </p>
                <p className="text-muted mt-1.5 text-[14px] leading-relaxed">{item.detail}</p>
              </Reveal>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
            <a
              href={site.juntosUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="interactive bg-action text-on-action font-display shadow-brand inline-flex min-h-12 items-center rounded-[14px] px-6 py-3 text-base font-semibold"
            >
              {j.cta} <span aria-hidden="true">&nbsp;→</span>
              <span className="sr-only"> {t.a11y.newTab}</span>
            </a>
            <p className="text-muted text-sm">{j.note}</p>
          </div>
        </div>
      </Reveal>
    </Section>
  )
}
