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

for (const viewport of viewports) {
  test(`membership header buttons remain aligned and accessible at ${viewport.name}`, async ({page}) => {
    await page.setViewportSize({width: viewport.width, height: viewport.height})
    await page.goto('/membership')

    const main = page.getByRole('main')
    const categories = main.getByRole('link', {name: 'View Membership Categories', exact: true})
    const join = main.getByRole('link', {name: 'Join / Renew on EntryEeze →', exact: true})
    await expect(categories).toHaveAttribute('href', '#categories')
    await expect(join).toHaveAttribute('href', /entryeeze/i)

    for (const button of [categories, join]) {
      await expect(button).toBeVisible()
      const spacing = await button.evaluate((element) => {
        const box = element.getBoundingClientRect()
        const range = document.createRange()
        range.selectNodeContents(element)
        const text = range.getBoundingClientRect()
        return {top: text.top - box.top, bottom: box.bottom - text.bottom}
      })
      expect(Math.abs(spacing.top - spacing.bottom)).toBeLessThanOrEqual(1)
    }

    await categories.focus()
    await expect(categories).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(join).toBeFocused()
  })
}
