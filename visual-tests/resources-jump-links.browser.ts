import {expect, test} from '@playwright/test'

const viewports = [
  {height: 812, width: 375},
  {height: 1024, width: 768},
  {height: 900, width: 1440},
]

test('resource jump links wrap, remain reachable, and clear the sticky chrome', async ({page}, {project}) => {
  test.skip(project.name !== 'mobile')

  await page.goto('/resources')
  const navigation = page.getByRole('navigation', {name: 'Resource sections'})
  const links = navigation.getByRole('link')

  await expect(links).toHaveCount(6)

  for (const viewport of viewports) {
    await page.setViewportSize(viewport)
    await page.reload()

    await expect(navigation).toBeVisible()
    await expect(links).toHaveCount(6)

    const navigationBox = await navigation.boundingBox()
    expect(navigationBox).not.toBeNull()

    for (const link of await links.all()) {
      await expect(link).toBeVisible()
      const box = await link.boundingBox()
      expect(box).not.toBeNull()
      expect(box?.height).toBeGreaterThanOrEqual(44)
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(viewport.width)

      await link.focus()
      await expect(link).toBeFocused()
      expect(await link.evaluate((element) => getComputedStyle(element).outlineWidth)).toBe('2px')
    }

    const pageWidth = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(pageWidth).toBeLessThanOrEqual(viewport.width)

    for (const target of ['ice-time', 'jackets']) {
      await page.goto(`/resources#${target}`)
      const heading = page.locator(`#${target}`).getByRole('heading').first()
      await expect(heading).toBeVisible()

      const headingBox = await heading.boundingBox()
      const headerBox = await page.getByRole('banner').boundingBox()
      const currentNavigationBox = await navigation.boundingBox()
      expect(headingBox).not.toBeNull()
      expect(headerBox).not.toBeNull()
      expect(currentNavigationBox).not.toBeNull()
      expect(headingBox?.y).toBeGreaterThanOrEqual((currentNavigationBox?.y ?? 0) + (currentNavigationBox?.height ?? 0))
      expect(headingBox?.y).toBeGreaterThanOrEqual((headerBox?.height ?? 0) - 1)
      expect(headingBox?.y).toBeLessThan(viewport.height)
    }
  }
})
