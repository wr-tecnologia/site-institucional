/** Small visible country tag ("EUA"/"USA"); screen readers hear the full name once instead. */
export function CountryTag({ short, full }: { short: string; full: string }) {
  return (
    <>
      <span
        aria-hidden="true"
        className="border-tag-line text-tag rounded-full border px-1.5 py-0.5 font-mono text-[10px] leading-none font-semibold tracking-[0.08em]"
      >
        {short}
      </span>
      <span className="sr-only"> ({full})</span>
    </>
  )
}
