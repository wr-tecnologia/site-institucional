import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'

const source = readFileSync(
  path.resolve(import.meta.dirname, '../../infra/cloudfront/url-handler.js'),
  'utf8',
)
// The CloudFront runtime has no module system: the file only declares `handler`.
const handler = new Function(`${source}; return handler;`)()

function event(uri, { host = 'wrtecnologia.app', querystring = {} } = {}) {
  return {
    version: '1.0',
    context: { eventType: 'viewer-request' },
    viewer: { ip: '203.0.113.10' },
    request: { method: 'GET', uri, querystring, headers: { host: { value: host } }, cookies: {} },
  }
}

const passesThrough = (result, uri) => {
  assert.equal(result.statusCode, undefined)
  assert.equal(result.uri, uri)
}
const redirectsTo = (result, location) => {
  assert.equal(result.statusCode, 301)
  assert.equal(result.headers.location.value, location)
}

test('folder URLs are served from index.html', () => {
  passesThrough(handler(event('/')), '/index.html')
  passesThrough(handler(event('/pt/')), '/pt/index.html')
  passesThrough(handler(event('/en/')), '/en/index.html')
  passesThrough(handler(event('/a/b/')), '/a/b/index.html')
})

test('paths without a trailing slash get one', () => {
  redirectsTo(handler(event('/pt')), '/pt/')
  redirectsTo(handler(event('/a/b')), '/a/b/')
  redirectsTo(handler(event('/nope')), '/nope/')
})

test('redirects keep the query string, including repeated keys and empty values', () => {
  const querystring = {
    x: { value: '1', multiValue: [{ value: '1' }, { value: '2' }] },
    flag: { value: '' },
  }
  redirectsTo(handler(event('/pt', { querystring })), '/pt/?x=1&x=2&flag=')
  redirectsTo(handler(event('/pt', { querystring: {} })), '/pt/')
})

test('encoded values are re-emitted unchanged', () => {
  const querystring = { q: { value: 'caf%C3%A9%20e%20p%C3%A3o' } }
  redirectsTo(handler(event('/en', { querystring })), '/en/?q=caf%C3%A9%20e%20p%C3%A3o')
})

test('encoded characters in the path are kept', () => {
  redirectsTo(handler(event('/s%C3%A3o')), '/s%C3%A3o/')
})

test('files pass through unchanged', () => {
  for (const uri of [
    '/index.html',
    '/pt/index.html',
    '/sitemap.xml',
    '/robots.txt',
    '/og/pt.png',
    '/foo.png',
    '/_next/static/chunks/app.js',
    '/pt/index.txt',
  ]) {
    passesThrough(handler(event(uri)), uri)
  }
})

test('www redirects to the apex domain with path and query string', () => {
  redirectsTo(
    handler(event('/en/', { host: 'www.wrtecnologia.app' })),
    'https://wrtecnologia.app/en/',
  )
  redirectsTo(
    handler(event('/pt', { host: 'WWW.wrtecnologia.app', querystring: { a: { value: '1' } } })),
    'https://wrtecnologia.app/pt?a=1',
  )
  redirectsTo(handler(event('/', { host: 'www.wrtecnologia.app' })), 'https://wrtecnologia.app/')
})

test('the CloudFront default domain is served like the apex', () => {
  passesThrough(handler(event('/pt/', { host: 'd111111abcdef8.cloudfront.net' })), '/pt/index.html')
})

test('redirects are cacheable for an hour', () => {
  assert.equal(handler(event('/pt')).headers['cache-control'].value, 'public, max-age=3600')
})
