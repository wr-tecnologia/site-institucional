import type { CSSProperties } from 'react'

import type { Dictionary } from '@/i18n/types'

import { WR_MARK_PATHS } from './WrMark'

const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties

const BARS = [38, 62, 48, 80, 66]

/**
 * Decorative hero visual: the WR mark draws itself and three cards rise into place, once.
 * Pure CSS (globals.css, "Hero animation"); the base styles are the final state, so reduced motion,
 * old browsers and no-JS visitors see the finished composition. Hidden from assistive tech.
 */
export function HeroVisual({ t }: { t: Dictionary }) {
  const v = t.hero.visual
  return (
    <div
      aria-hidden="true"
      data-testid="hero-visual"
      className="relative h-[260px] overflow-hidden lg:h-[460px]"
    >
      <div className="hero-dots absolute inset-0" />

      <svg
        viewBox="0 0 196 120"
        fill="none"
        className="hero-mark absolute top-[6%] left-1/2 w-[46%] max-w-[220px] -translate-x-1/2 lg:top-[4%] lg:w-[68%] lg:max-w-none"
        focusable="false"
      >
        <defs>
          <linearGradient
            id="hero-wr-gradient"
            gradientUnits="userSpaceOnUse"
            x1="0"
            y1="0"
            x2="196"
            y2="120"
          >
            <stop offset="0" stopColor="#7c5cfc" />
            <stop offset="1" stopColor="#c13bff" />
          </linearGradient>
        </defs>
        <g
          stroke="url(#hero-wr-gradient)"
          strokeWidth={14}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={0.9}
        >
          {WR_MARK_PATHS.map((d, index) => (
            <path key={d} d={d} pathLength={1} style={delay(index * 120)} />
          ))}
        </g>
      </svg>

      <div
        className="hero-card bg-surface border-line absolute top-[54%] left-0 hidden w-[58%] rounded-2xl border p-4 shadow-[0_18px_40px_rgb(20_18_42/0.10)] lg:block"
        style={delay(500)}
      >
        <div className="flex items-center gap-1.5">
          <span className="bg-line size-2 rounded-full" />
          <span className="bg-line size-2 rounded-full" />
          <span className="bg-line size-2 rounded-full" />
          <span className="text-ink-2 ml-2 font-mono text-xs">{v.dashboardTitle}</span>
        </div>
        <div className="mt-4 flex h-24 items-end gap-2.5">
          {BARS.map((height, index) => (
            <span
              key={index}
              className="bg-brand flex-1 rounded-t-md opacity-80"
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </div>

      <div
        className="hero-card bg-surface border-line absolute top-[44%] right-0 w-[42%] max-w-[200px] rounded-[26px] border p-3 shadow-[0_18px_40px_rgb(20_18_42/0.12)] lg:top-[40%] lg:right-0 lg:w-[42%]"
        style={delay(620)}
      >
        <div className="bg-line mx-auto mb-3 h-1.5 w-10 rounded-full" />
        <p className="text-muted text-[11px] leading-tight">{v.phoneLabel}</p>
        <p className="font-display text-ink text-lg leading-tight font-bold lg:text-xl">
          {v.phoneValue}
        </p>
        <div className="mt-3 space-y-2">
          <span className="bg-line block h-2 w-full rounded-full" />
          <span className="bg-line block h-2 w-4/5 rounded-full" />
          <span className="bg-line block h-2 w-3/5 rounded-full" />
        </div>
      </div>

      <div
        className="hero-card bg-surface border-line text-ink absolute top-[50%] left-0 inline-flex items-center gap-1.5 rounded-full border px-3 py-2 font-mono text-[11px] shadow-[0_12px_28px_rgb(20_18_42/0.10)] lg:top-auto lg:right-[6%] lg:bottom-[4%] lg:left-auto lg:gap-2 lg:px-3.5 lg:text-xs"
        style={delay(740)}
      >
        <span className="bg-success size-2 rounded-full" />
        {v.aiChip}
      </div>
    </div>
  )
}
