import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'

// Feature 013 (FR-009): the purple brand is gone. Any old purple or lilac value, in hex (any case)
// or as rgb()/rgba() channels, fails the build.
const root = path.resolve(import.meta.dirname, '../..')

const HEX = [
  '7c5cfc',
  'c13bff',
  'a58dff',
  '6a48f0',
  'a51fe6',
  '5b1aa8',
  'd36bff',
  '0a0816',
  '0e0b1f',
  '13102a',
  '15122a',
  'f4f2ff',
  'c8c2e8',
  'a99fe0',
  '9a93b5',
  '7c7599',
  '8b7fd6',
  '5c3fb0',
  '7c1fd0',
  '8079a0',
  '5e5680',
  '4a4568',
  'faf9fe',
  'f2f0fa',
  'a49cc0',
]
const CHANNELS = [
  [124, 92, 252],
  [193, 59, 255],
  [20, 18, 42],
  [10, 8, 22],
  [244, 242, 255],
  [250, 249, 254],
]
const PURPLE = new RegExp(
  [
    `#(?:${HEX.join('|')})\\b`,
    ...CHANNELS.map(([r, g, b]) => `\\b${r}\\s*[ ,]\\s*${g}\\s*[ ,]\\s*${b}\\b`),
  ].join('|'),
  'i',
)

function walk(dir, ext) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) return walk(full, ext)
    return ext.some((e) => name.endsWith(e)) ? [full] : []
  })
}

function scan(files) {
  assert.ok(files.length > 0, 'scanned no files')
  const hits = files.filter((file) => PURPLE.test(readFileSync(file, 'utf8')))
  assert.deepEqual(
    hits.map((file) => path.relative(root, file)),
    [],
  )
}

test('the pattern catches every form of the old palette', () => {
  for (const sample of [
    '#7C5CFC',
    'color: #a58dff;',
    'rgb(124 92 252 / 0.2)',
    'rgba(124,92,252,0.4)',
    'rgb(20_18_42/0.1)'.replaceAll('_', ' '),
    "themeColor: '#0a0816'",
  ]) {
    assert.match(sample, PURPLE, sample)
  }
  assert.doesNotMatch('#2f5f61 #3F7F75 rgb(63 127 117 / 0.2) #16292b', PURPLE)
})

test('no purple in src/ and scripts/', () => {
  scan(walk(path.join(root, 'src'), ['.ts', '.tsx', '.css']))
  scan(walk(path.join(root, 'scripts'), ['.ts', '.tsx', '.mjs']))
})

test('no purple in the brand reference files', () => {
  scan(walk(path.join(root, 'brand'), ['.html']))
})

test(
  'no purple in the built CSS',
  { skip: !existsSync(path.join(root, 'out')) && 'not built' },
  () => {
    scan(walk(path.join(root, 'out'), ['.css']))
  },
)
