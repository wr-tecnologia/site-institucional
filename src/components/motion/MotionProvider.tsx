'use client'

import { LazyMotion, domAnimation } from 'motion/react'
import { useEffect, type ReactNode } from 'react'

/**
 * Loads only Motion's DOM animation features, for the `m` components used by Reveal (feature 017).
 * Until it has hydrated, CSS keeps every [data-reveal] block in its final state, so a slow or
 * failed script never leaves content hidden; `motion-ready` hands them over to Motion.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.add('motion-ready')
  }, [])
  return (
    <LazyMotion features={domAnimation} strict>
      {children}
    </LazyMotion>
  )
}
