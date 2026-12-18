import { expect, test } from '@playwright/test'

import { en } from '../../src/i18n/dictionaries/en'
import { pt } from '../../src/i18n/dictionaries/pt'
import { localePath } from './helpers'

const toggleName = { light: pt.nav.themeToDark, dark: pt.nav.themeToLight }

async function bodyBackground(page: import('@playwright/test').Page) {
  return page.evaluate(() => getComputedStyle(document.body).backgroundColor)
}

test.describe('themes', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  for (const scheme of ['light', 'dark'] as const) {
    test(`follows the device preference (${scheme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme })
      await page.goto(localePath('pt'))
      await expect(page.locator('html')).toHaveAttribute('data-theme', scheme)
      await expect(page.getByRole('button', { name: toggleName[scheme] })).toBeVisible()
    })
  }

  test('sets the theme before the first paint', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        ;(window as unknown as { themeAtDcl: string | undefined }).themeAtDcl =
          document.documentElement.dataset.theme
      })
    })
    await page.goto(localePath('pt'))
    expect(
      await page.evaluate(() => (window as unknown as { themeAtDcl?: string }).themeAtDcl),
    ).toBe('dark')
  })

  test('the toggle switches, persists across reload and language', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto(localePath('pt'))
    const lightBg = await bodyBackground(page)

    await page.getByRole('button', { name: toggleName.light }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(page.getByRole('button', { name: toggleName.dark })).toBeVisible()
    expect(await bodyBackground(page)).not.toBe(lightBg)

    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page
      .getByRole('group', { name: pt.nav.languageLabel })
      .first()
      .getByRole('link', { name: 'EN – English' })
      .click()
    await page.waitForURL(/\/en\/$/)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(page.getByRole('button', { name: en.nav.themeToLight })).toBeVisible()
  })

  test('a saved choice beats the device preference', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(localePath('pt'))
    await page.evaluate(() => localStorage.setItem('wr-theme', 'light'))
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  })

  test('without JavaScript, follows the device and hides the toggle', async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      colorScheme: 'dark',
      viewport: { width: 1280, height: 800 },
    })
    const page = await context.newPage()
    await page.goto(localePath('pt'))
    expect(await bodyBackground(page)).toBe('rgb(10, 8, 22)')
    await expect(page.getByRole('button', { name: toggleName.light })).toBeHidden()
    await expect(page.getByRole('button', { name: toggleName.dark })).toBeHidden()
    await context.close()
  })
})
