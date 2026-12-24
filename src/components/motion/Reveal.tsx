'use client'

import { m } from 'motion/react'
import type { ReactNode } from 'react'

const tags = { div: m.div, li: m.li, article: m.article } as const

const offsets = { up: { x: 0, y: 48 }, left: { x: -64, y: 0 }, right: { x: 64, y: 0 } } as const

type RevealProps = {
  as?: keyof typeof tags
  /** Where it comes from: below (default), the left or the right. */
  from?: keyof typeof offsets
  /** Position in a group: each step starts 0.12 s later. */
  index?: number
  /** Grows from 92% while entering (cards, photos and the phone mock). */
  scale?: boolean
  /** Starts blurred; only for small items, since blur repaints the whole box. */
  blur?: boolean
  className?: string
  children: ReactNode
}

/**
 * Reveals its content once, when about a quarter of it scrolls into view (feature 017): it slides
 * in from below or a side and fades in over about 0.9 s. The server HTML carries the hidden start;
 * CSS shows it right away without JavaScript, when printing or for reduced motion (see
 * [data-reveal] in globals.css).
 */
export function Reveal({
  as = 'div',
  from = 'up',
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
      initial={{
        opacity: 0,
        ...offsets[from],
        scale: scale ? 0.92 : 1,
        filter: blur ? 'blur(10px)' : 'none',
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        filter: 'blur(0px)',
        // Drop the filter at the end so the box does not stay a separate layer.
        transitionEnd: { filter: 'none' },
      }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: index * 0.12 }}
    >
      {children}
    </Tag>
  )
}
