import type { Dictionary } from '@/i18n/types'

const FORECAST = [52, 64, 58, 72, 80, 88]
const FAMILY = ['#16A075', '#3B82C4', '#F4A72B']

/** Stylized phone showing the Juntos app with fictitious data. Decorative: the card text carries it. */
export function JuntosPhone({ t }: { t: Dictionary }) {
  const m = t.solutions.mock
  return (
    <div
      aria-hidden="true"
      data-testid="juntos-phone"
      className="border-line bg-bg mx-auto w-full max-w-[260px] rounded-[36px] border-[6px] p-4 shadow-[0_24px_60px_rgb(20_18_42/0.16)]"
    >
      <div className="bg-line mx-auto mb-5 h-1.5 w-14 rounded-full" />

      <p className="text-muted text-xs">{m.balanceLabel}</p>
      <p className="font-display text-juntos text-[28px] leading-tight font-bold">
        {m.balanceValue}
      </p>

      <div className="border-line bg-surface mt-4 rounded-2xl border p-3">
        <p className="text-ink-2 text-[11px]">{m.forecastLabel}</p>
        <div className="mt-2 flex h-16 items-end gap-1.5">
          {FORECAST.map((height, index) => (
            <span
              key={index}
              className="bg-juntos-tile flex-1 rounded-t-[4px]"
              style={{ height: `${height}%`, opacity: 0.45 + index * 0.1 }}
            />
          ))}
        </div>
      </div>

      <div className="border-line bg-surface mt-3 flex items-center justify-between rounded-2xl border p-3">
        <div>
          <p className="text-ink text-sm font-semibold">{m.expense}</p>
          <p className="text-muted text-[11px]">{m.category}</p>
        </div>
        <span className="border-tag-line bg-tag-bg text-tag rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold">
          {m.ai}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-muted text-[11px]">{m.familyLabel}</p>
        <div className="flex -space-x-2">
          {FAMILY.map((color) => (
            <span
              key={color}
              className="border-bg size-7 rounded-full border-2"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
