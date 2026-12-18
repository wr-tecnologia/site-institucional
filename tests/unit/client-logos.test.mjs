import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'

// Client logos come from third-party sites (feature 006, FR-004): keep them small and inert.
const dir = path.resolve(import.meta.dirname, '../../public/clients')
const files = readdirSync(dir)
const MAX_BYTES = 12 * 1024
const ELEMENTS = new Set([
  'svg',
  'g',
  'path',
  'polygon',
  'rect',
  'circle',
  'ellipse',
  'defs',
  'clipPath',
])
const ATTRIBUTES = new Set([
  'xmlns',
  'viewBox',
  'width',
  'height',
  'd',
  'fill',
  'fill-rule',
  'clip-rule',
  'points',
  'x',
  'y',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'transform',
  'id',
  'clip-path',
])

test('there are client logo files', () => {
  assert.ok(files.length >= 6, `expected at least 6 files, found ${files.length}`)
})

for (const file of files) {
  test(`${file} is at most 12 KB`, () => {
    assert.ok(statSync(path.join(dir, file)).size <= MAX_BYTES)
  })

  if (file.endsWith('.svg')) {
    test(`${file} only uses inert SVG elements and attributes`, () => {
      const svg = readFileSync(path.join(dir, file), 'utf8')
      for (const [, name] of svg.matchAll(/<([A-Za-z][\w:-]*)/g)) {
        assert.ok(ELEMENTS.has(name), `element <${name}> is not allowed`)
      }
      for (const [, name] of svg.matchAll(/\s([A-Za-z_:][\w:.-]*)\s*=/g)) {
        assert.ok(ATTRIBUTES.has(name), `attribute ${name} is not allowed`)
      }
      assert.doesNotMatch(svg, /url\(|javascript:|<!ENTITY|<\?xml-stylesheet/i)
    })
  } else {
    assert.ok(file.endsWith('.webp'), `${file}: only .svg and .webp are expected`)
  }
}
