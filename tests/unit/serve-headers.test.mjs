import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

import {
  localHeaders,
  productionCsp,
  serveConfig,
  servePath,
} from '../../scripts/serve-headers.mjs'

test('serve.json matches the serve-headers script', () => {
  const actual = JSON.parse(readFileSync(servePath, 'utf8'))
  assert.deepEqual(actual, serveConfig(), 'run `npm run serve-headers` to update serve.json')
})

test('the local CSP keeps the production directives, without the HTTPS upgrade', () => {
  const csp = localHeaders().find((header) => header.key === 'Content-Security-Policy').value
  for (const directive of ["default-src 'self'", "object-src 'none'", "frame-ancestors 'none'"]) {
    assert.ok(csp.includes(directive), `missing ${directive}`)
  }
  assert.ok(!csp.includes('upgrade-insecure-requests'))
  assert.ok(productionCsp.endsWith('upgrade-insecure-requests'))
})

test('the local server sends no HSTS (plain http://localhost)', () => {
  assert.ok(!localHeaders().some((header) => header.key === 'Strict-Transport-Security'))
})
