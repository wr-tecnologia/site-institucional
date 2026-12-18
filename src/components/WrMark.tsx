/** Stroke paths of the WR monogram (viewBox 0 0 196 120), shared with the animated hero mark. */
export const WR_MARK_PATHS = [
  'M20,26 L46,94 L74,48 L102,94 L128,26 L128,94',
  'M128,31 H154 A16,16 0 0 1 154,63 H128',
  'M141,60 L176,94',
] as const

type WrMarkProps = {
  className?: string
  strokeWidth?: number
}

/** WR monogram from the brand guide. Decorative: the accessible name lives on the parent link. */
export function WrMark({ className, strokeWidth = 17 }: WrMarkProps) {
  return (
    <svg
      viewBox="0 0 196 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <g
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {WR_MARK_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  )
}
