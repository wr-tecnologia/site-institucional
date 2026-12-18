import Link from 'next/link'

import { WrMark } from '@/components/WrMark'
import { getDictionary } from '@/i18n/dictionaries'

/** Shown only without JavaScript (or for a moment before the redirect). */
export default function RootPage() {
  const pt = getDictionary('pt')
  const en = getDictionary('en')

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-10 px-6 py-16">
      <span className="bg-brand grid size-14 place-items-center rounded-2xl text-white">
        <WrMark className="h-5 w-8" />
      </span>
      <h1 className="font-display text-ink text-3xl font-bold">WR Tecnologia</h1>
      <div className="flex flex-col gap-8">
        <p className="flex flex-col gap-2">
          <span className="text-muted">{pt.root.chooseLanguage}</span>
          <Link
            href="/pt/"
            hrefLang="pt-BR"
            className="interactive text-primary text-lg font-semibold"
          >
            {pt.root.link}
          </Link>
        </p>
        <p lang="en" className="flex flex-col gap-2">
          <span className="text-muted">{en.root.chooseLanguage}</span>
          <Link
            href="/en/"
            hrefLang="en"
            className="interactive text-primary text-lg font-semibold"
          >
            {en.root.link}
          </Link>
        </p>
      </div>
    </main>
  )
}
