import {expect, test} from '@playwright/test'
import {formatDate, getYear} from '../app/announcements/AnnouncementsList'

test.describe('announcements list', () => {
  test('formats dates at the UTC year boundary', () => {
    const boundaryDates = [
      {date: '2025-01-01T00:30:00Z', formatted: 'Jan 1', year: '2025'},
      {date: '2024-12-31T23:30:00Z', formatted: 'Dec 31', year: '2024'},
    ]

    for (const fixture of boundaryDates) {
      expect(formatDate(fixture.date)).toBe(fixture.formatted)
      expect(getYear(fixture.date, 'Undated')).toBe(fixture.year)
    }
  })

  test('keeps long titles, excerpts, and search controls within the viewport', async ({page}) => {
    for (const viewport of [
      {width: 375, height: 812},
      {width: 768, height: 1024},
      {width: 1440, height: 900},
    ]) {
      await page.setViewportSize(viewport)
      await page.goto('/announcements')

      const renderedTitle = page.locator('h3').first()
      await expect(renderedTitle).toBeVisible()
      await renderedTitle.evaluate((element) => {
        element.textContent = 'USFS Graduating Seniors Program'
      })
      const title = page.getByRole('heading', {name: 'USFS Graduating Seniors Program'})
      await expect(title).toBeVisible()
      await expect(title).toHaveCSS('white-space', 'normal')
      await expect(title).not.toHaveCSS('text-overflow', 'ellipsis')

      const row = title.locator('xpath=ancestor::a[1]')
      const excerpt = row.locator('p')
      await excerpt.evaluate((element) => {
        element.textContent = 'The rink has reopened and skaters can check the session calendar for the latest schedule. '.repeat(5)
      })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width + 1)
      expect(await excerpt.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true)

      const date = row.locator('span').first()
      const titleBox = await title.boundingBox()
      const dateBox = await date.boundingBox()
      expect(titleBox).not.toBeNull()
      expect(dateBox).not.toBeNull()
      if (viewport.width === 375) {
        expect(dateBox!.y).toBeGreaterThan(titleBox!.y + titleBox!.height - 1)
      }

      const search = page.getByRole('searchbox', {name: 'Search announcements…'})
      await expect(search).toBeVisible()
      await search.fill('Club')
      await expect(page.getByRole('status')).toContainText('1')

      const clear = page.getByRole('button', {name: 'Clear search'})
      await expect(clear).toBeVisible()
      const clearBox = await clear.boundingBox()
      expect(clearBox?.width).toBeGreaterThanOrEqual(44)
      expect(clearBox?.height).toBeGreaterThanOrEqual(44)
      await clear.focus()
      await expect(clear).toBeFocused()
      await clear.click()
      await expect(search).toHaveValue('')
      await expect(search).toBeFocused()
    }
  })

  test('keeps published dates and year groups consistent across timezones', async ({browser}) => {
    let expected: {years: string[]; dates: string[]} | undefined

    for (const timezoneId of ['UTC', 'America/Los_Angeles', 'Asia/Tokyo']) {
      const context = await browser.newContext({timezoneId})
      const page = await context.newPage()

      await page.goto('/announcements')
      for (const viewport of [
        {width: 375, height: 812},
        {width: 768, height: 1024},
        {width: 1440, height: 900},
      ]) {
        await page.setViewportSize(viewport)
        const rendered = {
          years: await page.locator('main h2').allTextContents(),
          dates: await page.locator('main a > span').allTextContents(),
        }

        if (expected) {
          expect(rendered, `timezone ${timezoneId} at ${viewport.width}px`).toEqual(expected)
        } else {
          expected = rendered
        }
      }

      await context.close()
    }
  })
})
