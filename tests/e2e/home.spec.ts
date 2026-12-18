import { expect, test } from '@playwright/test'

import { localePath } from './helpers'

test.describe('home page (pt)', () => {
  test.beforeEach(async ({ page }) => {
    const response = await page.goto(localePath('pt'))
    expect(response?.status()).toBe(200)
  })

  test('declares Portuguese', async ({ page }) => {
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  })

  test('shows the sections in order with top-level landmarks', async ({ page }) => {
    const ids = await page
      .locator('main > section')
      .evaluateAll((sections) => sections.map((s) => s.id || s.getAttribute('aria-labelledby')))
    expect(ids).toEqual(['hero-title', 'services', 'solutions', 'about', 'clients', 'contact'])

    await expect(page.locator('body > header')).toHaveCount(1)
    await expect(page.locator('body > main#main')).toHaveCount(1)
    await expect(page.locator('body > footer')).toHaveCount(1)
    await expect(page.locator('main header, main footer')).toHaveCount(0)
  })

  test('hero shows the badge, single headline, subtitle and stats', async ({ page }) => {
    await expect(page.getByText('DISPONÍVEL PARA NOVOS PROJETOS')).toBeVisible()
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toHaveText('Software sob medida para o seu negócio.')
    await expect(page.getByText('do planejamento ao lançamento', { exact: false })).toBeVisible()
    const hero = page.locator('section[aria-labelledby="hero-title"]')
    for (const text of [
      '6+',
      'anos de atuação no mercado',
      'Web e mobile',
      'todas as plataformas, com IA',
      'Grande escala',
      'sistemas que não podem parar',
    ]) {
      await expect(hero.getByText(text, { exact: true })).toBeVisible()
    }
  })

  test('lists the four services', async ({ page }) => {
    const services = page.locator('#services h3')
    await expect(services).toHaveText([
      'Software sob medida',
      'Modernização & manutenção',
      'IA aplicada',
      'Do começo ao fim',
    ])
  })

  test('shows the founder', async ({ page }) => {
    const about = page.locator('#about')
    await expect(about.getByRole('heading', { level: 2 })).toHaveText('Wesley Ribeiro')
    await expect(
      about.getByText('Fundador & CEO · Desenvolvedor de software', { exact: true }),
    ).toBeVisible()
    await expect(about.getByText('João Pessoa (PB)', { exact: false })).toBeVisible()
    await expect(about.getByText('São mais de 6 anos', { exact: false })).toBeVisible()
    await expect(about.getByRole('img', { name: 'Foto de Wesley Ribeiro' })).toBeVisible()
  })

  test('the clients section shows only the logo strip', async ({ page }) => {
    const clients = page.locator('#clients')
    await expect(clients.getByTestId('logo-strip')).toBeVisible()
    await expect(page.locator('[data-testid^="client-"]')).toHaveCount(0)
    // The old group cards showed group names as text; the strip only names logos in aria-label.
    await expect(clients.getByText('Grupo Kontik')).toHaveCount(0)
    await expect(clients.getByText('Grupo BBR')).toHaveCount(0)
  })

  test('never shows the prototype note about logos', async ({ page }) => {
    await expect(page.getByText('logos reais', { exact: false })).toHaveCount(0)
    await expect(page.getByText('Arraste sua foto', { exact: false })).toHaveCount(0)
  })

  test('shows the current year in the footer', async ({ page }) => {
    await expect(page.getByTestId('year')).toHaveText(String(new Date().getFullYear()))
  })
})

// Business readers, not developers: no developer jargon in the visible copy (feature 010).
// tests/unit/plain-language.test.mjs checks the dictionaries, which also cover meta and alt text.
const JARGON =
  /full[\s-]?stack|\bdeploy|\bstack\b|app\.ts|testes passando|tests passing|em produção|in production|anos de experiência|years of experience/iu

for (const locale of ['pt', 'en'] as const) {
  test(`no developer jargon in the visible ${locale} copy`, async ({ page }) => {
    await page.goto(localePath(locale))
    const text = await page.locator('body').evaluate((body) => (body as HTMLElement).innerText)
    expect(text.match(JARGON)).toBeNull()
  })
}
