import { expect, test } from '@playwright/test'

import { en } from '../../src/i18n/dictionaries/en'
import { pt } from '../../src/i18n/dictionaries/pt'

import { localePath } from './helpers'
import { copyStrings, JARGON } from './jargon'

const dictionaries = { pt, en } as const

for (const locale of ['pt', 'en'] as const) {
  test(`the ${locale} dictionary has no developer jargon`, () => {
    const strings = copyStrings(dictionaries[locale])
    expect(strings.length).toBeGreaterThan(50)
    // Covers meta and social text, alt and aria labels too, not just what is visible.
    expect(strings.filter((text) => JARGON.test(text))).toEqual([])
  })

  test(`no developer jargon in the visible ${locale} copy`, async ({ page }) => {
    await page.goto(localePath(locale))
    const text = await page.locator('body').innerText()
    expect(text.match(JARGON)).toBeNull()
  })
}
