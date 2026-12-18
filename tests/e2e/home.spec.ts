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
    expect(ids).toEqual(['hero-title', 'services', 'about', 'clients', 'contact'])

    await expect(page.locator('body > header')).toHaveCount(1)
    await expect(page.locator('body > main#main')).toHaveCount(1)
    await expect(page.locator('body > footer')).toHaveCount(1)
    await expect(page.locator('main header, main footer')).toHaveCount(0)
  })

  test('hero shows the badge, single headline, subtitle and stats', async ({ page }) => {
    await expect(page.getByText('DISPONÍVEL PARA NOVOS PROJETOS')).toBeVisible()
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toHaveText('Software sob medida para o seu negócio.')
    await expect(page.getByText('do levantamento ao deploy', { exact: false })).toBeVisible()
    const hero = page.locator('section[aria-labelledby="hero-title"]')
    for (const text of [
      '6+',
      'anos de experiência',
      'Full stack',
      'web · mobile · IA',
      'Grande escala',
      'sistemas de missão crítica',
    ]) {
      await expect(hero.getByText(text, { exact: true })).toBeVisible()
    }
  })

  test('lists the four services', async ({ page }) => {
    const services = page.locator('#services h3')
    await expect(services).toHaveText([
      'Software sob medida',
      'Migração & gestão',
      'IA aplicada',
      'Full stack de ponta a ponta',
    ])
  })

  test('shows the founder', async ({ page }) => {
    const about = page.locator('#about')
    await expect(about.getByRole('heading', { level: 2 })).toHaveText('Wesley Ribeiro')
    await expect(about.getByText('Fundador & CEO · Desenvolvedor Full Stack')).toBeVisible()
    await expect(about.getByText('João Pessoa (PB)', { exact: false })).toBeVisible()
    await expect(about.getByText('São mais de 6 anos', { exact: false })).toBeVisible()
    await expect(about.locator('li')).toHaveText([
      'PHP',
      'Laravel',
      'React',
      'React Native',
      'WordPress',
      'Docker',
    ])
  })

  test('shows the five client groups with their brands', async ({ page }) => {
    const expected: Record<string, string[]> = {
      kontik: ['Grupo Kontik', 'Zupper'],
      elyon: ['Grupo Elyon', 'Gráfica Elyon', 'mr.print'],
      bbr: ['Grupo BBR', 'CargoBR'],
      ticto: ['Ticto', 'Plataforma digital', 'Infoprodutos & pagamentos'],
      invisto: ['Grupo Invisto', 'FineWolf', 'Invisto'],
    }
    await expect(page.locator('[data-testid^="client-"]')).toHaveCount(5)
    for (const [id, texts] of Object.entries(expected)) {
      const card = page.getByTestId(`client-${id}`)
      for (const text of texts) {
        await expect(card.getByText(text, { exact: true }).first()).toBeVisible()
      }
    }
  })

  test('never shows the prototype note about logos', async ({ page }) => {
    await expect(page.getByText('logos reais', { exact: false })).toHaveCount(0)
    await expect(page.getByText('Arraste sua foto', { exact: false })).toHaveCount(0)
  })

  test('shows the current year in the footer', async ({ page }) => {
    await expect(page.getByTestId('year')).toHaveText(String(new Date().getFullYear()))
  })
})
