import { expect, test, type Page } from '@playwright/test'

import { localePath } from './helpers'

// Feature 017: blocks below the hero reveal once on scroll (Motion). Checks read computed opacity
// and transform, since toBeVisible counts opacity 0 as visible.

const state = (page: Page, selector: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el) => {
      const style = getComputedStyle(el)
      return { opacity: Number(style.opacity), transform: style.transform }
    })

test.describe('scroll reveals', () => {
  test('a block below the fold is hidden, then shows once scrolled to', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(localePath('pt'))
    const cta = '#contact [data-reveal]'
    expect((await state(page, cta)).opacity).toBeLessThan(1)

    await page.locator(cta).scrollIntoViewIfNeeded()
    await expect
      .poll(async () => state(page, cta), { timeout: 5000 })
      .toEqual({ opacity: 1, transform: 'none' })
  })

  test('with reduced motion everything is in its final state at load', async ({ page }) => {
    await page.goto(localePath('pt'))
    const states = await page
      .locator('[data-reveal]')
      .evaluateAll((els) =>
        els.map((el) => [getComputedStyle(el).opacity, getComputedStyle(el).transform]),
      )
    expect(states.length).toBeGreaterThan(10)
    for (const s of states) expect(s).toEqual(['1', 'none'])
  })

  test('without JavaScript everything is visible', async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      reducedMotion: 'no-preference',
    })
    const page = await context.newPage()
    await page.goto(localePath('en'))
    const reveals = page.locator('[data-reveal]')
    expect(await reveals.count()).toBeGreaterThan(10)
    for (const el of await reveals.all()) {
      await expect(el).toHaveCSS('opacity', '1')
      await expect(el).toHaveCSS('transform', 'none')
    }
    await context.close()
  })

  test('nothing in the first screen waits for a reveal', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(localePath('pt'))
    const inFirstScreen = await page
      .locator('[data-reveal]')
      .evaluateAll(
        (els) => els.filter((el) => el.getBoundingClientRect().top < window.innerHeight).length,
      )
    expect(inFirstScreen).toBe(0)
  })

  test('revealed cards keep their list semantics', async ({ page }) => {
    await page.goto(localePath('pt'))
    await expect(page.locator('#services').getByRole('listitem')).toHaveCount(4)
    await expect(page.locator('#services li[data-reveal]')).toHaveCount(4)
  })
})
