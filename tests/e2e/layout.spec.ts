import { expect, test } from '@playwright/test'

import { expectNoHorizontalScroll, localePath } from './helpers'

test.describe('layout', () => {
  for (const width of [320, 768, 1024, 1280]) {
    test(`has no horizontal scroll at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(localePath('pt'))
      await expectNoHorizontalScroll(page)
    })
  }

  test('anchor targets are not hidden under the sticky header', async ({ page }) => {
    await page.goto(`${localePath('pt')}#clients`)
    await page.waitForTimeout(800)
    const headerBottom = await page
      .locator('body > header')
      .evaluate((el) => el.getBoundingClientRect().bottom)
    const titleTop = await page
      .locator('#clients-title')
      .evaluate((el) => el.getBoundingClientRect().top)
    expect(titleTop).toBeGreaterThanOrEqual(headerBottom)
  })

  test('the skip link is the first focusable element and moves focus to main', async ({ page }) => {
    await page.goto(localePath('pt'))
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Pular para o conteúdo' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(page.locator('#main')).toBeFocused()
  })

  test('smooth scrolling follows the reduced-motion preference', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(localePath('pt'))
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
    ).toBe('auto')
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    expect(
      await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior),
    ).toBe('smooth')
  })

  for (const width of [768, 1024, 1280]) {
    test(`the header stays on one row at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(localePath('pt'))
      const height = await page
        .locator('body > header')
        .evaluate((el) => el.getBoundingClientRect().height)
      expect(height).toBeLessThanOrEqual(80)
    })
  }

  test('every image loads', async ({ page }) => {
    // Nothing keeps moving (the client logo strip), so scrolling an image into view settles.
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(localePath('pt'), { waitUntil: 'load' })
    // Lazy images (the founder photo) only load near the viewport: bring each one into view.
    for (const img of await page.locator('img').all()) {
      await img.scrollIntoViewIfNeeded()
      await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).complete)).toBe(true)
    }
    const broken = await page
      .locator('img')
      .evaluateAll(
        (imgs) =>
          (imgs as HTMLImageElement[]).filter((img) => !img.complete || img.naturalWidth === 0)
            .length,
      )
    expect(broken).toBe(0)
  })
})

test.describe('mobile menu', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('closes when the window grows to the desktop layout (1024px)', async ({ page }) => {
    await page.setViewportSize({ width: 900, height: 800 })
    await page.goto(localePath('pt'))
    const button = page.getByRole('button', { name: 'Abrir menu' })
    await button.click()
    await expect(page.locator('#mobile-menu')).toBeVisible()
    await page.setViewportSize({ width: 1100, height: 800 })
    // Wait for the media-query listener to close the menu before going back (under load the
    // change event can arrive after a second resize, which made this test flaky).
    // The button is renamed "Fechar menu" while open and hidden at this width: find it by the
    // element it controls instead of by its name.
    await expect(page.locator('button[aria-controls="mobile-menu"]')).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    await page.setViewportSize({ width: 900, height: 800 })
    await expect(page.locator('#mobile-menu')).toBeHidden()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  test('opens, focuses the first link, closes with Escape and returns focus', async ({ page }) => {
    await page.goto(localePath('pt'))
    const button = page.getByRole('button', { name: 'Abrir menu' })
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(page.locator('#mobile-menu')).toBeHidden()

    await button.click()
    const close = page.getByRole('button', { name: 'Fechar menu' })
    await expect(close).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('#mobile-menu')).toBeVisible()
    await expect(page.locator('#mobile-menu a').first()).toBeFocused()

    await page.keyboard.press('Escape')
    await expect(page.locator('#mobile-menu')).toBeHidden()
    await expect(page.getByRole('button', { name: 'Abrir menu' })).toBeFocused()
  })

  test('closes after choosing a link', async ({ page }) => {
    await page.goto(localePath('pt'))
    await page.getByRole('button', { name: 'Abrir menu' }).click()
    await page.locator('#mobile-menu').getByRole('link', { name: 'Clientes' }).click()
    await expect(page.locator('#mobile-menu')).toBeHidden()
    await expect(page).toHaveURL(/#clients$/)
  })

  test('without JavaScript shows the section links instead of the menu button', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    })
    const page = await context.newPage()
    await page.goto(localePath('pt'))
    await expect(page.getByRole('button', { name: 'Abrir menu' })).toBeHidden()
    const header = page.locator('body > header')
    for (const name of ['Serviços', 'Sobre', 'Clientes']) {
      await expect(header.getByRole('link', { name, exact: true })).toBeVisible()
    }
    await context.close()
  })
})
