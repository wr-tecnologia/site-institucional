import { expect, test } from '@playwright/test'
import sharp from 'sharp'

import { en } from '../../src/i18n/dictionaries/en'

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

    for (const width of [320, 390, 480, 600, 768]) {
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
      const chip = items.find((item) => item.text.trim() === en.hero.visual.liveChip)!
      const dashboard = items.find((item) => item.text.includes('Dashboard'))!
      const overlap =
        chip.left < dashboard.right &&
        dashboard.left < chip.right &&
        chip.top < dashboard.bottom &&
        dashboard.top < chip.bottom
      expect(overlap).toBe(false)
    })
  }

  test('the check icon keeps its size on a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 })
    await page.goto(localePath('pt'))
    const width = await page
      .getByTestId('hero-visual')
      .locator('p svg')
      .evaluate((icon) => icon.getBoundingClientRect().width)
    expect(width).toBe(12)
  })

  for (const locale of ['pt', 'en'] as const) {
    for (const width of [320, 390, 1024, 1280]) {
      test(`the underline clears the next line's accents at ${width}px (${locale})`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 })
        await page.goto(localePath(locale))
        // Gap between the underline and the top of the tallest accented glyph on the next line.
        const gap = await page.locator('#hero-title .hero-underline').evaluate((line) => {
          const accent = line.parentElement!
          const title = accent.closest('h1')!
          const after = document.createRange()
          after.setStartAfter(accent)
          after.setEndAfter(title.lastChild!)
          const underline = line.getBoundingClientRect()
          const accentTop = accent.getBoundingClientRect().top
          const nextLine = Array.from(after.getClientRects()).find(
            (rect) => rect.top > accentTop + 1 && rect.width > 0,
          )
          if (!nextLine) return Infinity // the accent is on the last line
          const style = getComputedStyle(title)
          const context = document.createElement('canvas').getContext('2d')!
          context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
          const glyphs = context.measureText('óáéíúãõbdfhklt') // tallest lowercase glyphs: accents and ascenders
          const content = context.measureText('Hg')
          const contentTop =
            nextLine.top +
            (nextLine.height - (content.fontBoundingBoxAscent + content.fontBoundingBoxDescent)) / 2
          const glyphTop =
            contentTop + content.fontBoundingBoxAscent - glyphs.actualBoundingBoxAscent
          return glyphTop - underline.bottom
        })
        expect(gap).toBeGreaterThanOrEqual(2)
      })
    }
  }
})

test.describe('hero glow (feature 011)', () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'sets its own viewport'))

  for (const scheme of ['light', 'dark'] as const) {
    test(`is not cut at the content column on a 2560px screen (${scheme})`, async ({ page }) => {
      await page.setViewportSize({ width: 2560, height: 1200 })
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' })
      await page.goto(localePath('pt'))
      const hero = page.locator('section[aria-labelledby="hero-title"]')
      const { left, width, top, viewport } = await hero.evaluate((el) => {
        const box = el.getBoundingClientRect()
        return {
          left: box.left,
          width: box.width,
          top: box.top,
          viewport: document.documentElement.clientWidth,
        }
      })
      // The section itself spans the screen (the glow is its background)…
      expect(left).toBe(0)
      expect(width).toBe(viewport)
      // …and the colour runs smoothly across the old 1200px column edge: no straight line.
      const edge = Math.round(viewport / 2 + 600)
      const png = await page.screenshot({
        clip: { x: edge - 6, y: top + 30, width: 12, height: 1 },
      })
      const { data, info } = await sharp(png).raw().toBuffer({ resolveWithObject: true })
      const pixel = (x: number): number[] => [
        ...data.subarray(x * info.channels, x * info.channels + 3),
      ]
      const before = pixel(Math.floor(info.width * 0.2))
      const after = pixel(Math.floor(info.width * 0.8))
      for (let c = 0; c < 3; c++) expect(Math.abs(before[c]! - after[c]!)).toBeLessThanOrEqual(3)
      // The glow is really there: the pixel over the column edge is tinted, unlike the far left.
      const far = await page.screenshot({ clip: { x: 10, y: top + 30, width: 1, height: 1 } })
      const farPixel = [...(await sharp(far).raw().toBuffer()).subarray(0, 3)]
      expect(before.some((v, c) => Math.abs(v - farPixel[c]!) > 3)).toBe(true)
    })
  }
})
