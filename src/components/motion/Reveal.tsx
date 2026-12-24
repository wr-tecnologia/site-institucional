'use client'

import { m } from 'motion/react'
import type { ReactNode } from 'react'

const tags = { div: m.div, li: m.li, article: m.article } as const

type RevealProps = {
  as?: keyof typeof tags
  /** Position in a group: each step starts 0.08 s later. */
  index?: number
  /** Grows from 96% (photos and the phone mock). */
  scale?: boolean
  /** Starts slightly blurred; only for small items, since blur repaints the whole box. */
  blur?: boolean
  className?: string
  children: ReactNode
}

/**
 * Reveals its content once, when about 20% of it scrolls into view (feature 017): it rises 24 px
 * and fades in. The server HTML carries the hidden start; CSS shows it right away without
 * JavaScript, when printing or for reduced motion (see [data-reveal] in globals.css).
 */
export function Reveal({
  as = 'div',
  index = 0,
  scale = false,
  blur = false,
  className,
  children,
}: RevealProps) {
  const Tag = tags[as]
  return (
    <Tag
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y: 24, scale: scale ? 0.96 : 1, filter: blur ? 'blur(6px)' : 'none' }}
      whileInView={{ opacity: 1, y: 0, scale: 1, filter: 'none' }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: index * 0.08 }}
    >
      {children}
    </Tag>
  )
}
