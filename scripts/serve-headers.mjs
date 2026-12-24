/**
 * Writes serve.json for the local test server, so it sends the same security headers as production.
 * Run with `npm run serve-headers`.
 *
 * The values below mirror the CloudFront response headers policy, which lives in the
 * wr-tecnologia/wr-infra repository (Terraform). Change both together.
 *
 * Two differences, both because the local server is plain http://localhost:
 * - Strict-Transport-Security is left out (browsers ignore it over HTTP).
 * - `upgrade-insecure-requests` is removed from the CSP (it would rewrite local requests to HTTPS).
 */
import { writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const servePath = path.join(root, 'serve.json')

/** Production Content-Security-Policy, as the CloudFront headers policy sends it. */
export const productionCsp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  'upgrade-insecure-requests',
].join('; ')

/** The other production security headers. */
export const productionHeaders = {
  frameOptions: 'DENY',
  referrerPolicy: 'strict-origin-when-cross-origin',
  permissionsPolicy: 'camera=(), microphone=(), geolocation=(), payment=()',
}

/** Headers the local server sends, as [{ key, value }]. */
export function localHeaders() {
  const csp = productionCsp
    .split(';')
    .map((directive) => directive.trim())
    .filter((directive) => directive && directive !== 'upgrade-insecure-requests')
    .join('; ')

  return [
    { key: 'Content-Security-Policy', value: csp },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: productionHeaders.frameOptions },
    { key: 'Referrer-Policy', value: productionHeaders.referrerPolicy },
    { key: 'Permissions-Policy', value: productionHeaders.permissionsPolicy },
  ]
}

/** The full serve.json content. */
export function serveConfig() {
  return {
    trailingSlash: true,
    directoryListing: false,
    // Folder index only for the real pages. With `true`, serve would also answer /404/ from
    // 404.html with status 200; CloudFront answers it 404 (the folder does not exist).
    cleanUrls: ['/', '/pt', '/en'],
    headers: [{ source: '**', headers: localHeaders() }],
  }
}

async function main() {
  const prettier = await import('prettier')
  const options = (await prettier.resolveConfig(servePath)) ?? {}
  const text = await prettier.format(JSON.stringify(serveConfig()), {
    ...options,
    parser: 'json',
  })
  await writeFile(servePath, text)
  console.log(`wrote ${path.relative(root, servePath)}`)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error)
    process.exit(1)
  })
}
