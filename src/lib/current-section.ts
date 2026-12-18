export type SectionPosition = {
  id: string
  /** Distance from the top of the viewport to the section's top edge, in CSS pixels. */
  top: number
}

/**
 * The section the visitor is reading: the last one (in page order) whose top edge has reached the
 * reading line. At the bottom of the page the last section wins, because on tall screens it can
 * never scroll up to the line. Returns null before the first section (the hero has no anchor).
 */
export function currentSectionId(
  sections: SectionPosition[],
  readingLine: number,
  atBottom: boolean,
): string | null {
  if (atBottom) return sections.at(-1)?.id ?? null
  let current: string | null = null
  for (const section of sections) {
    if (section.top <= readingLine) current = section.id
  }
  return current
}

/** Measures the page at this moment and returns the anchor of the section on screen, if any. */
export function sectionOnScreen(): string | null {
  const headerBottom = document.querySelector('header')?.getBoundingClientRect().bottom ?? 0
  const readingLine = headerBottom + (window.innerHeight - headerBottom) / 4
  const root = document.documentElement
  const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2
  const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section[id]')).map(
    (element) => ({ id: element.id, top: element.getBoundingClientRect().top }),
  )
  return currentSectionId(sections, readingLine, atBottom)
}
