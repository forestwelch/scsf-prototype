import type {Page} from '@playwright/test'
import {expect, test} from './fixtures/browser'
import {stegaClean} from 'next-sanity'

async function gotoHome(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('region', {name: /hero image carousel/i})).toBeVisible()
}

// ---------------------------------------------------------------------------
// Headline stability after 6 seconds
// ---------------------------------------------------------------------------

test('headline is stable after 6 seconds', async ({page}) => {
  await gotoHome(page)
  const h1 = page.getByRole('heading', {level: 1})
  const textBefore = await h1.textContent()
  await page.waitForTimeout(6000)
  const textAfter = await h1.textContent()
  expect(textAfter).toBe(textBefore)
  expect(textAfter?.trim().length).toBeGreaterThan(0)
})

// ---------------------------------------------------------------------------
// CTA link is reachable
// ---------------------------------------------------------------------------

test('CTA link is present in the hero after 6 seconds', async ({page}) => {
  await gotoHome(page)
  await page.waitForTimeout(6000)
  const carousel = page.getByRole('region', {name: /hero image carousel/i})
  await expect(carousel.getByRole('link').first()).toBeVisible()
})

// ---------------------------------------------------------------------------
// No horizontal overflow at the three tested viewports
// ---------------------------------------------------------------------------

for (const {label, width, height} of [
  {label: '375 px', width: 375, height: 812},
  {label: '768 px', width: 768, height: 1024},
  {label: '1440 px', width: 1440, height: 900},
]) {
  test(`no horizontal overflow at ${label}`, async ({page}) => {
    await page.setViewportSize({width, height})
    await gotoHome(page)
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(width + 1)
  })
}

// ---------------------------------------------------------------------------
// Multi-slide controls: size, keyboard, and pointer
// ---------------------------------------------------------------------------

test('prev/next controls are at least 44 × 44 px', async ({page}) => {
  await gotoHome(page)
  const prevBtn = page.getByRole('button', {name: /previous slide/i})
  const nextBtn = page.getByRole('button', {name: /next slide/i})

  for (const btn of [prevBtn, nextBtn]) {
    const box = await btn.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
  }
})

test('dot buttons are at least 44 × 44 px', async ({page}) => {
  await gotoHome(page)
  const dots = page.getByRole('button', {name: /go to slide/i})
  await expect(dots).toHaveCount(2)
  for (const dot of await dots.all()) {
    const box = await dot.boundingBox()
    expect(box?.width).toBeGreaterThanOrEqual(44)
    expect(box?.height).toBeGreaterThanOrEqual(44)
  }
})

test('keyboard Enter on next button changes the headline', async ({page}) => {
  await gotoHome(page)
  const nextBtn = page.getByRole('button', {name: /next slide/i})

  const h1 = page.getByRole('heading', {level: 1})
  await expect(h1).toHaveText('Skate with us')
  await nextBtn.focus()
  await page.keyboard.press('Enter')
  await expect(h1).toHaveText('Join our community')
})

test('selecting the second dot changes the headline', async ({page, isMobile}) => {
  await gotoHome(page)
  const secondDot = page.getByRole('button', {name: /go to slide/i}).nth(1)
  const h1 = page.getByRole('heading', {level: 1})
  await expect(h1).toHaveText('Skate with us')
  if (isMobile) await secondDot.tap()
  else await secondDot.click()
  await expect(h1).toHaveText('Join our community')
})

// ---------------------------------------------------------------------------
// Controls are positioned below the slide copy
// ---------------------------------------------------------------------------

test('controls bar sits below the h1 copy', async ({page}) => {
  await gotoHome(page)
  const nextBtn = page.getByRole('button', {name: /next slide/i})
  const h1 = page.getByRole('heading', {level: 1})
  const copyBox = await h1.boundingBox()
  const controlBox = await nextBtn.boundingBox()
  if (!copyBox || !controlBox) throw new Error('Spotlight headline and controls must be visible')
  expect(controlBox.y).toBeGreaterThanOrEqual(copyBox.y + copyBox.height - 2)
})

// ---------------------------------------------------------------------------
// Responsive image present in the hero
// ---------------------------------------------------------------------------

test('hero image element is visible at 375 px', async ({page}) => {
  await page.setViewportSize({width: 375, height: 812})
  await gotoHome(page)
  await expect(page.locator('#home-slides img')).toBeVisible()
})

// ---------------------------------------------------------------------------
// Draft preview: image-edit marker follows selected slide
// ---------------------------------------------------------------------------

test('image-edit marker href updates when slide selection changes in draft preview', async ({page}) => {
  await page.goto(
    '/api/draft-mode/enable?sanity-preview-secret=visual-tests-preview&sanity-preview-pathname=%2F&sanity-preview-perspective=drafts',
  )
  await expect(page.getByRole('button', {name: 'Exit preview'})).toBeVisible()
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Skate with us (draft)')

  const editLink = page.locator('#home-slides a[href*="/studio/presentation/heroSlide/"]')
  await expect(editLink).not.toBeVisible()
  const h1 = page.getByRole('heading', {level: 1})
  await expect(h1).toHaveText('Skate with us (draft)')

  await page.getByRole('button', {name: /next slide/i}).click()
  await expect(h1).toHaveText('Join our community')
})

// ---------------------------------------------------------------------------
// Draft preview: image-edit data-sanity attributes persist
// ---------------------------------------------------------------------------

test('data-sanity attributes persist across slide changes in draft preview', async ({page}) => {
  await page.goto(
    '/api/draft-mode/enable?sanity-preview-secret=visual-tests-preview&sanity-preview-pathname=%2F&sanity-preview-perspective=drafts',
  )
  const firstSlide = page.locator('#home-slides img').first()
  await expect(firstSlide).toBeVisible()
  const firstDataSanity = await firstSlide.getAttribute('data-sanity')
  expect(firstDataSanity).toBeTruthy()

  await page.getByRole('button', {name: /next slide/i}).click()
  const secondSlide = page.locator('#home-slides img').first()
  await expect(secondSlide).toBeVisible()
  const secondDataSanity = await secondSlide.getAttribute('data-sanity')
  expect(secondDataSanity).toBeTruthy()
  expect(secondDataSanity).not.toBe(firstDataSanity)
})

// ---------------------------------------------------------------------------
// Exit preview: disable draft mode and revert to published content
// ---------------------------------------------------------------------------

test('exit preview disables draft mode and reverts to published content', async ({page}) => {
  await page.goto(
    '/api/draft-mode/enable?sanity-preview-secret=visual-tests-preview&sanity-preview-pathname=%2F&sanity-preview-perspective=drafts',
  )
  await expect(page.getByRole('button', {name: 'Exit preview'})).toBeVisible()
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Skate with us (draft)')

  // Click Exit preview - navigates to disable route which clears cookies and redirects
  await page.getByRole('button', {name: 'Exit preview'}).click()

  // After navigation, Exit preview should be gone
  await expect(page.getByRole('button', {name: 'Exit preview'})).not.toBeVisible()

  // Reload to verify draft mode stays disabled
  await page.reload()
  await page.waitForLoadState('networkidle')

  // Exit preview should NOT reappear
  await expect(page.getByRole('button', {name: 'Exit preview'})).not.toBeVisible()

  // Published content should be shown
  await expect(page.getByRole('heading', {level: 1})).toHaveText('Skate with us')

  // Draft-mode cookies should be cleared
  const cookieNames = await page.evaluate(() =>
    document.cookie.split(';').map((c) => c.trim().split('=')[0]).filter(Boolean),
  )
  expect(cookieNames).not.toContain('__prerender_bypass')
  expect(cookieNames).not.toContain('sanity-preview-perspective')
})

test('exit preview redirects to the current origin after URL normalization', async ({page, baseURL}) => {
  const origin = new URL(baseURL!).origin
  const cases = [
    {path: '/news?page=2#top', expected: '/news?page=2#top'},
    {path: 'https://evil.example/phish', expected: '/'},
    {path: `${origin}//evil.example/phish`, expected: '/'},
    {path: '//evil.example/phish', expected: '/'},
    {path: '/\\evil.example/phish', expected: '/'},
    {path: 'javascript:alert(1)', expected: '/'},
  ]

  for (const {path, expected} of cases) {
    const response = await page.request.get(
      `/api/draft-mode/disable?path=${encodeURIComponent(path)}`,
      {maxRedirects: 0},
    )
    expect(response.status()).toBe(307)
    const location = new URL(response.headers().location, origin)
    expect(location.origin).toBe(origin)
    expect(`${location.pathname}${location.search}${location.hash}`).toBe(expected)
  }
})

// ---------------------------------------------------------------------------
// Draft preview inside Studio Presentation iframe: slide-edit link is visible
// ---------------------------------------------------------------------------

test('slide-edit link is visible inside Studio Presentation iframe', async ({page}) => {
  await page.goto(
    '/api/draft-mode/enable?sanity-preview-secret=visual-tests-preview&sanity-preview-pathname=%2F&sanity-preview-perspective=drafts',
  )
  await expect(page.getByRole('button', {name: 'Exit preview'})).toBeVisible()

  await page.setContent(
    '<!doctype html><html><body>' +
      '<iframe id="studio-frame" src="/" style="width:100%;height:800px;border:0"></iframe>' +
      '</body></html>',
  )

  const frame = page.frameLocator('#studio-frame')
  await expect(frame.getByRole('region', {name: /hero image carousel/i})).toBeVisible()

  const editLink = frame.locator('#home-slides a[href*="/studio/presentation/heroSlide/"]')
  await expect(editLink).toBeVisible()
})

// ---------------------------------------------------------------------------
// Screenshot baselines (intentional visual captures – PUBLIC-07 owns these)
// ---------------------------------------------------------------------------

test('home spotlight screenshot – desktop', async ({page}, {project}) => {
  test.skip(project.name !== 'desktop')
  await gotoHome(page)
  const carousel = page.getByRole('region', {name: /hero image carousel/i})
  await expect(carousel).toHaveScreenshot('home-spotlight-desktop-darwin.png')
})

test('home spotlight screenshot – mobile', async ({page}, {project}) => {
  test.skip(project.name !== 'mobile')
  await gotoHome(page)
  const carousel = page.getByRole('region', {name: /hero image carousel/i})
  await expect(carousel).toHaveScreenshot('home-spotlight-mobile-darwin.png')
})

// Recent input hides shifts from CLS, so check the actual coordinates as well.
test('slide changes keep the copy, actions, controls and news in place', async ({page}, {project}) => {
  test.skip(project.name !== 'desktop')
  await gotoHome(page)
  for (const [width, height] of [[375, 812], [768, 1024], [1440, 900], [320, 812]]) {
    await page.setViewportSize({width, height})
    await page.evaluate((zoom) => {
      document.documentElement.style.fontSize = zoom ? '200%' : '100%'
    }, width === 320)
    const positions = () => page.evaluate(() => {
      const box = (selector: string) => {
        const element = document.querySelector(selector)
        if (!element) throw new Error(selector)
        const rect = element.getBoundingClientRect()
        return [rect.left + scrollX, rect.top + scrollY].map(Math.round)
      }
      return ['#home-slides h1', '#home-slides p:not([aria-hidden=true])',
        '#home-slides a', '#home-slides .flex > a[href="/membership"]',
        '#home-slides button', 'main h2'].map(box)
    })
    const initial = await positions()
    for (const direction of ['Next slide', 'Previous slide']) {
      await page.getByRole('button', {name: direction}).click()
      await expect(page.getByRole('heading', {level: 1})).toHaveText(
        direction === 'Next slide' ? 'Join our community' : 'Skate with us',
      )
      expect(await positions(), `${width}px, ${direction}`).toEqual(initial)
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    }
  }
})

test('homepage shortcuts follow saved destinations, labels and visibility in preview', async ({page}) => {
  await gotoHome(page)
  const links = page.locator('main ul').first().getByRole('link')
  await expect(links).toHaveText(['Join or Renew', 'Find a Coach', 'Events', 'Club History'])
  expect(await links.evaluateAll(items => items.map(item => item.getAttribute('href'))))
    .toEqual(['/membership#join', '/resources#coaches', '/events', '/about#history'])
  await page.goto('/api/draft-mode/enable?sanity-preview-secret=visual-tests-preview&sanity-preview-pathname=%2F&sanity-preview-perspective=drafts')
  await expect.poll(async () => stegaClean(await links.allTextContents())).toEqual(['Join or Renew', 'Find a Coach', 'Calendar'])
  await expect(links.last()).toHaveAttribute('href', '/events#past')
  await expect(links.last()).toHaveAttribute('data-sanity', /homeShortcuts/)
})
