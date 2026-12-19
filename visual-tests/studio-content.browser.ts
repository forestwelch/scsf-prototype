import {expect, test} from './fixtures/browser'

test('old announcement links open the published post', async ({page, request}) => {
  const redirect = await request.get('/club-news', {maxRedirects: 0})
  expect(redirect.status()).toBe(308)
  expect(new Set(redirect.headersArray().filter(({name}) => name.toLowerCase() === 'location').map(({value}) => value)))
    .toEqual(new Set(['/announcements/club-news']))
  await page.goto('/club-news')
  await expect(page).toHaveURL(/\/announcements\/club-news$/)
  await expect(page.getByRole('main').getByRole('heading', {name: 'Club news'})).toBeVisible()
  for (const path of ['/draft-news', '/archived-news', '/missing-page']) {
    expect((await request.get(path)).status()).toBe(404)
  }
})

test('both coach directories honor the published visibility setting', async ({page}) => {
  for (const route of ['/resources#coaches', '/scsf-coaches']) {
    await page.goto(route)
    const main = page.getByRole('main')
    await expect(main.getByText('Club Coach', {exact: true})).toBeVisible()
    await expect(main.getByText('Archived Coach')).toHaveCount(0)
  }
})

test('the hosted newsletter opens inline even when the file is an attachment', async ({page, request}) => {
  const issue = await request.get('/api/newsletter-issue')
  expect(issue.ok()).toBe(true)
  expect(issue.headers()['content-disposition']).toBeUndefined()
  expect(issue.headers()['content-security-policy']).toContain('sandbox')
  await page.goto('/the-inside-edge-newsletter-archive')
  const main = page.getByRole('main')
  await expect(main.getByRole('link', {name: 'Open the current issue'})).toHaveAttribute('href', '/api/newsletter-issue')
  await expect(main.frameLocator('iframe[src="/api/newsletter-issue"]').getByRole('heading', {name: 'Inside Edge issue'})).toBeVisible()
})

test('section order and custom content use drafts in visual editing', async ({page}) => {
  await page.goto('/api/draft-mode/enable?sanity-preview-secret=visual-tests-preview&sanity-preview-pathname=%2Fresources&sanity-preview-perspective=drafts')
  const sections = page.locator('main section[id]')
  await expect(sections.first()).toHaveAttribute('id', 'coaches')
  await expect(sections.nth(1)).toHaveAttribute('id', 'testing')
  await page.goto('/faqs')
  await expect(page.getByText('New FAQs in draft.')).toBeVisible()
  await expect(page.getByText('How do I join?')).toHaveCount(0)
})

test('signed-out visitors do not start a Studio session', async ({page}) => {
  const requests: string[] = []
  page.on('request', (request) => requests.push(request.url()))
  await page.goto('/events', {waitUntil: 'networkidle'})
  await expect(page.getByRole('link', {name: 'Edit this page'})).toHaveCount(0)
  expect(requests.some((url) => url.includes('/users/me'))).toBe(false)
})

test('public pages fit at 320 px with 200% text sizing', async ({page}) => {
  await page.setViewportSize({width: 320, height: 812})
  for (const path of ['/announcements', '/about', '/events', '/membership', '/programs', '/resources', '/tests-passed']) {
    await page.goto(path)
    const width = await page.evaluate(() => {
      document.documentElement.style.fontSize = '200%'
      return document.documentElement.scrollWidth
    })
    expect(width, path).toBeLessThanOrEqual(320)
  }
})
