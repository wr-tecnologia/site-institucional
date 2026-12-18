import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import test from 'node:test'

// Feature 010: the site speaks to business owners. Every string in the dictionaries (visible copy,
// page description, social preview text, alt and aria labels) must be free of developer jargon.
const JARGON =
  /full[\s-]?stack|\bdeploy|\bstack\b|app\.ts|testes passando|tests passing|em produção|in production|anos de experiência|years of experience/iu

const root = path.resolve(import.meta.dirname, '../..')

for (const locale of ['pt', 'en']) {
  test(`the ${locale} dictionary has no developer jargon`, () => {
    const source = readFileSync(path.join(root, `src/i18n/dictionaries/${locale}.ts`), 'utf8')
    // Internal ids (e.g. the 'full-stack' service id used for its icon) are not copy.
    const copy = source
      .split('\n')
      .filter((line) => !/^\s*id:/.test(line))
      .join('\n')
    const strings = [...copy.matchAll(/'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)"/g)].map(
      (match) => match[1] ?? match[2],
    )
    assert.ok(strings.length > 50, 'dictionary strings were found')
    const offending = strings.filter((text) => JARGON.test(text))
    assert.deepEqual(offending, [])
  })
}
