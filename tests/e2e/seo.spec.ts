import { expect, test } from '@playwright/test'

import { en } from '../../src/i18n/dictionaries/en'
import { pt } from '../../src/i18n/dictionaries/pt'
import { localePath } from './helpers'

const SITE = 'https://wrtecnologia.app'

function pngSize(buffer: Buffer) {
  return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) }
}

for (const [locale, t, ogLocale] of [
  ['pt', pt, 'pt_BR'],
  ['en', en, 'en_US'],
] as const) {
  test.describe(`metadata (${locale})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(localePath(locale))
    })

    test('title and description fit search results', async ({ page }) => {
      await expect(page).toHaveTitle(t.meta.title)
      expect(t.meta.title.length).toBeLessThanOrEqual(60)
      const description = await page.locator('meta[name="description"]').getAttribute('content')
      expect(description).toBe(t.meta.description)
      expect(description!.length).toBeLessThanOrEqual(160)
    })

    test('canonical and hreflang alternates', async ({ page }) => {
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${SITE}/${locale}/`,
      )
      const alternates = await page
        .locator('link[rel="alternate"][hreflang]')
        .evaluateAll((links) =>
          Object.fromEntries(
            links.map((l) => [l.getAttribute('hreflang'), l.getAttribute('href')]),
          ),
        )
      expect(alternates).toEqual({
        pt: `${SITE}/pt/`,
        en: `${SITE}/en/`,
        'x-default': `${SITE}/pt/`,
      })
    })

    test('open graph and twitter tags point to a 1200×630 image', async ({ page, request }) => {
      const meta = (property: string) =>
        page.locator(`meta[property="${property}"], meta[name="${property}"]`).first()
      await expect(meta('og:title')).toHaveAttribute('content', t.meta.title)
      await expect(meta('og:url')).toHaveAttribute('content', `${SITE}/${locale}/`)
      await expect(meta('og:locale')).toHaveAttribute('content', ogLocale)
      await expect(meta('og:type')).toHaveAttribute('content', 'website')
      await expect(meta('twitter:card')).toHaveAttribute('content', 'summary_large_image')

      const image = await meta('og:image').getAttribute('content')
      expect(image).toBe(`${SITE}/og/${locale}.png`)
      const response = await request.get(new URL(image!).pathname)
      expect(response.status()).toBe(200)
      expect(response.headers()['content-type']).toContain('image/png')
      expect(pngSize(await response.body())).toEqual({ width: 1200, height: 630 })
    })

    test('icons resolve', async ({ page, request }) => {
      for (const rel of ['icon', 'apple-touch-icon']) {
        const href = await page.locator(`link[rel="${rel}"]`).first().getAttribute('href')
        const response = await request.get(href!)
        expect(response.status(), rel).toBe(200)
      }
    })

    test('is indexable', async ({ page }) => {
      await expect(page.locator('meta[name="robots"]')).toHaveCount(0)
    })
  })
}

test('the root language page is not indexed', async ({ request }) => {
  const html = await (await request.get('/')).text()
  expect(html).toContain('<meta name="robots" content="noindex, follow"/>')
})

test('the sitemap lists both pages with alternates', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text()
  for (const locale of ['pt', 'en']) {
    expect(xml).toContain(`<loc>${SITE}/${locale}/</loc>`)
    expect(xml).toContain(`hreflang="${locale}" href="${SITE}/${locale}/"`)
  }
  expect(xml).toContain(`hreflang="x-default" href="${SITE}/pt/"`)
})

test('robots allows everything and points to the sitemap', async ({ request }) => {
  const text = await (await request.get('/robots.txt')).text()
  expect(text).toMatch(/User-Agent: \*/i)
  expect(text).toContain('Allow: /')
  expect(text).toContain(`Sitemap: ${SITE}/sitemap.xml`)
})

test('an unknown URL shows the bilingual 404 page', async ({ page }) => {
  const response = await page.goto('/nao-existe/')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: pt.notFound.title })).toBeVisible()
  await expect(page.getByRole('heading', { name: en.notFound.title })).toBeVisible()
  await expect(page.getByRole('link', { name: pt.notFound.homeLink })).toHaveAttribute(
    'href',
    '/pt/',
  )
  await expect(page.getByRole('link', { name: en.notFound.homeLink })).toHaveAttribute(
    'href',
    '/en/',
  )
  const robots = page.locator('meta[name="robots"]')
  await expect(robots).toHaveCount(1)
  await expect(robots).toHaveAttribute('content', /noindex/)
  await expect(page.locator('section[lang="en"]')).toHaveCount(1)
})
