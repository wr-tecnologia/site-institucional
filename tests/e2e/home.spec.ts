import { expect, test } from '@playwright/test'

import { localePath } from './helpers'

test.describe('home page (pt)', () => {
  test('responds with the Portuguese page', async ({ page }) => {
    const response = await page.goto(localePath('pt'))
    expect(response?.status()).toBe(200)
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  })
})
