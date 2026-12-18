/**
 * Checks a deployed (or locally served) copy of the site.
 *
 *   npm run check-site -- <baseUrl> [--expect-hsts] [--expect-cache]
 *
 * CI runs it against the local build (no HTTPS, no cache headers) and, after a deploy, against the
 * live site with both flags. Prints one line per check and exits 1 if any check fails.
 */

type Check = { name: string; ok: boolean; detail?: string }

const args = process.argv.slice(2)
const base = args.find((arg) => !arg.startsWith('--'))?.replace(/\/$/, '')
const expectHsts = args.includes('--expect-hsts')
const expectCache = args.includes('--expect-cache')

if (!base) {
  console.error('usage: check-site <baseUrl> [--expect-hsts] [--expect-cache]')
  process.exit(2)
}

const results: Check[] = []
const record = (name: string, ok: boolean, detail?: string) => results.push({ name, ok, detail })

async function get(path: string) {
  return fetch(`${base}${path}`, { redirect: 'manual', headers: { 'user-agent': 'check-site' } })
}

async function expectStatus(path: string, status: number, contentType?: string) {
  const response = await get(path)
  const type = response.headers.get('content-type') ?? ''
  const typeOk = !contentType || type.startsWith(contentType)
  record(
    `${path} → ${status}${contentType ? ` ${contentType}` : ''}`,
    response.status === status && typeOk,
    `got ${response.status} ${type}`,
  )
  return response
}

async function expectRedirect(path: string, location: string) {
  const response = await get(path)
  const actual = response.headers.get('location') ?? ''
  const resolved = actual ? new URL(actual, `${base}${path}`).pathname : ''
  record(
    `${path} → 301 ${location}`,
    response.status === 301 && resolved === location,
    `got ${response.status} ${actual}`,
  )
}

function expectSecurityHeaders(label: string, headers: Headers) {
  const expected: [string, (value: string) => boolean][] = [
    ['content-security-policy', (v) => v.includes("default-src 'self'")],
    ['x-content-type-options', (v) => v === 'nosniff'],
    ['x-frame-options', (v) => v === 'DENY'],
    ['referrer-policy', (v) => v === 'strict-origin-when-cross-origin'],
    ['permissions-policy', (v) => v.includes('camera=()')],
  ]
  if (expectHsts) {
    expected.push(['strict-transport-security', (v) => /max-age=31536000/.test(v)])
  }
  for (const [name, test] of expected) {
    const value = headers.get(name)
    record(`${label} has ${name}`, value !== null && test(value), value ?? 'missing')
  }
}

function expectCacheControl(label: string, headers: Headers, expected: string) {
  const value = headers.get('cache-control') ?? ''
  record(`${label} cache-control ${expected}`, value === expected, value || 'missing')
}

async function main() {
  const root = await expectStatus('/', 200, 'text/html')
  const ptPage = await expectStatus('/pt/', 200, 'text/html')
  await expectStatus('/en/', 200, 'text/html')
  await expectRedirect('/pt', '/pt/')
  await expectStatus('/sitemap.xml', 200)
  await expectStatus('/robots.txt', 200, 'text/plain')
  await expectStatus('/og/pt.png', 200, 'image/png')

  for (const path of ['/does-not-exist/', '/404/']) {
    const response = await expectStatus(path, 404, 'text/html')
    const body = await response.text()
    record(`${path} shows the 404 page`, body.includes('Page not found'), 'text not found')
    // Security headers apply to every response, error pages included (spec FR-019).
    if (path === '/does-not-exist/') expectSecurityHeaders('404 page', response.headers)
  }

  const html = await ptPage.text()
  await root.arrayBuffer()
  const find = (pattern: RegExp) => html.match(pattern)?.[1]
  const css = find(/href="(\/_next\/static\/[^"]+\.css)"/)
  const js = find(/src="(\/_next\/static\/[^"]+\.js)"/)
  const font = find(/href="(\/_next\/static\/media\/[^"]+\.woff2)"/)
  for (const [label, path, type] of [
    ['stylesheet', css, 'text/css'],
    ['script', js, 'application/javascript'],
    ['font', font, 'font/woff2'],
  ] as const) {
    if (!path) {
      record(`/pt/ links a ${label}`, false, 'not found in HTML')
      continue
    }
    const response = await get(path)
    const actual = response.headers.get('content-type') ?? ''
    const ok =
      response.status === 200 &&
      (actual.startsWith(type) || (label === 'script' && actual.startsWith('text/javascript')))
    record(`${label} ${path} → 200 ${type}`, ok, `got ${response.status} ${actual}`)
    if (label === 'script') {
      expectSecurityHeaders('static file', response.headers)
      if (expectCache) {
        expectCacheControl('static file', response.headers, 'public, max-age=31536000, immutable')
      }
    }
    await response.arrayBuffer()
  }

  const payload = await get('/pt/index.txt')
  record(
    '/pt/index.txt → 200 text/plain',
    payload.status === 200 && (payload.headers.get('content-type') ?? '').startsWith('text/plain'),
    `got ${payload.status} ${payload.headers.get('content-type')}`,
  )

  expectSecurityHeaders('/pt/', ptPage.headers)
  if (expectCache) {
    expectCacheControl('/pt/', ptPage.headers, 'public, max-age=0, must-revalidate')
  }

  for (const result of results) {
    console.log(
      `${result.ok ? 'ok  ' : 'FAIL'}  ${result.name}${result.ok ? '' : `  (${result.detail})`}`,
    )
  }
  const failed = results.filter((result) => !result.ok).length
  console.log(`\n${results.length - failed}/${results.length} checks passed for ${base}`)
  if (failed) process.exit(1)
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
