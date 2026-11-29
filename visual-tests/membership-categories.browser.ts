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

    if (viewport.width < 768) {
      const columns = await grid.evaluate((element) =>
        getComputedStyle(element).gridTemplateColumns.split(' ').filter(Boolean).length,
      )
      expect(columns).toBe(2)
    }

    const cards = grid.locator(':scope > li > details')
    expect(await cards.count()).toBeGreaterThan(0)

    const first = cards.first()
    await expect(first.getByRole('heading')).toBeVisible()
    await expect(first.locator('summary')).toContainText('$')
    await expect(first.locator(':scope > ul')).toBeHidden()

    if ((await cards.count()) > 1) {
      const second = cards.nth(1)
      await expect(second.getByRole('heading')).toBeVisible()
      await expect(second.locator('summary')).toContainText('$')

      const firstBox = await first.boundingBox()
      const secondBox = await second.boundingBox()
      expect(firstBox).not.toBeNull()
      expect(secondBox).not.toBeNull()
      expect(firstBox!.x + firstBox!.width).toBeLessThanOrEqual(viewport.width + 1)
      expect(secondBox!.x + secondBox!.width).toBeLessThanOrEqual(viewport.width + 1)
      if (viewport.width < 768) {
        expect(secondBox!.y).toBeCloseTo(firstBox!.y, 0)
        expect(secondBox!.x).toBeGreaterThan(firstBox!.x)
      }
    }

    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(scrollWidth).toBeLessThanOrEqual(viewport.width + 1)
  }
})

test('keyboard disclosure reveals the existing benefits', async ({page}) => {
  await page.setViewportSize({width: 375, height: 812})
  await page.goto('/membership')

  const card = page.locator('#membership-category-membership')
  await expect(card).toBeVisible()
  await expect(card).not.toHaveAttribute('open', '')
  const benefits = card.locator(':scope > ul')
  await expect(benefits).toBeHidden()

  await card.locator('summary').focus()
  await page.keyboard.press('Enter')

  await expect(card).toHaveAttribute('open', '')
  await expect(benefits).toBeVisible()
  await expect(benefits.getByText('Club events')).toBeVisible()
})
