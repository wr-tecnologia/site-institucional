import { expect, test } from '@playwright/test'

import { localePath } from './helpers'

const WHATSAPP = 'https://wa.me/5583991784922'
const PT_GREETING = 'Olá! Vim pelo site da WR Tecnologia e quero conversar sobre um projeto.'

test.describe('contact actions (pt)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(localePath('pt'))
  })

  test('every WhatsApp link opens the right number with the greeting in a new tab', async ({
    page,
  }) => {
    const links = page.locator(`a[href^="${WHATSAPP}"]`)
    // header (desktop + mobile menu), hero, final call to action
    expect(await links.count()).toBeGreaterThanOrEqual(3)
    for (const link of await links.all()) {
      const href = await link.getAttribute('href')
      const url = new URL(href!)
      expect(url.origin + url.pathname).toBe(WHATSAPP)
      expect(url.searchParams.get('text')).toBe(PT_GREETING)
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
      await expect(link).toContainText('(abre em nova aba)')
    }
  })

  test('e-mail actions open a message to the studio address', async ({ page }) => {
    const links = page.locator('a[href^="mailto:"]')
    expect(await links.count()).toBeGreaterThanOrEqual(2)
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', 'mailto:wrtecnologiadev@gmail.com')
    }
    await expect(page.locator('#contact').getByText('wrtecnologiadev@gmail.com')).toBeVisible()
  })

  test('the hero WhatsApp action is visible and named', async ({ page }) => {
    const hero = page.locator('section[aria-labelledby="hero-title"]')
    await expect(hero.getByRole('link', { name: /WhatsApp/ })).toBeVisible()
    await expect(hero.getByRole('link', { name: 'Enviar e-mail' })).toBeVisible()
  })
})
