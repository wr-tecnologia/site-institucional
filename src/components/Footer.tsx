import { site } from '@/content/site'
import type { Dictionary } from '@/i18n/types'

import { LiveYear } from './LiveYear'
import { WrMark } from './WrMark'

export function Footer({ t }: { t: Dictionary }) {
  return (
    <footer className="border-line bg-surface border-t">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-4 px-5 py-10 md:px-12">
        <div className="flex items-center gap-3">
          <span className="bg-brand grid size-[34px] place-items-center rounded-[9px] text-white">
            <WrMark className="h-[13px] w-[22px]" />
          </span>
          <span className="text-subtle font-mono text-xs">WR TECNOLOGIA · {site.domainLabel}</span>
        </div>
        <p className="text-subtle font-mono text-xs">
          © <LiveYear buildYear={new Date().getFullYear()} /> · {t.footer.location}
        </p>
      </div>
    </footer>
  )
}
