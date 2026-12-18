import { expect, test } from '@playwright/test'

import { en } from '../../src/i18n/dictionaries/en'
import { pt } from '../../src/i18n/dictionaries/pt'
import { ageOn } from '../../src/lib/age'
import { localePath } from './helpers'

test.describe('ageOn', () => {
  const cases: [string, number][] = [
    ['2026-12-18T12:00:00', 29],
    ['2027-07-27T23:59:00', 29],
    ['2027-07-28T00:00:00', 30],
    ['2028-02-29T12:00:00', 30],
  ]
  for (const [date, expected] of cases) {
    test(`is ${expected} on ${date}`, () => {
      expect(ageOn('1997-07-28', new Date(date))).toBe(expected)
    })
  }
})

test.describe('founder section', () => {
  const clockCases: [string, string][] = [
    ['2026-12-18T12:00:00', '29'],
    ['2027-07-27T12:00:00', '29'],
    ['2027-07-28T12:00:00', '30'],
  ]
  for (const [date, expected] of clockCases) {
    test(`shows age ${expected} when the visitor's clock says ${date}`, async ({ page }) => {
      await page.clock.setFixedTime(new Date(date))
      await page.goto(localePath('pt'))
      await expect(page.getByTestId('founder-age')).toHaveText(expected)
    })
  }

  for (const [locale, t] of [
    ['pt', pt],
    ['en', en],
  ] as const) {
    test(`shows the role and tags in ${locale}`, async ({ page }) => {
      await page.goto(localePath(locale))
      const about = page.locator('#about')
      await expect(about.getByText(t.about.role, { exact: true })).toBeVisible()
      await expect(about.getByRole('listitem')).toHaveCount(6)
    })
  }

  test('the GitHub link opens safely in a new tab', async ({ page }) => {
    await page.goto(localePath('pt'))
    const link = page.locator('#about a[href="https://github.com/wesley-rfa"]')
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  test('the photo placeholder is visible and hidden from assistive tech', async ({ page }) => {
    await page.goto(localePath('pt'))
    const placeholder = page.getByTestId('founder-placeholder')
    await expect(placeholder).toBeVisible()
    await expect(placeholder).toHaveAttribute('aria-hidden', 'true')
    await expect(page.locator('#about img')).toHaveCount(0)
  })
})
