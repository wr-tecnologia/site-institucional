import { expect, test, type Page } from '@playwright/test'

import { en } from '../../src/i18n/dictionaries/en'
import { pt } from '../../src/i18n/dictionaries/pt'

import { localePath } from './helpers'

// Feature 015: dark by default for everyone, with an optional light theme chosen with a button.
const DARK_BG = 'rgb(22, 41, 43)'
const LIGHT_BG = 'rgb(246, 248, 246)'

const toggle = (page: Page, includeHidden = false) =>
  page.getByRole('button', {
    name: new RegExp(`${pt.nav.themeToLight}|${pt.nav.themeToDark}`),
    includeHidden,
  })

async function expectTheme(page: Page, theme: 'dark' | 'light') {
  await expect(page.locator('body')).toHaveCSS(
    'background-color',
    theme === 'dark' ? DARK_BG : LIGHT_BG,
  )
  await expect(page.locator('html')).toHaveCSS('color-scheme', theme)
  if (theme === 'dark') await expect(page.locator('html')).not.toHaveAttribute('data-theme', /.*/)
  else await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  // After hydration React may append a second copy; the browser uses the first one.
  await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute(
    'content',
    theme === 'dark' ? '#16292b' : '#f6f8f6',
  )
  await expect(page.locator('meta[name="color-scheme"]').first()).toHaveAttribute('content', theme)
}

async function saveLight(page: Page) {
  await page.addInitScript(() => localStorage.setItem('wr-theme', 'light'))
}

test.describe('theme', () => {
  for (const colorScheme of ['light', 'dark', 'no-preference'] as const) {
    test(`a ${colorScheme} device starts on the dark site`, async ({ page }) => {
      await page.emulateMedia({ colorScheme })
      await page.goto(localePath('pt'))
      await expectTheme(page, 'dark')
    })
  }

  test('the button switches to light and back, and the choice is remembered', async ({ page }) => {
    await page.goto(localePath('pt'))
    const button = toggle(page).filter({ visible: true })
    await expect(button).toHaveAccessibleName(pt.nav.themeToLight)
    await button.click()
    await expectTheme(page, 'light')
    await expect(button).toHaveAccessibleName(pt.nav.themeToDark)

    await page.reload()
    await expectTheme(page, 'light')

    await toggle(page).filter({ visible: true }).click()
    await expectTheme(page, 'dark')
    await page.reload()
    await expectTheme(page, 'dark')
  })

  test('a saved light choice is applied before the first paint', async ({ page }) => {
    await saveLight(page)
    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        const w = window as unknown as { atDcl?: string }
        w.atDcl = `${document.documentElement.className}|${document.documentElement.dataset.theme}`
      })
    })
    await page.goto(localePath('pt'))
    const atDcl = await page.evaluate(() => (window as unknown as { atDcl?: string }).atDcl)
    expect(atDcl).toMatch(/\bjs\b/)
    expect(atDcl).not.toMatch(/\bno-js\b/)
    expect(atDcl).toMatch(/\|light$/)
  })

  test('the light choice survives the language switch', async ({ page }) => {
    // Choose light with the button (stored once), then navigate: nothing re-seeds the storage.
    await page.goto(localePath('pt'))
    await toggle(page).filter({ visible: true }).click()
    await expectTheme(page, 'light')
    const menu = page.locator('button[aria-controls="mobile-menu"]')
    if (await menu.isVisible()) await menu.click()
    await page.getByRole('link', { name: 'EN – English' }).filter({ visible: true }).click()
    await expect(page).toHaveURL(/\/en\//)
    await expectTheme(page, 'light')
  })

  test('the 404 page honours a saved light choice', async ({ page }) => {
    await page.goto(localePath('pt'))
    await toggle(page).filter({ visible: true }).click()
    await page.goto('/does-not-exist/')
    await expectTheme(page, 'light')
  })

  test('without JavaScript the site is dark and the button is hidden', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: 'light' })
    const page = await context.newPage()
    for (const path of [localePath('pt'), localePath('en'), '/', '/does-not-exist/']) {
      await page.goto(path)
      await expect(page.locator('body'), path).toHaveCSS('background-color', DARK_BG)
      await expect(page.locator('meta[name="theme-color"]'), path).toHaveAttribute(
        'content',
        '#16292b',
      )
    }
    await page.goto(localePath('pt'))
    // One button for desktop, one for mobile; both hidden without JavaScript.
    await expect(toggle(page, true)).toHaveCount(2)
    for (const button of await toggle(page, true).all()) await expect(button).toBeHidden()
    await context.close()
  })

  test('both theme labels exist in each language', () => {
    for (const t of [pt, en]) {
      expect(t.nav.themeToDark).toBeTruthy()
      expect(t.nav.themeToLight).toBeTruthy()
    }
  })
})

test.describe('highlighted sections', () => {
  for (const theme of ['dark', 'light'] as const) {
    test(`Solutions and About form a band that stands out (${theme})`, async ({ page }) => {
      if (theme === 'light') await saveLight(page)
      await page.goto(localePath('pt'))
      const band = theme === 'dark' ? 'rgb(17, 32, 31)' : 'rgb(234, 240, 237)'
      const bg = (id: string) =>
        page.locator(`#${id}`).evaluate((el) => getComputedStyle(el).backgroundColor)
      expect(await bg('solutions')).toBe(band)
      expect(await bg('about')).toBe(band)
      expect(await bg('services')).not.toBe(band)
      expect(await bg('clients')).not.toBe(band)
      // A border splits the block into its two sections.
      await expect(page.locator('#about')).not.toHaveCSS('border-top-width', '0px')
    })
  }
})
