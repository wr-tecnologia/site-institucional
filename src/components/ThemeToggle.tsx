'use client'

import { THEME_STORAGE_KEY } from '@/lib/inline-scripts'

import { MoonIcon, SunIcon } from './icons'

type ThemeToggleProps = {
  toDarkLabel: string
  toLightLabel: string
}

/**
 * The accessible name comes from whichever label is visible for the current theme (CSS, keyed on
 * html[data-theme]), so it is correct before React hydrates. Hidden without JavaScript.
 */
export function ThemeToggle({ toDarkLabel, toLightLabel }: ThemeToggleProps) {
  const toggle = () => {
    const root = document.documentElement
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark'
    root.dataset.theme = next
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next)
    } catch {
      // Storage may be blocked; the theme still changes for this page.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="js-only interactive border-control text-ink grid size-11 place-items-center rounded-xl border md:size-10 md:rounded-full"
    >
      <span className="theme-when-light">
        <MoonIcon className="size-5" />
        <span className="sr-only">{toDarkLabel}</span>
      </span>
      <span className="theme-when-dark">
        <SunIcon className="size-5" />
        <span className="sr-only">{toLightLabel}</span>
      </span>
    </button>
  )
}
