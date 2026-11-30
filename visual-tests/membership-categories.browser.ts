import {expect, test} from '@playwright/test'

const viewports = [
  {name: 'phone', width: 375, height: 812},
  {name: 'tablet', width: 768, height: 1024},
  {name: 'desktop', width: 1440, height: 900},
] as const

test.beforeEach(async ({page, baseURL}) => {
  await page.route('**/*', (route) => {
    const url = new URL(route.request().url())
    if (url.origin === baseURL) return route.continue()
    return route.fulfill({status: 200, contentType: 'text/html', body: '<!doctype html><title>External content</title>'})
  })
})

test('categories stay reachable and comparable across screen sizes', async ({page}) => {
  for (const viewport of viewports) {
    await page.setViewportSize({width: viewport.width, height: viewport.height})
    await page.goto('/membership')

    const categoriesLink = page.getByRole('link', {name: 'View Membership Categories'})
    await expect(categoriesLink).toHaveAttribute('href', '#categories')
    await expect(page.getByRole('main').getByRole('link').first()).toHaveText('View Membership Categories')

    const section = page.locator('#categories')
    await expect(section).toBeVisible()
    const grid = section.locator(':scope > ul')
    await expect(grid).toBeVisible()

    const cards = grid.locator(':scope > li')
    expect(await cards.count()).toBeGreaterThan(0)

    const first = cards.first()
    await expect(first.getByRole('heading')).toBeVisible()
    await expect(first).toContainText('$')
    await expect(first.locator('ul')).toBeVisible()

    if ((await cards.count()) > 1) {
      const second = cards.nth(1)
      await expect(second.getByRole('heading')).toBeVisible()
      await expect(second).toContainText('$')
      await expect(second.locator('ul')).toBeVisible()
    }

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(viewport.width + 1)
  }

  await page.setViewportSize({width: 320, height: 812})
  await page.goto('/membership')
  await page.evaluate(() => { document.documentElement.style.fontSize = '200%' })
  await expect.poll(() => page.locator('#categories > ul').evaluate((grid) =>
    grid.scrollWidth <= grid.clientWidth && [...grid.children].every((card) => (card as HTMLElement).scrollWidth <= card.clientWidth),
  )).toBeTruthy()
})

test('category anchors clear the sticky header', async ({page}) => {
  await page.goto('/membership')

  const card = page.locator('#membership-category-membership')
  await expect(card).toBeVisible()
  await expect(card.getByRole('heading')).toBeVisible()

  const scrollMarginTop = await card.evaluate((element) => getComputedStyle(element).scrollMarginTop)
  expect(Number.parseFloat(scrollMarginTop)).toBeGreaterThan(0)

  await page.goto('/membership#membership-category-membership')
  await expect(page).toHaveURL(/#membership-category-membership$/)
  const headerHeight = await page.locator('header').first().evaluate((element) => element.getBoundingClientRect().height)
  const cardTop = await card.evaluate((element) => element.getBoundingClientRect().top)
  expect(cardTop).toBeGreaterThanOrEqual(headerHeight - 1)
})

test('benefits are shown inline without expanding the card', async ({page}) => {
  await page.goto('/membership')

  const section = page.locator('#categories')
  const grid = section.locator(':scope > ul')
  const cards = grid.locator(':scope > li')
  const count = await cards.count()
  expect(count).toBeGreaterThan(0)

  // At least one card has visible benefits inline.
  let foundBenefits = false
  for (let i = 0; i < count; i += 1) {
    const card = cards.nth(i)
    const benefits = card.locator('ul').first()
    await expect(benefits).toBeVisible()
    const hasFeatures = (await benefits.locator('li').count()) > 0
    if (hasFeatures) {
      foundBenefits = true
      break
    }
  }
  expect(foundBenefits).toBeTruthy()
})

test('categories with no benefits show gracefully', async ({page}) => {
  await page.goto('/membership')

  const section = page.locator('#categories')
  const grid = section.locator(':scope > ul')
  const cards = grid.locator(':scope > li')
  const count = await cards.count()
  expect(count).toBeGreaterThan(0)

  for (let index = 0; index < count; index += 1) {
    const card = cards.nth(index)
    const benefits = card.locator('ul').first()
    await expect(benefits).toBeVisible()
    const hasFeatures = (await benefits.locator('li').count()) > 0
    if (!hasFeatures) await expect(benefits).toBeEmpty()
  }

  await expect(page.getByText('No additional benefits listed', {exact: true})).toHaveCount(0)
})
