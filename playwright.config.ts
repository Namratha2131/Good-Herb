import { defineConfig, devices } from '@playwright/test'

// Uses an installed Chrome. Set CHROME_PATH if yours lives elsewhere.
const executablePath = process.env.CHROME_PATH || undefined
const chromeArgs = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:5199',
    channel: executablePath ? undefined : 'chrome',
    launchOptions: { executablePath, args: chromeArgs },
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel: executablePath ? undefined : 'chrome', launchOptions: { executablePath, args: chromeArgs } } },
  ],
  webServer: {
    command: 'npx vite --port 5199 --strictPort',
    url: 'http://localhost:5199',
    reuseExistingServer: true,
  },
})
