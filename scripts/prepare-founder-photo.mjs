// Prepares the founder photo for the About section (src/content/site.ts → founder.photo).
// Usage: npm run photo:founder -- <source image>
// Crops to the frame ratio (380:440) without enlarging, encodes WebP, drops all metadata
// (camera, location, color profile) and fails if the result is too heavy.
import { statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import sharp from 'sharp'

const FRAME = { width: 380, height: 440 }
const MAX_HEIGHT = 880 // 2× the frame on high-density screens
const MAX_BYTES = 100 * 1024

const source = process.argv[2]
if (!source) {
  console.error('usage: npm run photo:founder -- <source image>')
  process.exit(2)
}

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const output = path.join(root, 'public/founder/wesley.webp')

// .rotate() with no angle applies the EXIF orientation, so width/height below are as displayed.
const oriented = sharp(source).rotate()
const { data, info } = await oriented.toBuffer({ resolveWithObject: true })

let height = Math.min(info.height, MAX_HEIGHT)
let width = Math.round((height * FRAME.width) / FRAME.height)
if (width > info.width) {
  width = info.width
  height = Math.round((width * FRAME.height) / FRAME.width)
}

await sharp(data)
  .resize(width, height, { fit: 'cover', position: 'centre' })
  .webp({ quality: 80, effort: 6 })
  .toFile(output)

const bytes = statSync(output).size
const expectedHeight = (width * FRAME.height) / FRAME.width
console.log(
  `wrote ${path.relative(root, output)}: ${width}×${height}, ${(bytes / 1024).toFixed(1)} KB`,
)
if (bytes > MAX_BYTES) {
  console.error(`too heavy: ${bytes} bytes (max ${MAX_BYTES})`)
  process.exit(1)
}
if (Math.abs(height - expectedHeight) > 1) {
  console.error(`wrong ratio: ${width}×${height}`)
  process.exit(1)
}
