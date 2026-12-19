import {expect, test} from '@playwright/test';

for (const viewport of [
  {width: 375, height: 812},
  {width: 768, height: 1024},
  {width: 1440, height: 900},
]) {
  test(`Contact form keeps entries after delivery failure at ${viewport.width}px`, async ({page}) => {
    await page.setViewportSize(viewport);
    await page.route('**/api/contact', (route) => route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({error: 'Contact delivery is not configured.'}),
    }));
    await page.goto('/contact');

    await page.getByLabel('First Name').fill('Ada');
    await page.getByLabel('Last Name').fill('Lovelace');
    await page.getByLabel('Email').fill('ada@example.org');
    await page.getByLabel('Board member or topic (optional)').fill('Membership questions');
    await page.getByLabel('Message').fill('Please tell me about membership.');
    const send = page.getByRole('button', {name: 'Send Message'});
    const form = page.locator('form');
    const height = () => form.evaluate(element => element.getBoundingClientRect().height);
    const initial = await height();
    await send.click();

    await expect(page.locator('form [role="alert"]')).toContainText("We couldn't send your message.");
    await expect(form.getByRole('alert')).toBeVisible();
    expect(await height()).toBe(initial);
    await expect(page.getByLabel('First Name')).toHaveValue('Ada');
    await expect(page.getByLabel('Last Name')).toHaveValue('Lovelace');
    await expect(page.getByLabel('Email')).toHaveValue('ada@example.org');
    await expect(page.getByLabel('Board member or topic (optional)')).toHaveValue('Membership questions');
    await expect(page.getByLabel('Message')).toHaveValue('Please tell me about membership.');
    await expect(page.getByRole('heading', {name: 'Send a Message'})).toBeVisible();
    await page.route('**/api/contact', route => route.fulfill({status: 200, json: {ok: true}}));
    await send.click();
    await expect(form.getByRole('status')).toBeVisible();
    await expect(send).toBeHidden();
    expect(await height()).toBe(initial);
  });
}
