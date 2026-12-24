import { defineConfig, devices } from '@playwright/test'

const PORT = 3001

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    // The site starts in the device's theme (feature 016); most checks expect the dark theme.
    colorScheme: 'dark',
    // Scroll reveals (feature 017) show their final state; tests that need motion opt in.
    reducedMotion: 'reduce',
  },
  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } },
    },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
    },
  ],
  webServer: {
    // Serves the static export exactly as it will be hosted. Run `npm run build` first.
    command: `npx serve out -l ${PORT} -c ../serve.json --no-port-switching`,
    url: `http://localhost:${PORT}/pt/`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
})
