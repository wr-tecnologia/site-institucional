import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { localePath } from './helpers'

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

const pages = [{ name: 'pt', path: localePath('pt') }]
const themes = ['light'] as const

for (const { name, path } of pages) {
  for (const theme of themes) {
    test(`${name} has no WCAG A/AA violations in the ${theme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme })
      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze()
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`,
        ),
      ).toEqual([])
    })
  }
}
