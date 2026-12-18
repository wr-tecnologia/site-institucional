import { expect, test } from '@playwright/test'

const paths = ['/', '/pt/', '/en/']

for (const path of paths) {
  test(`${path} only talks to the site itself and sets no cookies`, async ({ page, context }) => {
    const origins = new Set<string>()
    page.on('request', (request) => {
      const url = new URL(request.url())
      if (url.protocol.startsWith('http')) origins.add(url.origin)
    })
    await page.goto(path, { waitUntil: 'networkidle' })
    await page.waitForURL(/\/(pt|en)\/$/)
    await page.waitForLoadState('networkidle')

    expect([...origins]).toEqual(['http://localhost:3001'])
    expect(await context.cookies()).toEqual([])
    expect(await page.evaluate(() => document.cookie)).toBe('')
  })
}

test('every link that opens a new tab is isolated from the page', async ({ page }) => {
  for (const path of ['/pt/', '/en/']) {
    await page.goto(path)
    const rels = await page
      .locator('a[target="_blank"]')
      .evaluateAll((links) => links.map((l) => l.getAttribute('rel')))
    expect(rels.length).toBeGreaterThan(0)
    for (const rel of rels) expect(rel).toBe('noopener noreferrer')
  }
})
