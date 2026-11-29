import {defineConfig, devices} from '@playwright/test'

export default defineConfig({
  testDir: './visual-tests',
  testMatch: '**/*.browser.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  updateSnapshots: 'none',
  workers: 3,
  reporter: [['list'], ['html', {open: 'never'}]],
  expect: {toHaveScreenshot: {animations: 'disabled', maxDiffPixelRatio: 0.002, scale: 'css'}},
  use: {
    baseURL: 'http://127.0.0.1:3141',
    colorScheme: 'light',
    locale: 'en-US',
    timezoneId: 'UTC',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  projects: [
    {name: 'desktop', use: {...devices['Desktop Chrome'], viewport: {width: 1280, height: 900}}},
    {name: 'mobile', use: {...devices['Pixel 7'], viewport: {width: 390, height: 844}}},
  ],
  webServer: {
    command: 'bash visual-tests/server.sh',
    url: 'http://127.0.0.1:3141',
    timeout: 120_000,
    reuseExistingServer: false,
    gracefulShutdown: {signal: 'SIGTERM', timeout: 5000},
  },
})
