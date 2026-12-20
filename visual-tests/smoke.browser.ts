import type {Page} from '@playwright/test'
import {expect, test} from './fixtures/browser'

async function expectNoHorizontalOverflow(page: Page, state: string) {
  const {scrollWidth, clientWidth} = await page.locator('html').evaluate((html) => ({
    scrollWidth: html.scrollWidth,
    clientWidth: html.clientWidth,
  }))
  expect(scrollWidth, `Document width at ${state}`).toBeLessThanOrEqual(clientWidth + 1)
}

test('public navigation and FAQ work without overflow or browser errors', async ({page, isMobile}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })

  expect((await page.goto('/'))?.status()).toBe(200)
  const spotlight = page.getByRole('region', {name: 'Hero image carousel'})
  await expect(spotlight.getByRole('heading', {name: 'Skate with us', exact: true})).toBeVisible()
  const controls = spotlight.getByRole('button', {name: /previous slide|next slide|go to slide/i})
  await expect(controls).toHaveCount(process.env.SCSF_SMOKE_ONLY === '1' ? 0 : 4)
  await expect(page.getByRole('navigation', {name: 'Club editors', includeHidden: true})).toHaveCount(0)
  await expect(page.getByRole('heading', {name: 'Quick Links', exact: true})).toHaveCount(1)
  const footerNav = page.getByRole('contentinfo').getByRole('navigation', {name: 'Quick Links'})
  await expect(footerNav.getByRole('link', {name: 'FAQs'})).toHaveAttribute('href', '/faqs')
  await expectNoHorizontalOverflow(page, 'Home')

  const toggle = page.getByRole('button', {name: 'Toggle menu', exact: true})
  if (isMobile) {
    const nav = page.getByRole('navigation', {name: 'Mobile navigation'})
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(nav).toBeHidden()
    await toggle.tap()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    const submenu = nav.getByRole('button', {name: 'Programs submenu'})
    await submenu.tap()
    await expect(submenu).toHaveAttribute('aria-expanded', 'true')
    await expect(nav.getByRole('link', {name: 'Tests Passed'})).toBeVisible()
    await expectNoHorizontalOverflow(page, 'Home with the mobile submenu open')

    await page.keyboard.press('Escape')
    await expect(nav).toBeHidden()
    await expect(toggle).toBeFocused()

    await toggle.tap()
    await nav.getByRole('link', {name: 'Membership', exact: true}).tap()
    await expect(nav).toBeHidden()
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  } else {
    const nav = page.getByRole('navigation', {name: 'Main navigation'})
    await expect(toggle).toBeHidden()
    await nav.getByRole('link', {name: 'Programs', exact: true}).focus()
    await expect(nav.getByRole('link', {name: 'Tests Passed'})).toBeVisible()
    await expectNoHorizontalOverflow(page, 'Home with the desktop submenu open')
    await nav.getByRole('link', {name: 'Membership', exact: true}).click()
  }

  await expect(page).toHaveURL(/\/membership$/)
  await expect(page.getByRole('heading', {name: 'Full membership'})).toBeVisible()
  await expectNoHorizontalOverflow(page, 'Membership')

  expect((await page.goto('/faqs'))?.status()).toBe(200)
  const question = page.getByRole('button', {name: 'How do I join?'})
  const answer = page.getByText('Visit the membership page to get started.', {exact: true})
  await expect(answer).toBeHidden()
  await question.press('Enter')
  await expect(answer).toBeVisible()
  await expectNoHorizontalOverflow(page, 'FAQs with an answer open')
  await question.press('Space')
  await expect(answer).toBeHidden()

  expect(errors, 'Browser console errors and uncaught exceptions').toEqual([])
})
