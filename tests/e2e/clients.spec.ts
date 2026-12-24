import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { site } from '../../src/content/site'
import { en } from '../../src/i18n/dictionaries/en'
import { pt } from '../../src/i18n/dictionaries/pt'

import { expectNoHorizontalScroll, localePath } from './helpers'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const ORDER = [
  'Grupo Kontik',
  'Zupper',
  'Gráfica Elyon',
  'mr.print',
  'Ampliz',
  'Ticto',
  'Grupo Invisto',
  'FineWolf',
]
const dictionaries = { pt, en } as const

const strip = (page: Page) => page.getByTestId('logo-strip')
const track = (page: Page) => strip(page).locator('.client-marquee__track')
const style = (page: Page, prop: 'animationName' | 'animationPlayState') =>
  track(page).evaluate((el, p) => getComputedStyle(el)[p], prop)

/** Every logo and text fallback is painted with the muted colour, and only with it. */
async function paintedColours(page: Page) {
  return strip(page).evaluate((root) => {
    const probe = document.createElement('span')
    probe.style.color = 'var(--color-muted)'
    root.append(probe)
    const muted = getComputedStyle(probe).color
    probe.remove()
    const logoEls = [...root.querySelectorAll('.client-logo')]
    const logos = logoEls.map((el) => getComputedStyle(el).backgroundColor)
    // Without the mask a logo would be a plain muted rectangle: require it on every logo.
    const unmasked = logoEls.filter((el) => {
      const style = getComputedStyle(el)
      return (style.maskImage || style.webkitMaskImage || 'none') === 'none'
    }).length
    const texts = [...root.querySelectorAll('.client-logo-text')].map(
      (el) => getComputedStyle(el).color,
    )
    return {
      muted,
      colours: [...new Set([...logos, ...texts])],
      count: logos.length + texts.length,
      unmasked,
    }
  })
}

for (const locale of ['pt', 'en'] as const) {
  const t = dictionaries[locale].clients

  test.describe(`client logo strip (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'no-preference' })
      await page.goto(`${localePath(locale)}#clients`)
    })

    test('lists every client once, in order, with its name', async ({ page }) => {
      const list = page.getByRole('list', { name: t.marquee.label })
      await expect(list.getByRole('listitem')).toHaveCount(ORDER.length)
      const names = await list
        .getByRole('listitem')
        .evaluateAll((items) =>
          items.map(
            (li) =>
              li.querySelector('[role="img"]')?.getAttribute('aria-label') ??
              li.querySelector('.client-logo-text')?.textContent,
          ),
        )
      expect(names).toEqual(ORDER)
      const copy = strip(page).locator('ul[aria-hidden="true"]')
      await expect(copy).toHaveCount(1)
      await expect(copy).toHaveAttribute('inert', '')
    })

    test('shows the country chips and the US tag on FineWolf', async ({ page }) => {
      // Feature 016: a label plus a list of two country chips; the flags are decorative.
      const countries = page.getByRole('list', { name: t.countriesLabel })
      await expect(countries.getByRole('listitem')).toHaveText([t.countryBr, t.countryUs.full])
      await expect(countries.locator('img[alt=""]')).toHaveCount(2)
      await expect(countries.getByRole('img')).toHaveCount(0)
      for (const scope of [
        page.getByRole('list', { name: t.marquee.label }).getByRole('listitem').last(),
      ]) {
        await expect(scope.getByText(t.countryUs.short, { exact: true })).toBeVisible()
        await expect(scope.getByText(t.countryUs.short, { exact: true })).toHaveAttribute(
          'aria-hidden',
          'true',
        )
        await expect(scope.getByText(`(${t.countryUs.full})`)).toHaveCount(1)
      }
    })

    test('moves, and the first control in the strip pauses and resumes it', async ({ page }) => {
      await page.mouse.move(0, 0)
      expect(await style(page, 'animationName')).toBe('client-marquee')
      expect(await style(page, 'animationPlayState')).toBe('running')

      const button = strip(page).getByRole('button', { name: t.marquee.pause })
      expect(await strip(page).evaluate((el) => el.firstElementChild?.tagName)).toBe('BUTTON')
      await expect(button).toHaveAttribute('aria-pressed', 'false')

      // The button is visually hidden until it has focus (feature 007). No blur and the pointer
      // stays on it: resuming must work right away.
      await button.focus()
      await button.click()
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      expect(await style(page, 'animationPlayState')).toBe('paused')
      await button.click()
      await expect(button).toHaveAttribute('aria-pressed', 'false')
      expect(await style(page, 'animationPlayState')).toBe('running')

      await button.press('Enter')
      await expect(button).toHaveAttribute('aria-pressed', 'true')
      expect(await style(page, 'animationPlayState')).toBe('paused')
    })

    test('pauses while the pointer is over the logos', async ({ page }) => {
      test.skip(!(await page.evaluate(() => matchMedia('(hover: hover)').matches)), 'touch device')
      await page.mouse.move(0, 0)
      await strip(page).locator('.client-marquee__viewport').hover()
      expect(await style(page, 'animationPlayState')).toBe('paused')
    })
  })
}

test.describe('client logo strip colour', () => {
  test('uses one muted colour for every logo', async ({ page }) => {
    await page.goto(localePath('pt'))
    const { muted, colours, count, unmasked } = await paintedColours(page)
    expect(count).toBe(ORDER.length * 2)
    expect(unmasked).toBe(0)
    expect(colours).toEqual([muted])
  })

  test('every logo file is served', async ({ page, request }) => {
    await page.goto(localePath('pt'))
    const urls = await strip(page)
      .locator('ul:not([aria-hidden]) .client-logo')
      .evaluateAll((els) =>
        els.map((el) => /url\("?([^")]+)"?\)/.exec(getComputedStyle(el).maskImage)?.[1] ?? ''),
      )
    expect(urls).toHaveLength(8)
    for (const url of urls) {
      const response = await request.get(url)
      expect(response.status(), url).toBe(200)
      expect(response.headers()['content-type'], url).toMatch(/^image\/(svg\+xml|webp)/)
    }
  })
})

test.describe('client logo strip without motion', () => {
  test('stays still with reduced motion and hides the pause button', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(localePath('pt'))
    expect(await style(page, 'animationName')).toBe('none')
    await expect(strip(page).locator('ul[aria-hidden="true"]')).toBeHidden()
    await expect(strip(page).getByRole('button')).toBeHidden()
  })

  for (const reducedMotion of ['reduce', 'no-preference'] as const) {
    test(`causes no horizontal scroll at 320px (${reducedMotion})`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 })
      await page.emulateMedia({ reducedMotion })
      await page.goto(`${localePath('pt')}#clients`)
      await expectNoHorizontalScroll(page)
    })
  }

  test('has no WCAG A/AA violations while moving', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(`${localePath('pt')}#clients`)
    const results = await new AxeBuilder({ page }).include('#clients').withTags(WCAG_TAGS).analyze()
    expect(results.violations.map((v) => v.id)).toEqual([])
  })
})

test.describe('client logo strip without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  // page.evaluate (and axe) cannot run without JavaScript; locator assertions still can.
  test('stays still, hides the button and keeps one colour on a light device', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' })
    await page.goto(localePath('pt'))
    await expect(track(page)).toHaveCSS('animation-name', 'none')
    await expect(strip(page).getByRole('button')).toBeHidden()
    await expect(strip(page).locator('ul[aria-hidden="true"]')).toBeHidden()
    const darkMuted = 'rgb(155, 181, 176)'
    for (const logo of await strip(page).locator('.client-logo').all()) {
      await expect(logo).toHaveCSS('background-color', darkMuted)
      await expect(logo).not.toHaveCSS('mask-image', 'none')
    }
    for (const text of await strip(page).locator('.client-logo-text').all()) {
      await expect(text).toHaveCSS('color', darkMuted)
    }
    // axe needs JavaScript; this static layout is the reduced-motion one that a11y.spec audits.
  })
})

test.describe('bigger strip and hidden pause control (feature 007)', () => {
  test.beforeEach(({}, info) =>
    test.skip(info.project.name !== 'desktop', 'sets its own viewports'),
  )

  for (const { width, scale } of [
    { width: 390, scale: 0.75 },
    { width: 1280, scale: 1 },
  ]) {
    test(`logos use their display height at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(localePath('pt'))
      const list = page.getByRole('list', { name: pt.clients.marquee.label })
      for (const logo of site.clientLogos.filter((l) => l.logo)) {
        const box = await list.getByRole('img', { name: logo.name }).boundingBox()
        expect(box?.height, logo.name).toBeCloseTo(logo.displayHeight * scale, 0)
        const ratio = logo.width / logo.height
        expect((box?.width ?? 0) / (box?.height ?? 1), logo.name).toBeCloseTo(ratio, 1)
      }
    })
  }

  test('each copy is wider than the strip, so the loop has no gap', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(localePath('pt'))
    const widths = await strip(page).evaluate((el) => ({
      viewport: el.querySelector('.client-marquee__viewport')!.getBoundingClientRect().width,
      copies: [...el.querySelectorAll('.client-marquee__list')].map(
        (ul) => ul.getBoundingClientRect().width,
      ),
      track: el.querySelector('.client-marquee__track')!.getBoundingClientRect().width,
    }))
    expect(widths.copies).toHaveLength(2)
    expect(widths.copies[0]).toBeCloseTo(widths.copies[1]!, 1)
    expect(widths.track).toBeCloseTo(widths.copies[0]! * 2, 1)
    expect(widths.copies[0]).toBeGreaterThan(widths.viewport)
  })

  test('the pause button appears only for keyboard focus and while paused', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(localePath('pt'))
    const button = strip(page).getByRole('button', { name: pt.clients.marquee.pause })
    expect((await button.boundingBox())?.width).toBeLessThanOrEqual(2)

    // Real Tab from the clients title: the pause button is the next stop.
    await page.locator('#clients-title').evaluate((el) => {
      ;(el as HTMLElement).tabIndex = -1
      ;(el as HTMLElement).focus()
    })
    await page.keyboard.press('Tab')
    await expect(button).toBeFocused()
    // Motion is allowed, so focus scrolls smoothly: wait until the button settles on screen.
    await expect.poll(async () => (await button.boundingBox())?.y ?? -1).toBeGreaterThan(0)
    await expect
      .poll(async () => {
        const y1 = (await button.boundingBox())?.y
        await page.waitForTimeout(100)
        return y1 === (await button.boundingBox())?.y
      })
      .toBe(true)
    const box = await button.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
    const header = await page.locator('body > header').boundingBox()
    expect(box!.y).toBeGreaterThanOrEqual(header!.y + header!.height)
    const onTop = await button.evaluate((el) => {
      const r = el.getBoundingClientRect()
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)
      return hit !== null && el.contains(hit)
    })
    expect(onTop).toBe(true)
    const results = await new AxeBuilder({ page }).include('#clients').withTags(WCAG_TAGS).analyze()
    expect(results.violations.map((v) => v.id)).toEqual([])

    await page.keyboard.press('Enter')
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('Tab')
    await expect(button).not.toBeFocused()
    expect((await button.boundingBox())?.width).toBeGreaterThanOrEqual(44)

    await page.keyboard.press('Shift+Tab')
    await expect(button).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(button).toHaveAttribute('aria-pressed', 'false')
    await page.keyboard.press('Tab')
    expect((await button.boundingBox())?.width).toBeLessThanOrEqual(2)
  })
})

test.describe('clients title keeps "WR" on its line (feature 007)', () => {
  test.beforeEach(({}, info) =>
    test.skip(info.project.name !== 'desktop', 'sets its own viewports'),
  )

  for (const locale of ['pt', 'en'] as const) {
    for (const width of [768, 1024, 1280]) {
      test(`fits on one line at ${width}px (${locale})`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await page.goto(localePath(locale))
        const { height, lineHeight } = await page.locator('#clients-title').evaluate((el) => ({
          height: el.getBoundingClientRect().height,
          lineHeight: parseFloat(getComputedStyle(el).lineHeight),
        }))
        expect(height).toBeLessThanOrEqual(lineHeight * 1.3)
      })
    }

    test(`the title binds "WR" to the word before it (${locale})`, () => {
      // The component swaps this trailing "WR" for the monogram, so the copy must keep it.
      expect(dictionaries[locale].clients.title).toMatch(/\S\u00a0WR$/)
    })

    test(`the title shows the WR monogram and keeps its spoken name (${locale})`, async ({
      page,
    }) => {
      await page.goto(localePath(locale))
      const title = page.locator('#clients-title')
      await expect(
        page.getByRole('heading', {
          name: dictionaries[locale].clients.title.replace('\u00a0', ' '),
          exact: true,
        }),
      ).toHaveCount(1)
      await expect(title.locator('svg[aria-hidden="true"]')).toHaveCount(1)
      await expect(title.locator('.sr-only')).toHaveText('WR')
    })

    for (const width of [320, 390, 414, 480]) {
      test(`"WR" never sits alone on a line at ${width}px (${locale})`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await page.goto(localePath(locale))
        // Feature 016: the written "WR" became the monogram; it must share the previous word's line.
        const tops = await page.locator('#clients-title').evaluate((el) => {
          const group = el.querySelector('span.whitespace-nowrap')!
          const word = group.firstChild as Text
          const range = document.createRange()
          range.selectNodeContents(word)
          const svg = group.querySelector('svg')!.getBoundingClientRect()
          return {
            previousWord: range.getBoundingClientRect().top,
            wrBottom: svg.bottom,
            wordBottom: range.getBoundingClientRect().bottom,
            wr: svg.top,
          }
        })
        expect(Math.abs(tops.wrBottom - tops.wordBottom)).toBeLessThan(20)
        expect(tops.wr).toBeGreaterThanOrEqual(tops.previousWord - 2)
      })
    }
  }
})
