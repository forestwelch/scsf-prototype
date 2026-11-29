import type {Page} from '@playwright/test'
import {getEditorialCopyDefaults} from '../lib/page-editorial-copy'
import {expect, test} from './fixtures/browser'

const copy = getEditorialCopyDefaults('/events')
const viewports = [
  {width: 375, height: 812},
  {width: 768, height: 1024},
  {width: 1440, height: 900},
]
const testSessionTitle = 'Spring test session'
const galaTitle = 'Club skating showcase'
const pastCompetitionTitle = 'Skate San Francisco 2025'
const pastCompetitionLocation = 'Yerba Buena Ice Skating Center, 750 Folsom St., San Francisco, CA'

const clamp = (value: number) => Math.min(1, Math.max(0, value))

// Chromium serializes Tailwind 4 palette colors as CSS lab() (D50). Convert
// either that or rgb() to linear-light channels so the ratio is measurable.
function linearChannels(value: string): readonly [number, number, number] {
  const rgb = value.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/)
  if (rgb) {
    const channel = (raw: number) => {
      const ratio = raw / 255
      return ratio <= 0.04045 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4
    }
    return [channel(Number(rgb[1])), channel(Number(rgb[2])), channel(Number(rgb[3]))]
  }

  const lab = value.match(/lab\(([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)/)
  if (lab) {
    const [lightness, a, b] = [Number(lab[1]), Number(lab[2]), Number(lab[3])]
    const epsilon = 216 / 24389
    const kappa = 24389 / 27
    const fy = (lightness + 16) / 116
    const fx = fy + a / 500
    const fz = fy - b / 200
    const x = (fx ** 3 > epsilon ? fx ** 3 : (116 * fx - 16) / kappa) * 0.96422
    const y = lightness > kappa * epsilon ? fy ** 3 : lightness / kappa
    const z = (fz ** 3 > epsilon ? fz ** 3 : (116 * fz - 16) / kappa) * 0.82521
    return [
      clamp(3.1338561 * x - 1.6168667 * y - 0.4906146 * z),
      clamp(-0.9787684 * x + 1.9161415 * y + 0.033454 * z),
      clamp(0.0719453 * x - 0.2289914 * y + 1.4052427 * z),
    ]
  }

  throw new Error(`Unreadable color: ${value}`)
}

function relativeLuminance(color: string) {
  const [red, green, blue] = linearChannels(color)
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}

function contrastRatio(foreground: string, background: string) {
  const light = relativeLuminance(foreground)
  const dark = relativeLuminance(background)
  return (Math.max(light, dark) + 0.05) / (Math.min(light, dark) + 0.05)
}

async function expectNoHorizontalOverflow(page: Page, state: string) {
  const {scrollWidth, clientWidth} = await page.locator('html').evaluate((html) => ({
    scrollWidth: html.scrollWidth,
    clientWidth: html.clientWidth,
  }))
  expect(scrollWidth, `Document width at ${state}`).toBeLessThanOrEqual(clientWidth + 1)
}

for (const viewport of viewports) {
  test(`shared event type view at ${viewport.width}×${viewport.height}`, async ({page}, {project}) => {
    test.skip(project.name !== (viewport.width < 1024 ? 'mobile' : 'desktop'))
    await page.setViewportSize(viewport)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))

    await page.goto('/events?type=testSession')
    const filter = page.getByRole('navigation', {name: 'Filter events by type'})
    await expect(filter.getByRole('link', {name: 'Test Session'})).toHaveAttribute('aria-current', 'true')
    await expect(filter.getByRole('link', {name: 'All Events'})).not.toHaveAttribute('aria-current', 'true')
    await expect(filter.getByRole('link', {name: 'Annual Gala'})).toBeVisible()
    await expect(filter.getByRole('link', {name: 'Competition'})).toBeVisible()

    const upcoming = page.getByRole('region', {name: copy.eventsUpcomingEvents})
    await expect(upcoming.getByRole('heading', {name: testSessionTitle})).toBeVisible()
    await expect(page.getByText(galaTitle)).toHaveCount(0)
    await expect(page.locator('#past-events').getByRole('heading', {name: 'Fall test session'})).toBeVisible()
    await expectNoHorizontalOverflow(page, `Shared test session view at ${viewport.width}`)

    await page.reload()
    await expect(page).toHaveURL(/\/events\?type=testSession$/)
    await expect(upcoming.getByRole('heading', {name: testSessionTitle})).toBeVisible()
    await expect(filter.getByRole('link', {name: 'Test Session'})).toHaveAttribute('aria-current', 'true')
    expect(errors).toEqual([])
  })

  test(`filter links keep Back and history intact at ${viewport.width}×${viewport.height}`, async ({page}, {project}) => {
    test.skip(project.name !== (viewport.width < 1024 ? 'mobile' : 'desktop'))
    await page.setViewportSize(viewport)
    const upcoming = page.getByRole('region', {name: copy.eventsUpcomingEvents})

    await page.goto('/events')
    await expect(upcoming.getByRole('heading', {name: galaTitle})).toBeVisible()
    await page.getByRole('navigation', {name: 'Filter events by type'}).getByRole('link', {name: 'Test Session'}).click()
    await expect(page).toHaveURL(/\/events\?type=testSession$/)
    await expect(upcoming.getByRole('heading', {name: testSessionTitle})).toBeVisible()

    await page.goBack()
    await expect(page).toHaveURL(/\/events$/)
    await expect(upcoming.getByRole('heading', {name: galaTitle})).toBeVisible()
    await expect(page.getByRole('navigation', {name: 'Filter events by type'}).getByRole('link', {name: 'All Events'}))
      .toHaveAttribute('aria-current', 'true')
    await expectNoHorizontalOverflow(page, `Unfiltered events after Back at ${viewport.width}`)
  })

  test(`empty type view keeps the empty message and a way back at ${viewport.width}×${viewport.height}`, async ({page}, {project}) => {
    test.skip(project.name !== (viewport.width < 1024 ? 'mobile' : 'desktop'))
    await page.setViewportSize(viewport)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))

    await page.goto('/events?type=competition')
    const upcoming = page.getByRole('region', {name: copy.eventsUpcomingEvents})
    await expect(upcoming.getByText(copy.eventsNoUpcomingEventsScheduled)).toBeVisible()
    await expect(upcoming.getByText(copy.eventsCheckBackSoonEventsAre)).toBeVisible()
    await expect(upcoming.getByRole('link', {name: 'All Events'})).toHaveAttribute('href', '/events')
    await expect(upcoming.getByRole('link', {name: 'Past Events'})).toHaveAttribute('href', '#past-events')

    const past = page.locator('#past-events')
    await expect(past.getByRole('heading', {name: pastCompetitionTitle})).toBeVisible()
    await expect(past.getByRole('heading', {name: 'Fall test session'})).toHaveCount(0)

    await upcoming.getByRole('link', {name: 'Past Events'}).click()
    await expect(page).toHaveURL(/\/events\?type=competition#past-events$/)
    await expect(past.getByRole('heading', {name: copy.eventsPastEvents})).toBeInViewport()
    const headerBottom = await page.locator('header').first().evaluate((header) => header.getBoundingClientRect().bottom)
    const pastTop = await past.evaluate((section) => section.getBoundingClientRect().top)
    expect(pastTop).toBeGreaterThanOrEqual(headerBottom)
    await expectNoHorizontalOverflow(page, `Empty competition view at ${viewport.width}`)

    await page.goto('/events?type=other')
    await expect(upcoming.getByText(copy.eventsNoUpcomingEventsScheduled)).toBeVisible()
    await expect(upcoming.getByRole('link', {name: 'All Events'})).toBeVisible()
    await expect(upcoming.getByRole('link', {name: 'Past Events'})).toHaveCount(0)
    await expect(page.locator('#past-events')).toHaveCount(0)
    await upcoming.getByRole('link', {name: 'All Events'}).click()
    await expect(page).toHaveURL(/\/events$/)
    await expect(page.getByRole('region', {name: copy.eventsUpcomingEvents}).getByRole('heading', {name: galaTitle}))
      .toBeVisible()
    expect(errors).toEqual([])
  })

  test(`past events link to their detail page with readable location at ${viewport.width}×${viewport.height}`, async ({page}, {project}) => {
    test.skip(project.name !== (viewport.width < 1024 ? 'mobile' : 'desktop'))
    await page.setViewportSize(viewport)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))

    await page.goto('/events')
    const past = page.locator('#past-events')
    const location = past.getByText(pastCompetitionLocation, {exact: true})
    await expect(location).toBeVisible()
    const colors = await location.evaluate((element) => {
      let node: Element | null = element
      let background = 'rgba(0, 0, 0, 0)'
      while (node) {
        const value = getComputedStyle(node).backgroundColor
        if (value !== 'rgba(0, 0, 0, 0)' && value !== 'transparent') {
          background = value
          break
        }
        node = node.parentElement
      }
      return {foreground: getComputedStyle(element).color, background}
    })
    expect(contrastRatio(colors.foreground, colors.background)).toBeGreaterThanOrEqual(4.5)

    const detailLink = past.getByRole('link', {name: new RegExp(pastCompetitionTitle)})
    await expect(detailLink).toHaveAttribute('href', '/events/skate-san-francisco-2025')
    await expect(detailLink).toContainText(pastCompetitionLocation)
    await detailLink.click()
    await expect(page).toHaveURL(/\/events\/skate-san-francisco-2025$/)
    await expect(page.getByRole('heading', {name: pastCompetitionTitle})).toBeVisible()
    await expectNoHorizontalOverflow(page, `Past event detail at ${viewport.width}`)
    expect(errors).toEqual([])
  })
}

test('the Programs test-session link still reaches the events page', async ({page}, {project}) => {
  test.skip(project.name !== 'desktop')
  await page.goto('/programs#tests')
  const link = page.getByRole('link', {name: 'View Upcoming Test Sessions'})
  await expect(link).toHaveAttribute('href', '/events')
  await link.click()
  await expect(page).toHaveURL(/\/events$/)
  await expect(page.getByRole('navigation', {name: 'Filter events by type'})).toBeVisible()
})
