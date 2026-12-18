/** A body with a rounded top: width = 2 × radius, from (x, top) down to bottom. */
const body = (x: number, top: number, r: number, bottom: number) =>
  `M${x},${top + r} A${r},${r} 0 0 1 ${x + 2 * r},${top + r} V${bottom} H${x} Z`

/** Juntos app icon (three family figures on green), redrawn as SVG. Decorative. */
export function JuntosIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1024 1024"
      className={className}
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="1024" height="1024" rx="230" fill="var(--color-juntos-tile)" />
      <g fill="#fff">
        <circle cx="340" cy="384" r="72" />
        <path d={body(260, 456, 80, 744)} />
        <circle cx="512" cy="472" r="56" />
        <path d={body(452, 564, 60, 752)} />
        <circle cx="684" cy="344" r="80" />
        <path d={body(596, 424, 88, 752)} />
      </g>
    </svg>
  )
}
