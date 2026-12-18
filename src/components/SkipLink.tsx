export function SkipLink({ label }: { label: string }) {
  return (
    <a
      href="#main"
      className="bg-surface text-ink sr-only z-[60] rounded-lg px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >
      {label}
    </a>
  )
}
