'use client'

import { useState, type CSSProperties } from 'react'

import type { ClientLogo } from '@/content/site'

import { CountryTag } from './CountryTag'

type LogoMarqueeProps = {
  logos: ClientLogo[]
  label: string
  pauseLabel: string
  countryUs: { short: string; full: string }
}

/** The display height as a CSS variable; CSS scales it down on small screens. */
const sizeVar = (height: number) => ({ '--h': `${height}px` }) as CSSProperties

/**
 * Logo painted with the theme's muted colour through a CSS mask, so every client logo shares
 * one colour whatever the file's own colours are (spec 006, FR-003).
 */
function Logo({ logo }: { logo: ClientLogo }) {
  if (!logo.logo) {
    return (
      <span className="client-logo-text font-display" style={sizeVar(logo.displayHeight)}>
        {logo.name}
      </span>
    )
  }
  const mask = `url(${logo.logo})`
  return (
    <span
      role="img"
      aria-label={logo.name}
      className="client-logo"
      style={{
        ...sizeVar(logo.displayHeight),
        aspectRatio: `${logo.width} / ${logo.height}`,
        maskImage: mask,
        WebkitMaskImage: mask,
      }}
    />
  )
}

type LogoListProps = {
  logos: ClientLogo[]
  countryUs: { short: string; full: string }
  label?: string
  hidden?: boolean
}

function LogoList({ logos, countryUs, label, hidden }: LogoListProps) {
  return (
    <ul
      className="client-marquee__list"
      aria-label={label}
      aria-hidden={hidden || undefined}
      inert={hidden || undefined}
    >
      {logos.map((logo) => (
        <li key={logo.name} className="client-marquee__item">
          <Logo logo={logo} />
          {logo.country === 'us' && <CountryTag {...countryUs} />}
        </li>
      ))}
    </ul>
  )
}

/**
 * Looping client logo strip. It only moves with JavaScript on and motion allowed, so it can
 * always be stopped (WCAG 2.2.2); otherwise it shows the logos in static, wrapped rows.
 */
export function LogoMarquee({ logos, label, pauseLabel, countryUs }: LogoMarqueeProps) {
  const [paused, setPaused] = useState(false)

  return (
    <div className="client-marquee" data-paused={paused} data-testid="logo-strip">
      <button
        type="button"
        aria-pressed={paused}
        aria-label={pauseLabel}
        title={pauseLabel}
        onClick={() => setPaused((value) => !value)}
        className="client-marquee__pause interactive border-control text-ink size-11 shrink-0 place-items-center rounded-full border"
      >
        {paused ? (
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="currentColor">
            <path d="M4 2.5v11l9-5.5z" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4" fill="currentColor">
            <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />
          </svg>
        )}
      </button>
      <div className="client-marquee__viewport">
        <div className="client-marquee__track">
          <LogoList logos={logos} countryUs={countryUs} label={label} />
          <LogoList logos={logos} countryUs={countryUs} hidden />
        </div>
      </div>
    </div>
  )
}
