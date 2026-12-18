import { expect, type Page } from '@playwright/test'

export const locales = ['pt', 'en'] as const
export type TestLocale = (typeof locales)[number]

export const localePath = (locale: TestLocale) => `/${locale}/`

export async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  )
  expect(overflow).toBeLessThanOrEqual(0)
}
