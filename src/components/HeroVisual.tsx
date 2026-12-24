import type { CSSProperties } from 'react'

import type { Dictionary } from '@/i18n/types'

import { WR_MARK_PATHS } from './WrMark'

const delay = (ms: number) => ({ '--delay': `${ms}ms` }) as CSSProperties

const BARS = [38, 62, 48, 80, 66]

type Token = { kind: 'keyword' | 'name' | 'plain'; width: number }
const TOKEN_CLASS: Record<Token['kind'], string> = {
  keyword: 'bg-primary opacity-70',
  name: 'bg-brand opacity-60',
  plain: 'bg-line',
}
/** Abstract code: colored bars shaped like a few lines of a source file. */
const CODE_LINES: { indent: number; tokens: Token[] }[] = [
  {
    indent: 0,
    tokens: [
      { kind: 'keyword', width: 22 },
      { kind: 'name', width: 38 },
      { kind: 'plain', width: 18 },
    ],
  },
  {
    indent: 1,
    tokens: [
      { kind: 'keyword', width: 16 },
      { kind: 'plain', width: 46 },
    ],
  },
  {
    indent: 1,
    tokens: [
      { kind: 'name', width: 30 },
      { kind: 'plain', width: 28 },
    ],
  },
  { indent: 2, tokens: [{ kind: 'plain', width: 40 }] },
  { indent: 0, tokens: [{ kind: 'plain', width: 12 }] },
]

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
        className="hero-mark absolute top-[2%] left-1/2 w-[40%] max-w-[160px] -translate-x-1/2 lg:top-[4%] lg:w-[68%] lg:max-w-none"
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
            <stop offset="0" style={{ stopColor: 'var(--brand-text-from)' }} />
            <stop offset="1" style={{ stopColor: 'var(--brand-text-to)' }} />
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
        className="hero-card bg-surface border-line absolute top-[54%] left-0 hidden w-[58%] rounded-2xl border p-4 shadow-[0_18px_40px_rgb(6_14_15/0.10)] lg:block"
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
        className="hero-card bg-surface border-line absolute top-[40%] right-0 w-[46%] max-w-[200px] rounded-2xl border p-2.5 shadow-[0_18px_40px_rgb(6_14_15/0.12)] sm:p-3 lg:top-[40%] lg:right-0 lg:w-[42%]"
        style={delay(620)}
      >
        <p className="text-ink-2 font-mono text-[11px]">{v.codeFile}</p>
        <div className="mt-2.5 space-y-1.5">
          {CODE_LINES.map((line, index) => (
            <div
              key={index}
              className="flex gap-1.5"
              style={{ paddingLeft: `${line.indent * 10}px` }}
            >
              {line.tokens.map((token, tokenIndex) => (
                <span
                  key={tokenIndex}
                  className={`block h-1.5 rounded-full ${TOKEN_CLASS[token.kind]}`}
                  style={{ width: `${token.width}px` }}
                />
              ))}
            </div>
          ))}
        </div>
        <p className="border-line text-ink-2 mt-3 flex items-center gap-1 border-t pt-2.5 font-mono text-[10px] whitespace-nowrap lg:text-[11px]">
          <svg
            viewBox="0 0 12 12"
            className="text-success size-3 shrink-0"
            fill="none"
            focusable="false"
          >
            <path
              d="M2 6.5 L5 9 L10 3"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {v.codeStatus}
        </p>
      </div>

      <div
        className="hero-card bg-surface border-line text-ink absolute top-[50%] left-0 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-2 font-mono text-[10px] shadow-[0_12px_28px_rgb(6_14_15/0.10)] lg:top-auto lg:right-[2%] lg:bottom-[1%] lg:left-auto lg:gap-2 lg:px-3.5 lg:text-xs"
        style={delay(740)}
      >
        <span className="bg-success size-2 rounded-full" />
        {v.liveChip}
      </div>
    </div>
  )
}
