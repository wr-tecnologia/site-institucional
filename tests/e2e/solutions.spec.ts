import { expect, test } from '@playwright/test'

import { site } from '../../src/content/site'
import { en } from '../../src/i18n/dictionaries/en'
import { pt } from '../../src/i18n/dictionaries/pt'
import { localePath } from './helpers'

for (const [locale, t] of [
  ['pt', pt],
  ['en', en],
] as const) {
  test.describe(`our solutions (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(localePath(locale))
    })

    test('presents Juntos with its highlights and note', async ({ page }) => {
      const section = page.locator('#solutions')
      await expect(section.getByRole('heading', { level: 2 })).toHaveText(t.solutions.title)
      await expect(section.getByRole('heading', { level: 3 })).toHaveText('Juntos')
      await expect(section.getByText(t.solutions.juntos.headline)).toBeVisible()
      await expect(section.getByText(t.solutions.juntos.leadQuestion)).toBeVisible()
      const items = section.getByRole('listitem')
      await expect(items).toHaveCount(4)
      for (const highlight of t.solutions.juntos.highlights) {
        await expect(section.getByText(highlight.detail)).toBeVisible()
      }
      await expect(items.last()).toContainText(t.solutions.juntos.soon)
      await expect(items.first()).not.toContainText(t.solutions.juntos.soon)
      await expect(section.getByText(t.solutions.juntos.note)).toBeVisible()
    })

    test('links to Juntos safely, in a new tab', async ({ page }) => {
      const link = page.locator('#solutions').getByRole('link', {
        name: `${t.solutions.juntos.cta} ${t.a11y.newTab}`,
      })
      await expect(link).toHaveAttribute('href', site.juntosUrl)
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    })

    test('the phone mock is decorative and in the page language', async ({ page }) => {
      const phone = page.getByTestId('juntos-phone')
      await expect(phone).toHaveAttribute('aria-hidden', 'true')
      await expect(phone).toContainText(t.solutions.mock.balanceLabel)
    })

    test('the navigation links to the section', async ({ page }) => {
      const nav = page.getByRole('navigation', { name: t.nav.ariaLabel }).first()
      const desktop = await page.evaluate(() => window.innerWidth >= 1024)
      if (!desktop) await page.getByRole('button', { name: t.nav.menuOpen }).click()
      const scope = desktop ? nav : page.locator('#mobile-menu')
      await expect(scope.getByRole('link', { name: t.nav.solutions })).toHaveAttribute(
        'href',
        '#solutions',
      )
    })
  })
}
