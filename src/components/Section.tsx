import type { ReactNode } from 'react'

type SectionProps = {
  id: string
  eyebrow: string
  title: ReactNode
  /** 'band' marks a highlighted section (feature 015); bandClassName picks its glow. */
  tone?: 'surface' | 'bg' | 'band'
  bandClassName?: string
  /** Replaces the title's default 640px max width (e.g. 'md:max-w-none' for a one-line title). */
  titleClassName?: string
  children: ReactNode
}

/** Shared section shell: anchor, eyebrow label and an h2 that names the region. */
export function Section({
  id,
  eyebrow,
  title,
  tone = 'surface',
  bandClassName = '',
  titleClassName = 'max-w-[640px]',
  children,
}: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={`border-line border-t ${
        tone === 'band'
          ? `section-band ${bandClassName}`
          : tone === 'surface'
            ? 'bg-surface'
            : 'bg-bg'
      }`}
    >
      <div className="mx-auto max-w-[1200px] px-5 py-16 md:px-12 md:py-22">
        <p className="text-primary mb-3.5 font-mono text-xs tracking-[0.3em]">{eyebrow}</p>
        <h2
          id={`${id}-title`}
          className={`font-display text-ink ${titleClassName} text-[32px] leading-[1.08] font-bold tracking-[-0.02em] md:text-[44px]`}
        >
          {title}
        </h2>
        {children}
      </div>
    </section>
  )
}
