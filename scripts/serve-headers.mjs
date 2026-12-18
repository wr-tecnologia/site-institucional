/**
 * Writes serve.json for the local test server. It mirrors the production security headers (infra/cloudfront/response-headers-policy.json) into
 * serve.json, so the local test server behaves like CloudFront. Run with `npm run serve-headers`.
 *
 * Two differences, both because the local server is plain http://localhost:
 * - Strict-Transport-Security is left out (browsers ignore it over HTTP).
 * - `upgrade-insecure-requests` is removed from the CSP (it would rewrite local requests to HTTPS).
 */
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const policyPath = path.join(root, 'infra/cloudfront/response-headers-policy.json')
export const servePath = path.join(root, 'serve.json')

/** Headers the local server sends, as [{ key, value }], from the CloudFront policy document. */
export function localHeadersFromPolicy(policy) {
  const security = policy.SecurityHeadersConfig
  const csp = security.ContentSecurityPolicy.ContentSecurityPolicy.split(';')
    .map((directive) => directive.trim())
    .filter((directive) => directive && directive !== 'upgrade-insecure-requests')
    .join('; ')

  return [
    { key: 'Content-Security-Policy', value: csp },
    { key: 'X-Content-Type-Options', value: 'nosniff' },
    { key: 'X-Frame-Options', value: security.FrameOptions.FrameOption },
    { key: 'Referrer-Policy', value: security.ReferrerPolicy.ReferrerPolicy },
    ...policy.CustomHeadersConfig.Items.map((item) => ({ key: item.Header, value: item.Value })),
  ]
}

/** The full serve.json content. */
export function serveConfig(policy) {
  return {
    trailingSlash: true,
    directoryListing: false,
    // Folder index only for the real pages. With `true`, serve would also answer /404/ from
    // 404.html with status 200; CloudFront answers it 404 (the folder does not exist).
    cleanUrls: ['/', '/pt', '/en'],
    headers: [{ source: '**', headers: localHeadersFromPolicy(policy) }],
  }
}

async function main() {
  const policy = JSON.parse(await readFile(policyPath, 'utf8'))
  const prettier = await import('prettier')
  const options = (await prettier.resolveConfig(servePath)) ?? {}
  const text = await prettier.format(JSON.stringify(serveConfig(policy)), {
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
