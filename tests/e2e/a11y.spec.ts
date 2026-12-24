import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { localePath } from './helpers'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const pages = [
  { name: 'pt', path: localePath('pt') },
  { name: 'en', path: localePath('en') },
]

for (const { name, path } of pages) {
  for (const theme of ['dark', 'light'] as const) {
    test(`${name} has no WCAG A/AA violations in the ${theme} theme`, async ({ page }) => {
      // Reduced motion shows the final state of the one-shot hero animation (its base style), so
      // axe measures final colors instead of a card halfway through its fade-in.
      // The dark run uses a light device: it must still get (and pass on) the dark default.
      if (theme === 'light')
        await page.addInitScript(() => localStorage.setItem('wr-theme', 'light'))
      await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' })
      await page.goto(path)
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
      ).toEqual([])
    })
  }
}

test('the root language page has no WCAG A/AA violations', async ({ page }) => {
  // Serve the root page without its redirect so axe can inspect it.
  await page.route('**/', async (route) => {
    const response = await route.fetch()
    const body = (await response.text()).replace(/location\.replace\([^)]*\)/, 'void 0')
    await route.fulfill({ response, body })
  })
  await page.goto('/')
  await expect(page.locator('h1')).toHaveText('WR Tecnologia')
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
  expect(results.violations.map((v) => v.id)).toEqual([])
})
