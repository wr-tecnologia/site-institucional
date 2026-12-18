import { IBM_Plex_Sans, JetBrains_Mono, Sora } from 'next/font/google'

// Downloaded at build time and self-hosted from out/ (no request to Google at runtime).
export const sora = Sora({
  subsets: ['latin'],
  variable: '--font-sora',
  display: 'swap',
})

export const plex = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-plex',
  display: 'swap',
})

export const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-jetbrains',
  display: 'swap',
  preload: false,
})

export const fontVariables = `${sora.variable} ${plex.variable} ${jetbrains.variable}`
