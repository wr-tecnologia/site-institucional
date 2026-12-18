import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'

const root = path.resolve(import.meta.dirname, '../..')
const ALLOWED = new Set(['ACCOUNT_ID', 'BUCKET_NAME', 'DISTRIBUTION_ID'])

function listFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name)
    return statSync(full).isDirectory() ? listFiles(full) : [full]
  })
}

// README.md documents the placeholder format itself, so only the applied files are checked.
const infraFiles = listFiles(path.join(root, 'infra')).filter((file) => !file.endsWith('.md'))

test('every infra JSON file parses', () => {
  const jsonFiles = infraFiles.filter((file) => file.endsWith('.json'))
  for (const file of jsonFiles) {
    assert.doesNotThrow(() => JSON.parse(readFileSync(file, 'utf8')), path.relative(root, file))
  }
})

test('placeholders use only the documented tokens', () => {
  for (const file of infraFiles) {
    const text = readFileSync(file, 'utf8')
    for (const [, token] of text.matchAll(/<<([^>]*)>>/g)) {
      assert.ok(
        ALLOWED.has(token),
        `${path.relative(root, file)}: unknown placeholder <<${token}>>`,
      )
    }
    assert.doesNotMatch(
      text,
      /<<(?![A-Z_]+>>)/,
      `${path.relative(root, file)}: malformed placeholder`,
    )
  }
})

test('serve.json sends the same security headers as CloudFront', async () => {
  const { serveConfig, policyPath, servePath } = await import('../../scripts/serve-headers.mjs')
  const policy = JSON.parse(readFileSync(policyPath, 'utf8'))
  const actual = JSON.parse(readFileSync(servePath, 'utf8'))
  assert.deepEqual(actual, serveConfig(policy), 'run `npm run serve-headers` to update serve.json')
})

test('the deploy role trusts only the production environment of this repository', () => {
  const trust = JSON.parse(
    readFileSync(path.join(root, 'infra/iam/github-oidc-trust-policy.json'), 'utf8'),
  )
  const [statement] = trust.Statement
  assert.equal(trust.Statement.length, 1)
  assert.equal(statement.Action, 'sts:AssumeRoleWithWebIdentity')
  assert.deepEqual(statement.Condition, {
    StringEquals: {
      'token.actions.githubusercontent.com:aud': 'sts.amazonaws.com',
      'token.actions.githubusercontent.com:sub':
        'repo:wr-tecnologia/site-institucional:environment:production',
    },
  })
})

test('the deploy role can only touch the site bucket and distribution', () => {
  const policy = JSON.parse(
    readFileSync(path.join(root, 'infra/iam/deploy-permissions-policy.json'), 'utf8'),
  )
  const actions = policy.Statement.flatMap((statement) => [statement.Action].flat()).sort()
  assert.deepEqual(actions, [
    'cloudfront:CreateInvalidation',
    'cloudfront:GetInvalidation',
    's3:DeleteObject',
    's3:GetObject',
    's3:ListBucket',
    's3:PutObject',
  ])
  for (const statement of policy.Statement) {
    assert.equal(statement.Effect, 'Allow')
    assert.ok(
      [
        'arn:aws:s3:::<<BUCKET_NAME>>',
        'arn:aws:s3:::<<BUCKET_NAME>>/*',
        'arn:aws:cloudfront::<<ACCOUNT_ID>>:distribution/<<DISTRIBUTION_ID>>',
      ].includes(statement.Resource),
      `unexpected resource ${statement.Resource}`,
    )
  }
})
