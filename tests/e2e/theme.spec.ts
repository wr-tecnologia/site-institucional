import { expect, test, type Page } from '@playwright/test'

import { en } from '../../src/i18n/dictionaries/en'
import { pt } from '../../src/i18n/dictionaries/pt'

import { localePath } from './helpers'

// Features 015 and 016: dark and light themes. The first visit follows the device (dark when it
// has no preference or JavaScript is off); the header button switches and its choice wins.
const DARK_BG = 'rgb(22, 41, 43)'
const LIGHT_BG = 'rgb(246, 248, 246)'
const META = { dark: '#16292b', light: '#f6f8f6' }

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
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
  // React can append a second copy of these metas after hydration: every copy must agree.
  for (const meta of await page.locator('meta[name="theme-color"]').all())
    await expect(meta).toHaveAttribute('content', META[theme])
  for (const meta of await page.locator('meta[name="color-scheme"]').all())
    await expect(meta).toHaveAttribute('content', theme)
}

const save = (page: Page, theme: 'dark' | 'light') =>
  page.addInitScript((t) => localStorage.setItem('wr-theme', t), theme)

test.describe('theme', () => {
  // Chromium reports "no preference" as light, so only light and dark are testable.
  for (const [colorScheme, theme] of [
    ['light', 'light'],
    ['dark', 'dark'],
  ] as const) {
    test(`a ${colorScheme} device starts on the ${theme} site`, async ({ page }) => {
      await page.emulateMedia({ colorScheme })
      for (const path of [localePath('pt'), localePath('en'), '/does-not-exist/']) {
        await page.goto(path)
        await expectTheme(page, theme)
      }
    })
  }

  test('a saved choice wins over the device', async ({ page }) => {
    await save(page, 'dark')
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto(localePath('pt'))
    await expectTheme(page, 'dark')
  })

  test('a saved light choice wins on a dark device', async ({ page }) => {
    await save(page, 'light')
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(localePath('en'))
    await expectTheme(page, 'light')
  })

  test('the page follows a device change until the button is used', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(localePath('pt'))
    await expectTheme(page, 'dark')
    await page.emulateMedia({ colorScheme: 'light' })
    await expectTheme(page, 'light')

    await toggle(page).filter({ visible: true }).click()
    await expectTheme(page, 'dark')
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.emulateMedia({ colorScheme: 'light' })
    await expectTheme(page, 'dark')
  })

  test('with storage blocked, the button still beats a device change', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('blocked')
        },
      })
    })
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(localePath('pt'))
    await toggle(page).filter({ visible: true }).click()
    await expectTheme(page, 'light')
    await page.emulateMedia({ colorScheme: 'light' })
    await page.emulateMedia({ colorScheme: 'dark' })
    await expectTheme(page, 'light')
  })

  test('the button switches and the choice is remembered', async ({ page }) => {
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
    await page.emulateMedia({ colorScheme: 'light' })
    await page.reload()
    await expectTheme(page, 'dark')
  })

  test('the theme is set before the first paint', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' })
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

  test('the chosen theme survives the language switch and the 404', async ({ page }) => {
    // Choose with the button (stored once), then navigate: nothing re-seeds the storage.
    await page.goto(localePath('pt'))
    await toggle(page).filter({ visible: true }).click()
    await expectTheme(page, 'light')
    const menu = page.locator('button[aria-controls="mobile-menu"]')
    if (await menu.isVisible()) await menu.click()
    await page.getByRole('link', { name: 'EN – English' }).filter({ visible: true }).click()
    await expect(page).toHaveURL(/\/en\//)
    await expectTheme(page, 'light')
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
        META.dark,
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
      await page.emulateMedia({ colorScheme: theme })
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
