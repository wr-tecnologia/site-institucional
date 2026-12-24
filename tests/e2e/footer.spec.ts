import { expect, test, type Page } from '@playwright/test'

import { site } from '../../src/content/site'
import { en } from '../../src/i18n/dictionaries/en'
import { pt } from '../../src/i18n/dictionaries/pt'

import { expectNoHorizontalScroll, localePath } from './helpers'

const dictionaries = { pt, en } as const
const footer = (page: Page) => page.locator('body > footer')

for (const locale of ['pt', 'en'] as const) {
  const t = dictionaries[locale]

  test.describe(`footer (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(localePath(locale))
    })

    test('shows the brand, the headings and the bottom row', async ({ page }) => {
      const f = footer(page)
      await expect(f.getByText('WR Tecnologia', { exact: true }).first()).toBeVisible()
      await expect(f.getByText(t.footer.description)).toBeVisible()
      for (const heading of Object.values(t.footer.headings)) {
        await expect(f.getByRole('heading', { level: 2, name: heading })).toBeVisible()
      }
      await expect(f.getByText(t.footer.privacy, { exact: false })).toBeVisible()
      await expect(f.getByText(site.domainLabel, { exact: false })).toBeVisible()
      await expect(f.getByTestId('year')).toHaveText(String(new Date().getFullYear()))
      // Feature 018: legal name and CNPJ, once on the page.
      await expect(f.getByText(site.company.legalName, { exact: false })).toBeVisible()
      await expect(page.getByText(site.company.cnpj, { exact: false })).toHaveCount(1)
      await expect(f.getByTestId('cnpj').locator('abbr')).toHaveAttribute(
        'title',
        t.footer.cnpjTitle,
      )
      await expect(f.getByText(t.footer.location, { exact: true })).toHaveCount(1)
    })

    test('the navigation links jump to sections that exist', async ({ page }) => {
      const nav = footer(page).getByRole('navigation', { name: t.footer.navLabel })
      await expect(nav).toBeVisible()
      const links = nav.getByRole('list', { name: t.footer.headings.site }).getByRole('link')
      await expect(links).toHaveText([
        t.nav.services,
        t.nav.solutions,
        t.nav.about,
        t.nav.clients,
        t.footer.contactLink,
      ])
      for (const href of await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))) {
        expect(href).toMatch(/^#/)
        await expect(page.locator(href!)).toHaveCount(1)
      }
    })

    test('external links open in a new tab and say so', async ({ page }) => {
      const juntos = footer(page).getByRole('link', { name: `Juntos ${t.a11y.newTab}` })
      await expect(juntos).toHaveAttribute('href', site.juntosUrl)
      const whatsapp = footer(page).getByRole('link', { name: /WhatsApp/ })
      await expect(whatsapp).toHaveAttribute('href', /^https:\/\/wa\.me\//)
      for (const link of [juntos, whatsapp]) {
        await expect(link).toHaveAttribute('target', '_blank')
        await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
        await expect(link.getByText(t.a11y.newTab)).toHaveCount(1)
      }
      await expect(whatsapp).toContainText(site.contact.phoneDisplay)
      await expect(footer(page).getByRole('link', { name: site.contact.email })).toHaveAttribute(
        'href',
        `mailto:${site.contact.email}`,
      )
    })

    test('every footer link is at least 24px tall', async ({ page }) => {
      const heights = await footer(page)
        .getByRole('link')
        .evaluateAll((as) => as.map((a) => a.getBoundingClientRect().height))
      expect(heights.length).toBe(8)
      for (const height of heights) expect(height).toBeGreaterThanOrEqual(24)
    })
  })
}

test.describe('footer layout', () => {
  test.beforeEach(({}, info) =>
    test.skip(info.project.name !== 'desktop', 'sets its own viewports'),
  )

  async function tops(page: Page) {
    const f = footer(page)
    const top = async (name: string) =>
      (await f.getByRole('heading', { level: 2, name }).boundingBox())!.y
    return {
      brand: (await f.getByText(pt.footer.description).boundingBox())!.y,
      brandRight: await f
        .getByText(pt.footer.description)
        .evaluate((el) => el.getBoundingClientRect().right),
      siteLeft: (await f
        .getByRole('heading', { level: 2, name: pt.footer.headings.site })
        .boundingBox())!.x,
      site: await top(pt.footer.headings.site),
      solutions: await top(pt.footer.headings.solutions),
      contact: await top(pt.footer.headings.contact),
    }
  }

  test('four columns in one row at 1280px', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.goto(localePath('pt'))
    const t = await tops(page)
    expect(t.solutions).toBeCloseTo(t.site, 0)
    expect(t.contact).toBeCloseTo(t.site, 0)
    expect(t.brand).toBeLessThan(t.site + 60)
    // Same row: the brand block ends before the Navigation column starts.
    expect(t.brandRight).toBeLessThanOrEqual(t.siteLeft)
  })

  test('brand above three side-by-side columns at 800px', async ({ page }) => {
    await page.setViewportSize({ width: 800, height: 900 })
    await page.goto(localePath('pt'))
    const t = await tops(page)
    expect(t.site).toBeGreaterThan(t.brand + 40)
    expect(t.solutions).toBeCloseTo(t.site, 0)
    expect(t.contact).toBeCloseTo(t.site, 0)
  })

  test('navigation and solutions share a row, contact below, at 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await page.goto(localePath('pt'))
    const t = await tops(page)
    expect(t.solutions).toBeCloseTo(t.site, 0)
    expect(t.contact).toBeGreaterThan(t.site + 100)
  })

  for (const locale of ['pt', 'en'] as const) {
    test(`no horizontal scroll at 320px with the footer in view (${locale})`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 })
      await page.goto(localePath(locale))
      await footer(page).scrollIntoViewIfNeeded()
      await expectNoHorizontalScroll(page)
      // Feature 018: "CNPJ" and its number stay on one line.
      const cnpj = footer(page).getByTestId('cnpj')
      const { height, lineHeight } = await cnpj.evaluate((el) => ({
        height: el.getBoundingClientRect().height,
        lineHeight: parseFloat(getComputedStyle(el.parentElement!).lineHeight),
      }))
      expect(height).toBeLessThanOrEqual(lineHeight * 1.2)
    })
  }
})
