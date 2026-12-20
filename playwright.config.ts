import {defineConfig, devices} from '@playwright/test'

const smokeOnly = process.env.SCSF_SMOKE_ONLY === '1'
const port = process.env.SCSF_PLAYWRIGHT_PORT || '3142'
const baseURL = `http://127.0.0.1:${port}`
const smokeSpec = '**/smoke.browser.ts'
const touchChrome = {...devices['Desktop Chrome'], isMobile: true, hasTouch: true}
// Screenshots use overlay scrollbars to match baselines and smoke exercises classic 15px gutters.
const smokeProjects = [
  {name: 'smoke-mobile', use: {...touchChrome, viewport: {width: 375, height: 812}}},
  {name: 'smoke-tablet', use: {...touchChrome, viewport: {width: 768, height: 1024}}},
  {
    name: 'smoke-desktop',
    use: {
      ...devices['Desktop Chrome'],
      viewport: {width: 1440, height: 900},
      launchOptions: {args: ['--disable-features=OverlayScrollbar']},
    },
  },
].map((project) => ({...project, testMatch: smokeSpec}))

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
    baseURL,
    colorScheme: 'light',
    locale: 'en-US',
    timezoneId: 'UTC',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  projects: smokeOnly ? smokeProjects : [
    {
      name: 'desktop',
      testIgnore: smokeSpec,
      use: {
        ...devices['Desktop Chrome'],
        viewport: {width: 1280, height: 900},
        launchOptions: {args: ['--enable-features=OverlayScrollbar']},
      },
    },
    {name: 'mobile', testIgnore: smokeSpec, use: {...devices['Pixel 7'], viewport: {width: 390, height: 844}}},
    ...smokeProjects,
  ],
  webServer: {
    command: 'bash visual-tests/server.sh',
    url: baseURL,
    env: {SCSF_PLAYWRIGHT_PORT: port},
    timeout: 120_000,
    reuseExistingServer: false,
    gracefulShutdown: {signal: 'SIGTERM', timeout: 5000},
  },
})
