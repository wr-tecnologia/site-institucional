'use client'

import { m, useScroll, useTransform } from 'motion/react'
import { useRef, type ReactNode } from 'react'

/**
 * Moves its content a little slower than the page while it crosses the screen (feature 017), for
 * a sense of depth: from `distance` px below to `distance` px above. Reduced motion and printing
 * cancel it through the same [data-reveal] CSS rule.
 */
export function Parallax({ distance = 40, children }: { distance?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance])
  return (
    <m.div ref={ref} data-reveal="" style={{ y }}>
      {children}
    </m.div>
  )
}
