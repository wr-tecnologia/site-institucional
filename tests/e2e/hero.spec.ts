import { expect, test } from '@playwright/test'

import { localePath } from './helpers'

test.describe('hero visual', () => {
  test('is decorative: hidden from assistive tech, with nothing focusable', async ({ page }) => {
    await page.goto(localePath('pt'))
    const visual = page.getByTestId('hero-visual')
    await expect(visual).toHaveAttribute('aria-hidden', 'true')
    await expect(
      visual.locator('a, button, input, select, textarea, [tabindex], [contenteditable]'),
    ).toHaveCount(0)
    const underline = page.locator('#hero-title .hero-underline')
    await expect(underline).toHaveAttribute('aria-hidden', 'true')
    await expect(underline).toHaveText('')
  })

  for (const [name, width, height] of [
    ['mobile', 390, 260],
    ['desktop', 1280, 460],
  ] as const) {
    test(`has a fixed height on ${name} (no layout shift)`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 800 } })
      const page = await context.newPage()
      await page.goto(localePath('pt'))
      const box = await page.getByTestId('hero-visual').boundingBox()
      expect(box?.height).toBe(height)
      await context.close()
    })
  }

  test('animates once, without looping', async ({ page }) => {
    await page.goto(localePath('pt'))
    const animations = await page.evaluate(() =>
      ['.hero-card', '.hero-mark path', '.hero-underline'].map((selector) => {
        const style = getComputedStyle(document.querySelector(selector)!)
        return [style.animationName, style.animationIterationCount]
      }),
    )
    expect(animations).toEqual([
      ['hero-rise', '1'],
      ['hero-draw', '1'],
      ['hero-underline', '1'],
    ])
  })

  test('shows the final composition with no animation when motion is reduced', async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(localePath('pt'))
    const names = await page.evaluate(() =>
      ['.hero-card', '.hero-mark path', '.hero-underline'].map(
        (selector) => getComputedStyle(document.querySelector(selector)!).animationName,
      ),
    )
    expect(names).toEqual(['none', 'none', 'none'])
    await expect(page.locator('.hero-card').first()).toHaveCSS('opacity', '1')
    await context.close()
  })
})
