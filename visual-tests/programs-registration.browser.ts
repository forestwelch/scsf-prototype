import {expect, test} from '@playwright/test'

test('Programs competition registration uses EMS and preserves EntryEeze destinations elsewhere', async ({page}) => {
  await page.goto('/programs#competitions')
  const competition = page.getByRole('link', {name: /EntryEeze — Competition Registration/})
  await expect(competition).toHaveAttribute('href', 'https://ems.example.test/registration')
  await expect(page.getByRole('link', {name: 'SCSF EntryEeze Portal'})).toHaveAttribute('href', 'https://entryeeze.example.test/club')

  await page.goto('/resources')
  await expect(page.getByRole('link', {name: /EntryEeze/i}).first()).toHaveAttribute('href', 'https://entryeeze.example.test/club')
})
