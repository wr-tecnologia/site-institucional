'use client'

import { THEME_COLOR, THEME_STORAGE_KEY } from '@/lib/inline-scripts'

import { MoonIcon, SunIcon } from './icons'

type ThemeToggleProps = {
  toDarkLabel: string
  toLightLabel: string
}

type Theme = keyof typeof THEME_COLOR

function syncMetas(theme: Theme) {
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((meta) => meta.setAttribute('content', THEME_COLOR[theme]))
  document
    .querySelectorAll('meta[name="color-scheme"]')
    .forEach((meta) => meta.setAttribute('content', theme))
}

/**
 * Switches between the dark and light themes and remembers the choice (features 015 and 016).
 * The accessible name comes from whichever label is visible for the current theme (CSS keyed on
 * html[data-theme]), so it is right before React hydrates. Hidden without JavaScript.
 */
export function ThemeToggle({ toDarkLabel, toLightLabel }: ThemeToggleProps) {
  const toggle = () => {
    const root = document.documentElement
    const next = root.dataset.theme === 'light' ? 'dark' : 'light'
    root.dataset.theme = next
    // Marks an explicit choice, so a later device change no longer overrides it (even when storage
    // is blocked and the choice cannot be saved).
    root.dataset.themeChosen = ''
    syncMetas(next)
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
      <span className="theme-when-dark">
        <SunIcon className="size-5" />
        <span className="sr-only">{toLightLabel}</span>
      </span>
      <span className="theme-when-light">
        <MoonIcon className="size-5" />
        <span className="sr-only">{toDarkLabel}</span>
      </span>
    </button>
  )
}
