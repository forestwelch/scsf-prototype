import {test as base} from '@playwright/test'

export const test = base.extend({
  page: async ({page, baseURL}, runWithPage) => {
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
