import { expect, test } from '@playwright/test'

import { localePath } from './helpers'

const visualBoxes = () => {
  const root = document.querySelector('[data-testid="hero-visual"]')!.getBoundingClientRect()
  const items = Array.from(
    document.querySelectorAll(
      '[data-testid="hero-visual"] .hero-card, [data-testid="hero-visual"] .hero-mark',
    ),
  )
    .filter((element) => getComputedStyle(element).display !== 'none')
    .map((element) => ({ text: element.textContent ?? '', box: element.getBoundingClientRect() }))
  return {
    root: { bottom: root.bottom },
    items: items.map(({ text, box }) => ({
      text,
      left: box.left,
      right: box.right,
      top: box.top,
      bottom: box.bottom,
    })),
  }
}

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
    ['small phone', 320, 260],
    ['mobile', 390, 260],
    ['grid switch', 1024, 460],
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
    const styles = await page.evaluate(() =>
      Array.from(document.querySelectorAll('.hero-card, .hero-mark path, .hero-underline')).map(
        (element) => {
          const style = getComputedStyle(element)
          return `${style.animationName} ${style.opacity}`
        },
      ),
    )
    expect(styles.length).toBe(7)
    expect(new Set(styles)).toEqual(new Set(['none 1']))
    await context.close()
  })

  for (const locale of ['pt', 'en'] as const) {
    test(`stays product-agnostic (${locale})`, async ({ page }) => {
      await page.goto(localePath(locale))
      const text = await page.getByTestId('hero-visual').textContent()
      expect(text).not.toMatch(/R\$|saldo|balance|\bIA\b|\bAI\b|categor/i)
    })

    for (const width of [320, 390]) {
      test(`nothing overlaps or is cut at ${width}px (${locale})`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 })
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.goto(localePath(locale))
        const { root, items } = await page.evaluate(visualBoxes)
        for (let i = 0; i < items.length; i++) {
          expect(items[i]!.bottom).toBeLessThanOrEqual(root.bottom - 4)
          for (let j = i + 1; j < items.length; j++) {
            const a = items[i]!
            const b = items[j]!
            const overlap =
              a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
            expect(overlap, `${a.text} / ${b.text}`).toBe(false)
          }
        }
      })
    }
  }

  for (const width of [1024, 1280]) {
    test(`the EN chip clears the dashboard card at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(localePath('en'))
      const { items } = await page.evaluate(visualBoxes)
      const chip = items.find((item) => item.text.includes('live in production'))!
      const dashboard = items.find((item) => item.text.includes('Dashboard'))!
      const overlap =
        chip.left < dashboard.right &&
        dashboard.left < chip.right &&
        chip.top < dashboard.bottom &&
        dashboard.top < chip.bottom
      expect(overlap).toBe(false)
    })
  }

  for (const width of [390, 1280]) {
    test(`the underline leaves room for the next line's accents at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto(localePath('pt'))
      const gapInEm = await page.locator('#hero-title .hero-underline').evaluate((line) => {
        const span = line.parentElement!
        const fontSize = parseFloat(getComputedStyle(span).fontSize)
        return (
          (span.getBoundingClientRect().bottom - line.getBoundingClientRect().bottom) / fontSize
        )
      })
      expect(gapInEm).toBeGreaterThanOrEqual(0.15)
    })
  }
})
