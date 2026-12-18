import { expect, test, type Page } from '@playwright/test'

import { en } from '../../src/i18n/dictionaries/en'
import { pt } from '../../src/i18n/dictionaries/pt'
import { localePath } from './helpers'

type Violation = { directive: string; blockedURI: string; page: string }

/**
 * Collects CSP violations from every document the page loads. The report goes through an exposed
 * binding, so violations on the root page (which redirects at once) are not lost with it.
 */
async function watchCsp(page: Page) {
  const violations: Violation[] = []
  await page.exposeBinding('__reportCsp', (_source, violation: Violation) => {
    violations.push(violation)
  })
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (event) => {
      const report = (window as unknown as { __reportCsp: (v: unknown) => void }).__reportCsp
      report({
        directive: event.effectiveDirective,
        blockedURI: event.blockedURI,
        page: location.pathname,
      })
    })
  })
  page.on('console', (message) => {
    if (/Content Security Policy/i.test(message.text())) {
      violations.push({ directive: 'console', blockedURI: message.text(), page: page.url() })
    }
  })
  return violations
}

test.describe('content security policy', () => {
  test('the root page redirects without violations', async ({ page }) => {
    const violations = await watchCsp(page)
    await page.goto('/')
    await page.waitForURL(/\/(pt|en)\/$/)
    await page.waitForLoadState('networkidle')
    expect(violations).toEqual([])
  })

  for (const path of [localePath('pt'), localePath('en'), '/nope/']) {
    test(`${path} loads without violations`, async ({ page }) => {
      const violations = await watchCsp(page)
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      expect(violations).toEqual([])
    })
  }

  test('interactive features still work under the policy', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      colorScheme: 'light',
    })
    const page = await context.newPage()
    const violations = await watchCsp(page)
    await page.goto(localePath('pt'))

    await page.getByRole('button', { name: pt.nav.themeToDark }).first().click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    await page.getByRole('button', { name: pt.nav.menuOpen }).click()
    await expect(page.locator('#mobile-menu')).toBeVisible()

    await page.locator('#mobile-menu').getByRole('link', { name: 'EN – English' }).click()
    await page.waitForURL(/\/en\/$/)
    await expect(page.getByRole('button', { name: en.nav.themeToLight }).first()).toBeVisible()

    expect(violations).toEqual([])
    await context.close()
  })
})

test.describe('security headers', () => {
  test('pages and static files carry the security headers', async ({ page, request }) => {
    await page.goto(localePath('pt'))
    const asset = await page.locator('script[src^="/_next/static/"]').first().getAttribute('src')

    for (const url of [localePath('pt'), asset!]) {
      const headers = (await request.get(url)).headers()
      expect(headers['content-security-policy'], url).toContain("default-src 'self'")
      expect(headers['content-security-policy'], url).toContain("frame-ancestors 'none'")
      expect(headers['x-content-type-options'], url).toBe('nosniff')
      expect(headers['x-frame-options'], url).toBe('DENY')
      expect(headers['referrer-policy'], url).toBe('strict-origin-when-cross-origin')
      expect(headers['permissions-policy'], url).toContain('camera=()')
    }
  })
})
