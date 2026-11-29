import {spawn} from 'node:child_process'
import {on, once} from 'node:events'
import {writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {expect, test} from '@playwright/test'
import {createDataAttribute} from 'next-sanity'
import {aboutPageDefaults} from '../lib/about-page-defaults'
import {siteSettingsDefaults} from '../lib/site-settings-defaults'

const viewports = [
  {width: 375, height: 812},
  {width: 768, height: 1024},
  {width: 1440, height: 900},
]

for (const viewport of viewports) {
  test(`saved history chapters at ${viewport.width}×${viewport.height}`, async ({page, baseURL}, {project}) => {
    test.skip(project.name !== (viewport.width < 1024 ? 'mobile' : 'desktop'))
    await page.setViewportSize(viewport)
    await page.route('**/*', (route) => new URL(route.request().url()).origin === baseURL
      ? route.continue()
      : route.abort())
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))

    await page.goto('/about#history')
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

test('optional chapter photo keeps its credit and keyed preview marker', async ({page}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop')
  test.setTimeout(60_000)
  const id = 'about-photo-fixture'
  const key = 'sutro-baths'
  const caption = 'Photo courtesy of the club archive.'
  const alt = 'Skaters at Sutro Baths'
  const path = testInfo.outputPath('photo-fixture.json')
  await writeFile(path, JSON.stringify([
    {_id: 'siteSettings', _type: 'siteSettings', ...siteSettingsDefaults},
    {
      _id: id, _type: 'sitePage', route: '/about', title: 'About SCSF',
      aboutContactUrl: '/contact',
      aboutHistoryHeading: 'Club History',
      aboutHistorySections: [{
        _key: key, title: 'Sutro Baths', paragraphs: ['The club skated at Sutro Baths.'],
        photo: {_type: 'image', alt, caption, asset: {_type: 'reference', _ref: 'image-chapterphoto-640x480-png'}},
      }],
    },
  ]))

  // A separate dev server gives this fixture its own cache without changing shared records or screenshots.
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '--hostname', '127.0.0.1', '--port', '0'], {
    env: {
      ...process.env,
      SCSF_VISUAL_CONTENT: path,
      SCSF_VISUAL_TEST: '1',
      NEXT_PUBLIC_SANITY_PROJECT_ID: 'scsftest',
      NEXT_PUBLIC_SANITY_DATASET: 'production',
      SANITY_API_READ_TOKEN: 'visual-tests-read-token',
      NODE_OPTIONS: `${process.env.NODE_OPTIONS ?? ''} --require=${JSON.stringify(resolve('visual-tests/fixtures/sanity.cjs'))}`,
    },
    stdio: ['ignore', 'pipe', 'inherit'],
  })
  const closed = once(server, 'close')
  try {
    const output = async () => {
      let logs = ''
      for await (const [chunk] of on(server.stdout, 'data', {signal: AbortSignal.timeout(15_000)})) {
        logs += String(chunk)
        const address = logs.match(/http:\/\/127\.0\.0\.1:\d+/)?.[0]
        if (address && logs.includes('Ready')) return address
      }
      throw new Error(logs)
    }
    const origin = await Promise.race([
      output(),
      closed.then(([code]) => {throw new Error(`Photo fixture server exited with code ${code}`)}),
    ])
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url())
      if (url.origin !== origin) return route.abort()
      if (url.pathname === '/_next/image') return route.fulfill({path: 'public/images/logo.png'})
      return route.continue()
    })
    const image = page.locator('#history').getByRole('img', {name: alt})
    await page.goto(`${origin}/about#history`)
    await expect(image).toBeVisible()
    await expect(image).toHaveAttribute('alt', alt)
    await expect.poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    await expect(page.locator('#history figcaption')).toHaveText(caption)
    await expect(image).not.toHaveAttribute('data-sanity', /.+/)

    await page.goto(`${origin}/api/draft-mode/enable?sanity-preview-secret=visual-tests-preview&sanity-preview-pathname=%2Fabout&sanity-preview-perspective=drafts`)
    await expect(page.getByRole('button', {name: 'Exit preview'})).toBeVisible()
    const marker = createDataAttribute({baseUrl: '/studio', id, type: 'sitePage'})
    await expect(image).toHaveAttribute('data-sanity', marker(['aboutHistorySections', {_key: key}, 'photo']))
  } finally {
    server.kill()
    await closed
  }
})
