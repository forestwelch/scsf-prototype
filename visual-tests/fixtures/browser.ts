import {test as base} from '@playwright/test'

export const test = base.extend({
  page: async ({page, baseURL}, runWithPage, testInfo) => {
    // Normalize desktop screenshot widths before first paint; leave smoke native.
    if (testInfo.project.name === 'desktop') {
      await page.addInitScript(() => {
        const sheet = new CSSStyleSheet()
        sheet.replaceSync('html { scrollbar-width: none; }')
        document.adoptedStyleSheets.push(sheet)
      })
    }
    // Freeze third-party embeds and browser requests. No live CMS access is needed.
    await page.route('**/*', (route) => {
      const url = new URL(route.request().url())
      if (url.origin === baseURL) return route.continue()
      return route.fulfill({status: 200, contentType: 'text/html', body: '<!doctype html><title>External content</title>'})
    })
    await runWithPage(page)
  },
})

export {expect} from '@playwright/test'
