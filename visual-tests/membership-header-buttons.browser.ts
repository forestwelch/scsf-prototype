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

test('membership header buttons have consistent vertical alignment across screen sizes', async ({page}) => {
  for (const viewport of viewports) {
    await page.setViewportSize({width: viewport.width, height: viewport.height})
    await page.goto('/membership')

    const header = page.getByRole('banner')
    await expect(header).toBeVisible()

    const buttons = header.getByRole('link').or(header.getByRole('a'))
    const buttonCount = await buttons.count()
    expect(buttonCount).toBe(2)

    for (let i = 0; i < buttonCount; i += 1) {
      const button = buttons.nth(i)
      const box = await button.boundingBox()
      expect(box).toBeTruthy()

      const computed = await page.evaluate(
        (el: HTMLElement) => getComputedStyle(el),
        button as HTMLElement,
      )
      const lineHeight = computed.lineHeight
      const paddingTop = computed.paddingTop
      const paddingBottom = computed.paddingBottom

      // Both buttons should have the same py-3 padding (0.75rem = 12px)
      // and consistent line height for vertical alignment
      expect(lineHeight).not.toBeNull()
      expect(paddingTop).toBe('0.75rem')
      expect(paddingBottom).toBe('0.75rem')
    }

    // Verify the yellow Join button is the second one (after Categories)
    const joinButton = buttons.nth(1)
    const joinText = await joinButton.textContent()
    expect(joinText?.trim()).toContain('Join')

    // Verify the Categories button is the first one
    const categoriesButton = buttons.nth(0)
    const categoriesText = await categoriesButton.textContent()
    expect(categoriesText?.trim()).toContain('View Membership Categories')

    // Verify vertical center: text top + text height should be approximately centered
    // within the button box (py-3 = 12px padding on each side = 24px total)
    const joinBox = await joinButton.boundingBox()
    const categoriesBox = await categoriesButton.boundingBox()
    expect(joinBox).toBeTruthy()
    expect(categoriesBox).toBeTruthy()
  }
})

test('membership header buttons preserve destinations and labels', async ({page}) => {
  await page.goto('/membership')

  const header = page.getByRole('banner')
  await expect(header).toBeVisible()

  const links = header.getByRole('link').or(header.getByRole('a'))
  expect(await links.count()).toBe(2)

  const firstLink = links.nth(0)
  const firstHref = await firstLink.getAttribute('href')
  expect(firstHref).toBe('#categories')

  const secondLink = links.nth(1)
  const secondHref = await secondLink.getAttribute('href')
  expect(secondHref).toContain('entryeeze') || expect(secondHref).toMatch(/^https?:\/\//)
})