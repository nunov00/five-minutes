import { expect, test } from './support/fixtures';

test.describe('anonymous feedback', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('**/api/feedback/config', (route) => route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ siteKey: 'test-site-key' }),
    }));
    await page.route('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', (route) => route.fulfill({
      status: 200,
      contentType: 'application/javascript',
      body: `let retry;window.turnstile={render:(element,options)=>{element.textContent='Verified';retry=()=>options.callback('test-token');
        window.addEventListener('expire-token',options['expired-callback']);
        window.addEventListener('refresh-token',retry);
        setTimeout(retry,0);return 'test-widget'},reset:()=>setTimeout(retry,0)};`,
    }));
  });

  test('submits a bounded anonymous message and shows private confirmation', async ({ page }) => {
    let submitted: Record<string, unknown> | undefined;
    await page.route('**/api/feedback', async (route) => {
      submitted = route.request().postDataJSON();
      await route.fulfill({ status: 201, contentType: 'application/json', body: JSON.stringify({ ok: true }) });
    });

    await page.goto('/feedback');
    await expect(page.getByRole('heading', { level: 1, name: 'Send anonymous feedback' })).toBeVisible();
    await page.getByLabel('What is this about?').selectOption('Feature');
    await page.getByLabel('Your message').fill('Please add a way to browse related topics. name@example.com');
    await page.getByRole('button', { name: 'Preview message' }).click();
    await expect(page.locator('[data-feedback-text]')).toHaveText('Please add a way to browse related topics. [email removed]');
    expect(submitted).toBeUndefined();
    const submit = page.getByRole('button', { name: 'Send feedback' });
    await expect(submit).toBeEnabled();
    await submit.click();

    await expect(page.getByRole('status')).toHaveText('Thank you. Your feedback was sent privately.');
    expect(submitted).toEqual({
      category: 'Feature',
      ref: expect.stringMatching(/^[a-f0-9-]{36}$/),
      message: 'Please add a way to browse related topics. [email removed]',
      website: '',
      turnstileToken: 'test-token',
    });
  });

  test('requires an explicit send and reuses a reference only for the same draft', async ({ page }) => {
    const refs: string[] = [];
    await page.route('**/api/feedback', async route => {
      refs.push(route.request().postDataJSON().ref);
      await route.fulfill({ json: { ok: false }, status: 502 });
    });
    await page.goto('/feedback');
    await page.getByLabel('Your message').fill('Good!');
    const next = page.getByRole('button', { name: 'Preview message' });
    const send = page.getByRole('button', { name: 'Send feedback' });
    await next.click();
    expect(refs).toEqual([]);
    await send.click();
    await expect(page.getByRole('status')).toContainText('Delivery unconfirmed');
    await page.getByRole('button', { name: 'Edit message' }).click();
    await page.getByLabel('Your message').fill('Different preview.');
    await next.click();
    await page.getByRole('button', { name: 'Edit message' }).click();
    await page.getByLabel('Your message').fill('Good!');
    await next.click();
    await send.click();
    await expect(send).toBeEnabled();
    expect(refs).toHaveLength(2);
    expect(refs[0]).toBe(refs[1]);
    await page.getByRole('button', { name: 'Edit message' }).click();
    await page.getByLabel('Your message').fill('Loved the quiz.');
    await next.click();
    await send.click();
    await expect(send).toBeEnabled();
    expect(refs).toHaveLength(3);
    expect(refs[2]).not.toBe(refs[1]);
  });

  test('verification refresh restores the preview notice after expiry', async ({ page }) => {
    await page.goto('/feedback');
    await page.getByLabel('Your message').fill('Thank you! name@example.com');
    await page.getByRole('button', { name: 'Preview message' }).click();
    const status = page.getByRole('status');
    const send = page.getByRole('button', { name: 'Send feedback' });
    await page.evaluate(() => window.dispatchEvent(new Event('refresh-token')));
    await expect(status).toHaveText('Some details were removed.');
    await page.evaluate(() => window.dispatchEvent(new Event('expire-token')));
    await expect(send).toBeDisabled();
    await expect(status).toContainText('Verification expired');
    await page.evaluate(() => window.dispatchEvent(new Event('refresh-token')));
    await expect(send).toBeEnabled();
    await expect(status).toHaveText('Some details were removed.');
  });

  test('a dropped submission gives recovery advice without encouraging a duplicate send', async ({ page }) => {
    await page.route('**/api/feedback', route => route.fulfill({ json: { ok: true }, status: 202 }));
    await page.goto('/feedback');
    await page.getByLabel('Your message').fill('Great quiz!');
    await page.getByRole('button', { name: 'Preview message' }).click();
    const send = page.getByRole('button', { name: 'Send feedback' });
    await send.click();
    await expect(page.getByRole('status')).toContainText('reload this page');
    await page.evaluate(() => window.dispatchEvent(new Event('refresh-token')));
    await expect(send).toBeDisabled();
    await expect(page.locator('[data-feedback-text]')).toHaveText('Great quiz!');
  });

  test('keeps the form disabled when runtime configuration is unavailable', async ({ page }) => {
    await page.unroute('**/api/feedback/config');
    await page.route('**/api/feedback/config', (route) => route.fulfill({
      status: 503,
      contentType: 'application/json',
      body: JSON.stringify({ error: 'unavailable' }),
    }));

    await page.goto('/feedback');
    await expect(page.getByRole('button', { name: 'Preview message' })).toBeDisabled();
    await expect(page.locator('[data-feedback-submit]')).toBeDisabled();
    await expect(page.getByRole('status')).toHaveText('Feedback is temporarily unavailable. Please try again later.');
  });
});
