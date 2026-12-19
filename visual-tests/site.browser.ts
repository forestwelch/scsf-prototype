import {expect, test} from './fixtures/browser'
import {builtInPages} from '../lib/website-pages'

const routes = [
  ...builtInPages.map(({route}) => route),
  '/club-bylaws', '/announcements/club-news', '/events/club-showcase',
  '/missing-page',
]

for (const route of routes) {
  test(`public layout ${route}`, async ({page}) => {
    const shifts: string[] = []
    page.on('console', message => {
      if (message.text().startsWith('Layout shift:')) shifts.push(message.text())
    })
    await page.addInitScript(() => {
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          if ('hadRecentInput' in entry && !entry.hadRecentInput && 'value' in entry) {
            console.warn('Layout shift:', entry.value)
          }
        }
      }).observe({type: 'layout-shift', buffered: true})
    })
    const response = await page.goto(route)
    expect(response?.status()).toBe(route === '/missing-page' ? 404 : 200)
    const main = page.getByRole('main')
    await expect(main).toBeVisible()
    const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(pageWidth).toBeLessThanOrEqual((page.viewportSize()?.width ?? 0) + 1)
    if (route === '/the-inside-edge-newsletter-archive') {
      await expect(main.frameLocator('iframe[src="/api/newsletter-issue"]').getByRole('heading', {name: 'Inside Edge issue'})).toBeVisible()
    }
    await expect(main).toHaveScreenshot(`${route.split('/').filter(Boolean).join('-') || 'home'}.png`)
    expect(shifts, route).toEqual([])
  })
}

test('team headings and icons stay visible in draft preview', async ({page}) => {
  await page.goto('/api/draft-mode/enable?sanity-preview-secret=visual-tests-preview&sanity-preview-pathname=%2Fprograms&sanity-preview-perspective=drafts')
  await expect(page.getByRole('button', {name: 'Exit preview'})).toBeVisible()
  const teams = page.locator('#teams')
  for (const name of ['SCSF Ice Theatre', 'Tremors']) {
    const heading = teams.getByRole('heading', {name: new RegExp(`^${name}`)})
    await expect(heading).toBeVisible()
    const header = heading.locator('..')
    await expect(header).toHaveCSS('background-image', /linear-gradient/)
    await expect.poll(() => header.locator('img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  }
  // Playwright scrolls to capture the whole section. Keep sticky chrome out of
  // this crop. The shared header and both menus have their own screenshots.
  await expect(teams).toHaveScreenshot('teams-preview.png', {
    stylePath: 'visual-tests/fixtures/team-screenshot.css',
  })
})

test('mobile hamburger, submenus, and navigation', async ({page}, {project}) => {
  test.skip(project.name !== 'mobile')
  await page.goto('/')

  const toggle = page.getByRole('button', {name: 'Toggle menu', exact: true})
  const nav = page.getByRole('navigation', {name: 'Mobile navigation'})
  await expect(toggle).toBeVisible()
  await expect(nav).toBeHidden()
  await toggle.tap()
  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
  await expect(nav).toBeVisible()

  const frame = await nav.boundingBox()
  const header = await page.getByRole('banner').boundingBox()
  expect(frame?.x).toBe(0)
  expect(frame?.width).toBe(page.viewportSize()?.width)
  expect(frame?.y).toBeCloseTo((header?.y ?? 0) + (header?.height ?? 0))

  await expect(nav.getByRole('link', {name: 'Programs', exact: true})).toHaveAttribute('href', '/programs')
  const submenu = nav.getByRole('button', {name: 'Programs submenu'})
  await submenu.tap()
  await expect(submenu).toHaveAttribute('aria-expanded', 'true')
  const tests = nav.getByRole('link', {name: 'Tests Passed'})
  await expect(tests).toBeVisible()
  await expect(page).toHaveScreenshot('mobile-menu.png')
  await tests.tap()
  await expect(page).toHaveURL(/\/tests-passed$/)
  await expect(nav).toBeHidden()
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')

  await toggle.tap()
  await page.keyboard.press('Escape')
  await expect(nav).toBeHidden()
  await expect(toggle).toBeFocused()

  await toggle.tap()
  await nav.getByRole('link', {name: 'About', exact: true}).tap()
  await expect(page).toHaveURL(/\/about$/)
  await expect(nav).toBeHidden()
})

test('mobile menu stays on screen on a narrow viewport', async ({page}, {project}) => {
  test.skip(project.name !== 'mobile')
  await page.setViewportSize({width: 320, height: 300})
  await page.goto('/programs')
  await page.getByRole('button', {name: 'Toggle menu'}).tap()

  const nav = page.getByRole('navigation', {name: 'Mobile navigation'})
  await nav.getByRole('button', {name: 'Programs submenu'}).tap()
  const box = await nav.boundingBox()
  expect(box?.x).toBe(0)
  expect(box?.width).toBe(320)
  expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(300)
  await nav.getByRole('link', {name: 'Donate', exact: true}).tap()
  await expect(page).toHaveURL(/\/donate$/)
})

test('shared header and footer', async ({page}) => {
  await page.goto('/')
  const header = page.getByRole('banner')
  const footer = page.getByRole('contentinfo')
  await expect(header).toHaveScreenshot('header.png')
  await expect(footer).toHaveScreenshot('footer.png', {mask: [footer.getByText(/^© /)]})
})

test('desktop navigation exposes submenus to the keyboard', async ({page}, {project}) => {
  test.skip(project.name !== 'desktop')
  await page.goto('/')
  const nav = page.getByRole('navigation', {name: 'Main navigation'})
  await expect(page.getByRole('button', {name: 'Toggle menu', exact: true})).toBeHidden()
  const programs = nav.getByRole('link', {name: 'Programs', exact: true})
  await programs.focus()
  await expect(nav.getByRole('link', {name: 'Tests Passed'})).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(1281)
  await expect(page).toHaveScreenshot('desktop-menu.png')
})
