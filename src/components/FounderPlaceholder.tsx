import { WrMark } from './WrMark'

/** Shown until the founder photo is added (src/content/site.ts → founder.photo). */
export function FounderPlaceholder() {
  return (
    <div
      data-testid="founder-placeholder"
      aria-hidden="true"
      className="bg-brand grid size-full place-items-center text-white/90"
    >
      <WrMark className="w-2/5" strokeWidth={13} />
    </div>
  )
}
