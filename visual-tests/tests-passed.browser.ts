import {expect, test} from './fixtures/browser'
import type {Locator} from '@playwright/test'

async function contrast(locator: Locator) {
  return locator.evaluate((element) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d')!
    const parse = (color: string) => {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      const [r, g, b, alpha] = context.getImageData(0, 0, 1, 1).data
      return [r, g, b, alpha / 255]
    }
    const blend = (front: number[], back: number[]) => {
      const alpha = front[3] ?? 1
      return front.slice(0, 3).map((channel, i) => channel * alpha + back[i] * (1 - alpha))
    }
    let background = [255, 255, 255]
    const ancestors: Element[] = []
    for (let node: Element | null = element; node; node = node.parentElement) ancestors.unshift(node)
    for (const node of ancestors) background = blend(parse(getComputedStyle(node).backgroundColor), background)
    const foreground = blend(parse(getComputedStyle(element).color), background)
    const luminance = (rgb: number[]) => {
      const [r, g, b] = rgb.map((v) => {
        const c = v / 255
        return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
    return (values[0] + 0.05) / (values[1] + 0.05)
  })
}

for (const width of [375, 768, 1440]) {
  test(`filters and metadata at ${width}px`, async ({page}, {project}) => {
    test.skip(project.name !== 'desktop')
    await page.setViewportSize({width, height: 900})
    await page.goto('/tests-passed')
    const records = page.locator('#test-records')
    const year = records.getByRole('button', {name: '2025'})
    const all = records.getByRole('button', {name: /^All/})
    const skills = records.getByRole('button', {name: /^Skating Skills/})
    const dance = records.getByRole('button', {name: /^Dance/})
    await expect(year).toHaveAttribute('aria-pressed', 'true')
    await expect(all).toHaveAttribute('aria-pressed', 'true')
    await expect(dance).toHaveAttribute('aria-pressed', 'false')
    const previousYear = records.getByRole('button', {name: '2024'})
    await previousYear.focus()
    await page.keyboard.press('Enter')
    await expect(previousYear).toHaveAttribute('aria-pressed', 'true')
    await expect(year).toHaveAttribute('aria-pressed', 'false')
    await expect(records.getByText('Previous Skater')).toBeVisible()
    await year.focus()
    await page.keyboard.press('Space')
    await expect(year).toHaveAttribute('aria-pressed', 'true')
    await dance.focus()
    await page.keyboard.press('Enter')
    await expect(dance).toHaveAttribute('aria-pressed', 'true')
    await expect(all).toHaveAttribute('aria-pressed', 'false')
    await expect(records.getByText('Club Skater')).toBeHidden()
    await expect(records.getByText('Dance Skater')).toBeVisible()
    await skills.focus()
    await page.keyboard.press('Space')
    await expect(skills).toHaveAttribute('aria-pressed', 'true')
    await expect(dance).toHaveAttribute('aria-pressed', 'false')
    await expect(records.getByText('Club Skater')).toBeVisible()
    await all.focus()
    await page.keyboard.press('Enter')
    for (const section of await records.locator('section').all()) {
      for (const item of [section.locator('h2 + span'), section.locator('tbody tr').first().locator('td'), section.locator('tbody tr').nth(1).locator('td').last()]) {
        expect(await contrast(item)).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
}

test('filter strips remain usable at 320px with doubled text', async ({page}, {project}) => {
  test.skip(project.name !== 'desktop')
  await page.setViewportSize({width: 320, height: 812})
  await page.goto('/tests-passed')
  await page.addStyleTag({content: '#test-records button { font-size: 200% !important; }'})
  const records = page.locator('#test-records')
  const year = records.getByRole('button', {name: '2025'})
  const dance = records.getByRole('button', {name: /^Dance/})
  await dance.focus()
  await page.keyboard.press('Enter')
  await expect(dance).toHaveAttribute('aria-pressed', 'true')
  const yearBox = await year.boundingBox()
  const danceBox = await dance.boundingBox()
  expect(yearBox!.y + yearBox!.height).toBeLessThanOrEqual(danceBox!.y)
  expect(danceBox!.x).toBeGreaterThanOrEqual(0)
  expect(danceBox!.x + danceBox!.width).toBeLessThanOrEqual(320)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
})
