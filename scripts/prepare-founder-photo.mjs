// Prepares the founder photo for the About section (src/content/site.ts → founder.photo).
// Usage: npm run photo:founder -- <source image>
// Crops to the frame ratio (380:440) without enlarging, encodes WebP, drops all metadata
// (camera, location; colors are converted to sRGB before the profile is removed) and refuses to
// write a result that is too heavy.
import { writeFileSync } from 'node:fs'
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

// Dimensions as displayed: EXIF orientations 5–8 rotate by 90°, swapping width and height.
const meta = await sharp(source).metadata()
const turned = (meta.orientation ?? 1) >= 5
const sourceWidth = turned ? meta.height : meta.width
const sourceHeight = turned ? meta.width : meta.height

let height = Math.min(sourceHeight, MAX_HEIGHT)
let width = Math.round((height * FRAME.width) / FRAME.height)
if (width > sourceWidth) {
  width = sourceWidth
  height = Math.round((width * FRAME.height) / FRAME.width)
}

// One pipeline, one lossy encode. .rotate() applies the EXIF orientation; sharp converts the colors
// to sRGB and, by default, writes no metadata (no EXIF, XMP or color profile).
const photo = await sharp(source)
  .rotate()
  .resize(width, height, { fit: 'cover', position: 'centre' })
  .webp({ quality: 80, effort: 6 })
  .toBuffer()

// Check before writing, so a failed run keeps the current photo.
const expectedHeight = (width * FRAME.height) / FRAME.width
if (photo.length > MAX_BYTES) {
  console.error(`too heavy: ${photo.length} bytes (max ${MAX_BYTES}); nothing written`)
  process.exit(1)
}
if (Math.abs(height - expectedHeight) > 1) {
  console.error(`wrong ratio: ${width}×${height}; nothing written`)
  process.exit(1)
}
writeFileSync(output, photo)
console.log(
  `wrote ${path.relative(root, output)}: ${width}×${height}, ${(photo.length / 1024).toFixed(1)} KB`,
)
