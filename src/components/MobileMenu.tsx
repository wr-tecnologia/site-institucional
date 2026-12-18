'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

import { CloseIcon, MenuIcon } from './icons'

type MobileMenuProps = {
  openLabel: string
  closeLabel: string
  navLabel: string
  links: { href: string; label: string }[]
  /** Extra controls shown under the links (language switch, WhatsApp action). */
  children?: ReactNode
}

/** Menu for screens below 1024px (Tailwind `lg`, where the header shows the full nav). Hidden without JavaScript; the header shows plain links instead. */
export function MobileMenu({ openLabel, closeLabel, navLabel, links, children }: MobileMenuProps) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false)
    if (returnFocus) buttonRef.current?.focus()
  }, [])

  useEffect(() => {
    if (!open) return
    panelRef.current?.querySelector<HTMLElement>('a, button')?.focus()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close(true)
    }
    const desktop = window.matchMedia('(min-width: 1024px)')
    const onResize = () => {
      if (desktop.matches) close(false)
    }
    document.addEventListener('keydown', onKeyDown)
    desktop.addEventListener('change', onResize)
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      desktop.removeEventListener('change', onResize)
    }
  }, [open, close])

  return (
    <div className="js-only lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((value) => !value)}
        className="interactive border-control text-ink grid size-11 place-items-center rounded-xl border"
      >
        {open ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
      </button>
      <div
        ref={panelRef}
        id="mobile-menu"
        hidden={!open}
        onClick={(event) => {
          if ((event.target as HTMLElement).closest('a')) close(false)
        }}
        className="border-line bg-surface absolute inset-x-0 top-full border-b px-5 pt-2 pb-6 shadow-lg"
      >
        <nav aria-label={navLabel}>
          <ul className="flex flex-col">
            {links.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  className="interactive text-ink-2 font-display block py-3 text-lg font-medium"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-4 flex flex-wrap items-center gap-4">{children}</div>
      </div>
    </div>
  )
}
