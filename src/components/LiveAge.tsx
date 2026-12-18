'use client'

import { useEffect, useState } from 'react'

import { ageOn } from '@/lib/age'

type LiveAgeProps = {
  birthDate: string
  /** Age computed at build time; shown until the page runs (and without JavaScript). */
  buildAge: number
}

export function LiveAge({ birthDate, buildAge }: LiveAgeProps) {
  const [age, setAge] = useState(buildAge)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with the visitor's clock after hydration
    setAge(ageOn(birthDate, new Date()))
  }, [birthDate])
  return <span data-testid="founder-age">{age}</span>
}
