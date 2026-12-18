import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const photo = readFileSync(path.join(root, 'public/founder/wesley.webp'))

/** Lists the chunks of a RIFF/WebP file: 4-byte FourCC, little-endian size, data padded to even. */
function chunks(buffer) {
  const found = []
  let offset = 12
  while (offset + 8 <= buffer.length) {
    const fourcc = buffer.toString('latin1', offset, offset + 4)
    const size = buffer.readUInt32LE(offset + 4)
    found.push({ fourcc, offset: offset + 8, size })
    offset += 8 + size + (size % 2)
  }
  return found
}

/** Width and height from the first image chunk (lossy VP8, lossless VP8L or extended VP8X). */
function dimensions(buffer) {
  for (const { fourcc, offset } of chunks(buffer)) {
    if (fourcc === 'VP8X') {
      return {
        width: 1 + buffer.readUIntLE(offset + 4, 3),
        height: 1 + buffer.readUIntLE(offset + 7, 3),
      }
    }
    if (fourcc === 'VP8 ') {
      return {
        width: buffer.readUInt16LE(offset + 6) & 0x3fff,
        height: buffer.readUInt16LE(offset + 8) & 0x3fff,
      }
    }
    if (fourcc === 'VP8L') {
      const bits = buffer.readUInt32LE(offset + 1)
      return { width: 1 + (bits & 0x3fff), height: 1 + ((bits >> 14) & 0x3fff) }
    }
  }
  throw new Error('no image chunk')
}

test('the founder photo is a WebP of at most 100 KB', () => {
  assert.equal(photo.toString('latin1', 0, 4), 'RIFF')
  assert.equal(photo.toString('latin1', 8, 12), 'WEBP')
  assert.ok(photo.length <= 100 * 1024, `${photo.length} bytes`)
})

test('the founder photo carries no metadata', () => {
  const names = chunks(photo).map((chunk) => chunk.fourcc)
  for (const metadata of ['EXIF', 'XMP ', 'ICCP']) {
    assert.ok(!names.includes(metadata), `found ${metadata} chunk`)
  }
})

test('the founder photo has the frame ratio (380:440)', () => {
  const { width, height } = dimensions(photo)
  assert.ok(Math.abs(height - (width * 440) / 380) <= 1, `${width}×${height}`)
})
