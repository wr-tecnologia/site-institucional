import { expect, test, type Browser, type Page } from '@playwright/test'

import { en } from '../../src/i18n/dictionaries/en'
import { pt } from '../../src/i18n/dictionaries/pt'
import { currentSectionId } from '../../src/lib/current-section'
import { localePath } from './helpers'

function stringLeaves(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (Array.isArray(value)) return value.flatMap(stringLeaves)
  if (value && typeof value === 'object') return Object.values(value).flatMap(stringLeaves)
  return []
}

/** Waits until a smooth scroll (the page uses `scroll-behavior: smooth`) has finished. */
async function waitForScrollToSettle(page: Page) {
  let last = -1
  await expect
    .poll(async () => {
      const now = await page.evaluate(() => window.scrollY)
      const settled = now === last && now > 0
      last = now
      return settled
    })
    .toBe(true)
}

async function landingPathFor(browser: Browser, browserLocale: string) {
  const context = await browser.newContext({ locale: browserLocale })
  const page = await context.newPage()
  await page.goto('/')
  await page.waitForURL(/\/(pt|en)\/$/)
  const path = new URL(page.url()).pathname
  await context.close()
  return path
}

test.describe('English page', () => {
  test('renders every section in English', async ({ page }) => {
    await page.goto(localePath('en'))
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page).toHaveTitle(en.meta.title)
    await expect(page.locator('h1')).toHaveText('Custom software for your business.')
    await expect(page.locator('#services h3')).toHaveText(en.services.items.map((i) => i.title))
    await expect(page.locator('#about').getByText(en.about.role)).toBeVisible()
    await expect(page.locator('#clients h2')).toHaveText(en.clients.title)
    await expect(page.locator('#contact h2')).toHaveText(en.finalCta.title)
  })

  test('has the same sections, in the same order, as the Portuguese page', async ({ page }) => {
    const sectionsOf = async (path: string) => {
      await page.goto(path)
      return page
        .locator('main > section')
        .evaluateAll((sections) => sections.map((s) => s.getAttribute('aria-labelledby')))
    }
    expect(await sectionsOf(localePath('en'))).toEqual(await sectionsOf(localePath('pt')))
  })

  test('shows no Portuguese-only copy', async ({ page }) => {
    const englishStrings = new Set(stringLeaves(en))
    const portugueseOnly = stringLeaves(pt).filter(
      // 'Software ' (the PT headline start) is also an English word, as in "Software Developer".
      (s) => !englishStrings.has(s) && s.trim().length > 3 && s !== pt.hero.headlinePre,
    )
    await page.goto(localePath('en'))
    const text = await page.locator('body').innerText()
    const leaked = portugueseOnly.filter((s) => text.includes(s.trim()))
    expect(leaked).toEqual([])
  })

  test('WhatsApp links carry the English greeting', async ({ page }) => {
    await page.goto(localePath('en'))
    const href = await page.locator('a[href^="https://wa.me/"]').first().getAttribute('href')
    expect(new URL(href!).searchParams.get('text')).toBe(en.whatsappGreeting)
  })
})

test.describe('root redirect', () => {
  const cases: [string, string][] = [
    ['en-US', '/en/'],
    ['en-GB', '/en/'],
    ['pt-BR', '/pt/'],
    ['pt-PT', '/pt/'],
    ['fr-FR', '/pt/'],
  ]
  for (const [browserLocale, expected] of cases) {
    test(`sends a ${browserLocale} browser to ${expected}`, async ({ browser }) => {
      expect(await landingPathFor(browser, browserLocale)).toBe(expected)
    })
  }

  test('a saved choice wins over the browser language', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'pt-BR' })
    const page = await context.newPage()
    await page.goto(localePath('pt'))
    await page.evaluate(() => localStorage.setItem('wr-locale', 'en'))
    await page.goto('/')
    await page.waitForURL(/\/en\/$/)
    await context.close()
  })

  test('still redirects when storage is blocked', async ({ browser }) => {
    const context = await browser.newContext({ locale: 'en-US' })
    await context.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('storage blocked')
        },
      })
    })
    const page = await context.newPage()
    await page.goto('/')
    await page.waitForURL(/\/en\/$/)
    await expect(page.locator('h1')).toBeVisible()
    await context.close()
  })

  test('without JavaScript shows links to both languages', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.getByRole('link', { name: pt.root.link })).toHaveAttribute('href', '/pt/')
    await expect(page.getByRole('link', { name: en.root.link })).toHaveAttribute('href', '/en/')
    await expect(page.locator('p[lang="en"]')).toContainText(en.root.chooseLanguage)
    await context.close()
  })
})

test.describe('language switch', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('marks the current language and names links after their visible label', async ({ page }) => {
    await page.goto(localePath('pt'))
    const group = page.getByRole('group', { name: pt.nav.languageLabel }).first()
    const ptLink = group.getByRole('link', { name: 'PT – Português' })
    const enLink = group.getByRole('link', { name: 'EN – English' })
    await expect(ptLink).toHaveAttribute('aria-current', 'page')
    await expect(enLink).not.toHaveAttribute('aria-current', 'page')
    await expect(ptLink).toHaveText('PT')
    await expect(enLink).toHaveText('EN')
    await expect(enLink).toHaveAttribute('lang', 'en')
  })

  test('keeps the current section and remembers the choice', async ({ page }) => {
    await page.goto(`${localePath('pt')}#clients`)
    await waitForScrollToSettle(page)
    await page
      .getByRole('group', { name: pt.nav.languageLabel })
      .first()
      .getByRole('link', { name: 'EN – English' })
      .click()
    await page.waitForURL(/\/en\/#clients$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')

    await page.goto('/')
    await page.waitForURL(/\/en\/$/)
  })

  test('works without JavaScript as plain links', async ({ browser }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1280, height: 800 },
    })
    const page = await context.newPage()
    await page.goto(localePath('pt'))
    await expect(page.getByRole('link', { name: 'EN – English' }).first()).toHaveAttribute(
      'href',
      '/en/',
    )
    await context.close()
  })
})

test.describe('language switch keeps the page state', () => {
  for (const viewport of [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    test(`clicking EN keeps the chosen theme, scripts and section (${viewport.name})`, async ({
      browser,
    }) => {
      const context = await browser.newContext({
        colorScheme: 'dark',
        viewport: { width: viewport.width, height: viewport.height },
      })
      const page = await context.newPage()
      await page.goto(`${localePath('pt')}#clients`)
      await waitForScrollToSettle(page)
      await page.getByRole('button', { name: pt.nav.themeToLight }).first().click()
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

      if (viewport.name === 'mobile') {
        await page.getByRole('button', { name: pt.nav.menuOpen }).click()
        await page.locator('#mobile-menu').getByRole('link', { name: 'EN – English' }).click()
      } else {
        await page
          .getByRole('group', { name: pt.nav.languageLabel })
          .first()
          .getByRole('link', { name: 'EN – English' })
          .click()
      }

      await page.waitForURL(/\/en\/#clients$/)
      const html = page.locator('html')
      await expect(html).toHaveAttribute('lang', 'en')
      await expect(html).toHaveAttribute('data-theme', 'light')
      await expect(html).toHaveClass(/\bjs\b/)
      await expect(html).not.toHaveClass(/\bno-js\b/)
      await expect(page.getByRole('button', { name: en.nav.themeToDark }).first()).toBeVisible()
      await expect
        .poll(() => page.locator('#clients-title').evaluate((el) => el.getBoundingClientRect().top))
        .toBeLessThan(viewport.height / 2)
      await context.close()
    })
  }

  test('without JavaScript the mobile header still offers the other language', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    })
    const page = await context.newPage()
    await page.goto(localePath('pt'))
    const link = page.locator('body > header').getByRole('link', { name: 'EN – English' })
    await expect(link).toBeVisible()
    await expect(link).toHaveAttribute('href', '/en/')
    await context.close()
  })
})

test.describe('currentSectionId', () => {
  // A pure function: one browser project is enough.
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'desktop', 'runs once'))
  const sections = [
    { id: 'services', top: -900 },
    { id: 'about', top: 100 },
    { id: 'clients', top: 700 },
  ]
  test('is null without sections', () => {
    expect(currentSectionId([], 200, false)).toBeNull()
    expect(currentSectionId([], 200, true)).toBeNull()
  })
  test('counts a section whose top is exactly on the line', () => {
    expect(currentSectionId(sections, 100, false)).toBe('about')
  })
  test('is null before the first section reaches the line', () => {
    expect(currentSectionId([{ id: 'services', top: 850 }], 200, false)).toBeNull()
  })
  test('picks the last section above the line', () => {
    expect(currentSectionId(sections, 2000, false)).toBe('clients')
    expect(currentSectionId(sections, 200, false)).toBe('about')
  })
  test('picks the last section at the bottom of the page', () => {
    expect(currentSectionId(sections, 0, true)).toBe('clients')
  })
})

test.describe('language switch follows the section on screen', () => {
  // Each test sets its own viewport, so running it in both browser projects would only repeat it.
  test.beforeEach(({}, info) =>
    test.skip(info.project.name !== 'desktop', 'sets its own viewports'),
  )
  const viewports = [
    { name: 'mobile', width: 390, height: 844 },
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'tall desktop', width: 1920, height: 1200 },
  ]

  async function switchToEnglish(page: Page, mobile: boolean) {
    if (mobile) {
      await page.getByRole('button', { name: pt.nav.menuOpen }).click()
      await page.locator('#mobile-menu').getByRole('link', { name: 'EN – English' }).click()
    } else {
      await page
        .getByRole('group', { name: pt.nav.languageLabel })
        .first()
        .getByRole('link', { name: 'EN – English' })
        .click()
    }
  }

  for (const viewport of viewports) {
    const mobile = viewport.name === 'mobile'
    const size = { width: viewport.width, height: viewport.height }

    // The address keeps #contact (as after a menu click) while the visitor scrolls elsewhere.
    for (const section of ['services', 'solutions', 'about', 'clients']) {
      test(`scrolling to ${section} after a menu link wins (${viewport.name})`, async ({
        browser,
      }) => {
        const context = await browser.newContext({ viewport: size })
        const page = await context.newPage()
        await page.goto(localePath('pt'))
        await page.evaluate(() => history.replaceState(null, '', '#contact'))
        await page
          .locator(`#${section}`)
          .evaluate((el) => el.scrollIntoView({ behavior: 'instant', block: 'start' }))
        // On a tall screen a short section near the end cannot reach the top: the page is at its
        // bottom, where the rule says the last section (contact) wins.
        const atBottom = await page.evaluate(
          () => window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2,
        )
        const expected = atBottom ? 'contact' : section
        await switchToEnglish(page, mobile)
        await page.waitForURL(new RegExp(`/en/#${expected}$`))
        await expect
          .poll(() => page.locator(`#${expected}`).evaluate((el) => el.getBoundingClientRect().top))
          .toBeLessThan(viewport.height / 2)
        await context.close()
      })
    }

    test(`the top of the page has no section (${viewport.name})`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: size })
      const page = await context.newPage()
      await page.goto(localePath('pt'))
      await page.evaluate(() => history.replaceState(null, '', '#services'))
      await switchToEnglish(page, mobile)
      await page.waitForURL((url) => url.pathname === '/en/' && url.hash === '')
      await context.close()
    })

    test(`the bottom of the page is the contact section (${viewport.name})`, async ({
      browser,
    }) => {
      const context = await browser.newContext({ viewport: size })
      const page = await context.newPage()
      await page.goto(localePath('pt'))
      await page.evaluate(() =>
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }),
      )
      await switchToEnglish(page, mobile)
      await page.waitForURL(/\/en\/#contact$/)
      await context.close()
    })
  }

  test('arriving at #contact on a tall screen keeps it', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 1920, height: 1200 } })
    const page = await context.newPage()
    await page.goto(`${localePath('pt')}#contact`)
    await waitForScrollToSettle(page)
    await switchToEnglish(page, false)
    await page.waitForURL(/\/en\/#contact$/)
    await context.close()
  })
})
