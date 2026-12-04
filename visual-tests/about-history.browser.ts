import {createDataAttribute, stegaClean} from 'next-sanity'
import {aboutPageDefaults} from '../lib/about-page-defaults'
import {siteSettingsDefaults} from '../lib/site-settings-defaults'
import {expect, test} from './fixtures/browser'

const viewports = [
  {width: 375, height: 812},
  {width: 768, height: 1024},
  {width: 1440, height: 900},
]

for (const viewport of viewports) {
  test(`saved history chapters at ${viewport.width}×${viewport.height}`, async ({page}, {project}) => {
    test.skip(project.name !== (viewport.width < 1024 ? 'mobile' : 'desktop'))
    await page.setViewportSize(viewport)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))

    await page.goto('/about#history')
    const mission = page.locator('#mission')
    const programs = page.locator('#programs')
    await expect(programs.getByRole('heading', {level: 2})).toHaveText(aboutPageDefaults.aboutProgramsHeading)
    await expect(programs.getByRole('heading', {level: 3})).toHaveText(
      aboutPageDefaults.aboutProgramLinks.map(({label}) => label),
    )
    await expect(programs.locator('h4, h5, h6')).toHaveCount(0)
    const missionMeasure = await mission.evaluate((element) => {
      const ruler = document.createElement('span')
      ruler.style.cssText = 'position:absolute;visibility:hidden;width:75ch'
      element.append(ruler)
      const measure = ruler.getBoundingClientRect().width
      ruler.remove()
      return {width: element.getBoundingClientRect().width, measure}
    })
    expect(missionMeasure.width).toBeLessThanOrEqual(missionMeasure.measure + 1)
    const history = page.locator('#history')
    const heading = history.getByRole('heading', {level: 2})
    await expect(heading).toHaveText(aboutPageDefaults.aboutHistoryHeading)
    await expect.poll(() => page.evaluate(() => {
      const banner = document.querySelector('header')?.getBoundingClientRect()
      const title = document.querySelector('#history h2')?.getBoundingClientRect()
      return Boolean(banner && title && title.top >= banner.bottom && title.bottom <= innerHeight)
    })).toBe(true)

    const chapters = history.locator('section')
    await expect(chapters.getByRole('heading', {level: 3})).toHaveText(
      aboutPageDefaults.aboutHistorySections.map(({title}) => title),
    )
    await expect(chapters.locator('p')).toHaveText(aboutPageDefaults.aboutHistorySections.flatMap(({paragraphs}) =>
      paragraphs.map((text) => text
        .replaceAll('{venue}', siteSettingsDefaults.venueName)
        .replaceAll('{vStreet}', siteSettingsDefaults.venueStreet)),
    ))
    await expect(history.locator('p').last()).toHaveText(aboutPageDefaults.aboutHistoryCredit)
    await expect(history.locator('figure')).toHaveCount(0)
    const {width, measure, pageWidth} = await history.evaluate((element) => {
      const ruler = document.createElement('span')
      ruler.style.cssText = 'position:absolute;visibility:hidden;width:75ch'
      element.append(ruler)
      const measure = ruler.getBoundingClientRect().width
      ruler.remove()
      return {width: element.getBoundingClientRect().width, measure, pageWidth: document.documentElement.scrollWidth}
    })
    expect(width).toBeLessThanOrEqual(measure + 1)
    expect(pageWidth).toBeLessThanOrEqual(viewport.width + 1)
    await page.getByRole('link', {name: 'Club History', exact: true}).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/about#history$/)
    await expect(heading).toBeInViewport()
    expect(errors).toEqual([])
  })
}

test('draft chapter photo keeps its credit and keyed preview marker', async ({page}, {project}) => {
  test.skip(project.name !== 'desktop')
  await page.route(
    (url) => url.pathname === '/_next/image'
      && (url.searchParams.get('url')?.includes('chapterphoto-640x480.png') ?? false),
    (route) => route.fulfill({path: 'public/images/logo.png'}),
  )

  const history = page.locator('#history')
  await page.goto('/about#history')
  await expect(history.locator('figure')).toHaveCount(0)

  await page.goto('/api/draft-mode/enable?sanity-preview-secret=visual-tests-preview&sanity-preview-pathname=%2Fabout&sanity-preview-perspective=drafts')
  await expect(page.getByRole('button', {name: 'Exit preview'})).toBeVisible()

  const image = history.getByRole('img', {name: /^Skaters at Sutro Baths/})
  await expect(image).toBeVisible()
  expect(stegaClean(await image.getAttribute('alt'))).toBe('Skaters at Sutro Baths')
  await image.scrollIntoViewIfNeeded()
  await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
  expect(stegaClean(await history.locator('figcaption').textContent())).toBe('Photo courtesy of the club archive.')
  const marker = createDataAttribute({baseUrl: '/studio', id: 'site-page-about', type: 'sitePage'})
  await expect(image).toHaveAttribute('data-sanity', marker(['aboutHistorySections', {_key: '2'}, 'photo']))
})
