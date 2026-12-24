/**
 * Renders the Open Graph images (1200×630) for each locale into public/og/<locale>.png.
 * Run with `npm run og` after changing the headline copy, then commit the PNGs.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

import { ImageResponse } from 'next/og'

import { locales } from '../src/i18n/config'
import { getDictionary } from '../src/i18n/dictionaries'

const root = path.resolve(import.meta.dirname, '..')
const WIDTH = 1200
const HEIGHT = 630

function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={(size * 120) / 196} viewBox="0 0 196 120" fill="none">
      <g stroke="#ffffff" strokeWidth={17} strokeLinecap="round" strokeLinejoin="round">
        <path d="M20,26 L46,94 L74,48 L102,94 L128,26 L128,94" />
        <path d="M128,31 H154 A16,16 0 0 1 154,63 H128" />
        <path d="M141,60 L176,94" />
      </g>
    </svg>
  )
}

async function main() {
  const sora = await readFile(path.join(root, 'src/assets/fonts/Sora-Bold.ttf'))
  await mkdir(path.join(root, 'public/og'), { recursive: true })

  for (const locale of locales) {
    const t = getDictionary(locale)
    const image = new ImageResponse(
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 80,
          background: '#16292b',
          backgroundImage:
            'radial-gradient(circle at 92% 0%, rgba(63,127,117,0.45), rgba(22,41,43,0) 60%)',
          fontFamily: 'Sora',
          color: '#f3f7f5',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 24,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundImage: 'linear-gradient(135deg, #2f5f61, #3f7f75)',
            }}
          >
            <Mark size={64} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 40, lineHeight: 1 }}>WR</span>
            <span style={{ fontSize: 18, letterSpacing: 8, color: '#86bbae', marginTop: 6 }}>
              TECNOLOGIA
            </span>
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            columnGap: 20,
            fontSize: 76,
            lineHeight: 1.08,
          }}
        >
          <span>{t.hero.headlinePre.trim()}</span>
          <span
            style={{
              backgroundImage: 'linear-gradient(90deg, #7fb5a8, #a9d3c8)',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {t.hero.headlineAccent.trim()}
          </span>
          <span>{t.hero.headlinePost.trim()}</span>
        </div>
        <span style={{ fontSize: 28, color: '#9bb5b0' }}>wrtecnologia.app</span>
      </div>,
      {
        width: WIDTH,
        height: HEIGHT,
        fonts: [{ name: 'Sora', data: sora, weight: 700, style: 'normal' }],
      },
    )
    const file = path.join(root, 'public/og', `${locale}.png`)
    await writeFile(file, Buffer.from(await image.arrayBuffer()))
    console.log(`wrote ${path.relative(root, file)}`)
  }
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
