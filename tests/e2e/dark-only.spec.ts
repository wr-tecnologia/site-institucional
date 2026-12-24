import { expect, test, type Page } from '@playwright/test'

import { en } from '../../src/i18n/dictionaries/en'
import { pt } from '../../src/i18n/dictionaries/pt'

import { localePath } from './helpers'

// Feature 012: one dark theme for everyone, whatever the device setting, with or without JS.
// Feature 013: in the petroleum green brand.
const DARK_BG = 'rgb(22, 41, 43)'
const toggleName = /\b(tema|theme)\b/i

async function expectDark(page: Page) {
  await expect(page.locator('body')).toHaveCSS('background-color', DARK_BG)
  await expect(page.locator('html')).toHaveCSS('color-scheme', 'dark')
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.*/)
  await expect(page.getByRole('button', { name: toggleName })).toHaveCount(0)
}

test.describe('dark theme only', () => {
  for (const colorScheme of ['light', 'dark', 'no-preference'] as const) {
    test(`a ${colorScheme} device gets the dark site`, async ({ page }) => {
      await page.emulateMedia({ colorScheme })
      await page.goto(localePath('pt'))
      await expectDark(page)
    })
  }

  test('without JavaScript on a light device, still dark', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'light' })
    const page = await context.newPage()
    for (const path of [localePath('pt'), localePath('en'), '/does-not-exist/']) {
      await page.goto(path)
      await expectDark(page)
    }
    await context.close()
  })

  test('the 404 page is dark on a light device', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto('/does-not-exist/')
    await expectDark(page)
  })

  test('an old saved light choice is ignored', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto(localePath('en'))
    await page.evaluate(() => localStorage.setItem('wr-theme', 'light'))
    await page.reload()
    await expectDark(page)
  })

  test('marks JavaScript as available before the first paint', async ({ page }) => {
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        ;(window as unknown as { jsAtDcl?: string }).jsAtDcl = document.documentElement.className
      })
    })
    await page.goto(localePath('pt'))
    const classes = await page.evaluate(() => (window as unknown as { jsAtDcl?: string }).jsAtDcl)
    expect(classes).toMatch(/\bjs\b/)
    expect(classes).not.toMatch(/\bno-js\b/)
  })

  test('every root layout declares the dark theme colour for the browser UI', async ({
    browser,
  }) => {
    // No JavaScript, so "/" shows its own page instead of redirecting.
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    for (const path of [localePath('pt'), localePath('en'), '/', '/does-not-exist/']) {
      await page.goto(path)
      await expect(page.locator('meta[name="theme-color"]'), path).toHaveAttribute(
        'content',
        '#16292b',
      )
      await expect(page.locator('meta[name="color-scheme"]'), path).toHaveAttribute(
        'content',
        'dark',
      )
    }
    await context.close()
  })

  test('no theme labels remain in the dictionaries', () => {
    expect(JSON.stringify(pt.nav)).not.toMatch(toggleName)
    expect(JSON.stringify(en.nav)).not.toMatch(toggleName)
  })
})
