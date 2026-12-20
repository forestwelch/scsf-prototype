import {expect, test} from '@playwright/test'
import {siteSettingsDefaults} from '../lib/site-settings-defaults'

test('Programs competition registration uses EMS and preserves EntryEeze destinations elsewhere', async ({page}) => {
  const {emsUrl, entryEezeUrl} = siteSettingsDefaults
  expect(emsUrl).toBe('https://m.usfigureskating.org/ems')

  await page.goto('/programs#competitions')
  const competition = page.getByRole('link', {name: /EMS — Competition Registration/})
  await expect(competition).toHaveAttribute('href', emsUrl)
  await expect(page.getByRole('link', {name: 'SCSF EntryEeze Portal'})).toHaveAttribute('href', entryEezeUrl)

  await page.goto('/resources')
  await expect(page.getByRole('link', {name: /EntryEeze/i}).first()).toHaveAttribute('href', entryEezeUrl)
})
