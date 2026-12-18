'use client'

import { useEffect, useState } from 'react'

/** Renders the build-time year, then the visitor's current year once the page runs. */
export function LiveYear({ buildYear }: { buildYear: number }) {
  const [year, setYear] = useState(buildYear)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sync with the clock after hydration
    setYear(new Date().getFullYear())
  }, [])
  return <span data-testid="year">{year}</span>
}
