import type { Page } from '@playwright/test';
import { expect, test } from './support/fixtures';

interface Manifest {
  id: string; start_url: string; scope: string; display: string;
  icons: { src: string; sizes: string; type: string; purpose?: string }[];
}

async function manifest(page: Page): Promise<Manifest> {
  const response = await page.request.get('/manifest.webmanifest');
  expect(response.ok()).toBe(true);
  expect(response.headers()['content-type']).toMatch(/json/);
  return response.json();
}

async function firstLessonPath(page: Page): Promise<string> {
  const response = await page.request.get('/delivery.json');
  return (await response.json()).routes[0].path;
}

test.describe('installable PWA shell', () => {
  test('every page type declares the manifest and install metadata', async ({ page }) => {
    for (const path of ['/', await firstLessonPath(page), '/404.html']) {
      await page.goto(path);
      const head = page.locator('head');
      await expect(head.locator('link[rel="manifest"]'), path).toHaveAttribute('href', '/manifest.webmanifest');
      await expect(head.locator('link[rel="apple-touch-icon"]'), path).toHaveAttribute('href', '/apple-touch-icon.png');
      await expect(head.locator('link[rel="icon"]'), path).toHaveAttribute('href', '/favicon.svg');
      await expect(head.locator('meta[name="apple-mobile-web-app-title"]'), path).toHaveAttribute('content', 'Five Minutes');
      await expect(head.locator('meta[name="theme-color"]'), path).toHaveCount(2);
    }
  });

  test('manifest icons and the Apple touch icon are served as PNGs', async ({ page }) => {
    const { icons } = await manifest(page);
    for (const src of [...icons.map((icon) => icon.src), '/apple-touch-icon.png']) {
      const response = await page.request.get(src);
      expect(response.ok(), src).toBe(true);
      expect(response.headers()['content-type'], src).toBe('image/png');
    }
  });

  test('Chromium reports the site as installable', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const cdp = await page.context().newCDPSession(page);
    const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
    // Playwright's default browser context is incognito-like, which Chromium
    // reports on its own; every other installability error fails the test.
    expect(installabilityErrors.filter((error) => error.errorId !== 'in-incognito')).toEqual([]);
  });

  test('registers no service worker and stores no caches (bounded offline scope)', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const state = await page.evaluate(async () => ({
      registrations: (await navigator.serviceWorker.getRegistrations()).length,
      caches: await caches.keys(),
    }));
    expect(state).toEqual({ registrations: 0, caches: [] });
  });

  test('standalone-safe: the start URL journey needs only in-page navigation and stays in scope', async ({ page }) => {
    const { start_url: startUrl, scope } = await manifest(page);
    const inScope = () => {
      const url = new URL(page.url());
      expect(url.pathname.startsWith(scope), `${url.pathname} is within scope ${scope}`).toBe(true);
    };

    await page.goto(startUrl);
    const origins = new Set([new URL(page.url()).origin]);
    await expect(page.locator('[data-today-edition="adult"]').getByRole('heading', { level: 1 })).toBeVisible();

    // No browser chrome in standalone display: every step uses links on the page.
    await page.locator('[data-today-edition] .featured-card').click();
    await expect(page.locator('article[data-lesson-id]')).toHaveAttribute('data-edition', 'adult');
    inScope();
    await expect(page.locator('article[data-lesson-id]')).toHaveAttribute('data-edition', 'adult');
    inScope();
    await page.getByRole('link', { name: 'Back to home' }).click();
    await expect(page.locator('[data-today-edition="adult"]').getByRole('heading', { level: 1 })).toBeVisible();
    inScope();
    await page.locator('[data-today-edition] .featured-card').click();
    await page.getByRole('banner').getByRole('link', { name: 'Five Minutes' }).click();
    await expect(page.locator('[data-today-edition="adult"]').getByRole('heading', { level: 1 })).toBeVisible();
    inScope();
    origins.add(new URL(page.url()).origin);
    expect([...origins]).toHaveLength(1);
  });

  test('standalone-safe: an unknown URL offers a way back to home', async ({ page }) => {
    const response = await page.goto('/does-not-exist');
    expect(response?.status()).toBe(404);
    await page.getByRole('link', { name: "Go to the home page" }).click();
    await expect(page.locator('[data-today-edition="adult"]').getByRole('heading', { level: 1 })).toBeVisible();
  });
});

test.describe('Saved settings app action', () => {
  const action = '#install-app';
  const summary = '.reader-settings > summary';

  test('guides both platforms, keeps the page inert and returns focus after rotation', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'install', { value: undefined });
      Object.defineProperty(window, 'localStorage', { get() { throw Error('blocked'); } });
    });
    await page.goto('/saved');
    await page.evaluate(() => { document.documentElement.style.fontSize = '125%'; });
    await page.locator(summary).click();
    const button = page.getByRole('button', { name: 'Install Five Minutes' });
    await expect(button).toBeEnabled();
    await button.click();
    const guide = page.getByRole('dialog', { name: 'Install Five Minutes' });
    await expect(guide).toBeVisible();
    await expect(guide).not.toContainText('offline');
    await guide.getByRole('button', { name: 'Android' }).click();
    await expect(guide).toContainText('Open in Chrome');
    await page.setViewportSize({ width: 740, height: 340 });
    await guide.getByRole('button', { name: 'iPhone / iPad' }).click();
    await expect(guide).toContainText('Open in Safari');
    expect(await guide.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
    await page.locator(summary).evaluate(el => (el as HTMLElement).focus());
    await expect(page.locator(summary)).not.toBeFocused();
    await page.keyboard.press('Escape');
    await expect(button).toBeFocused();
    await button.click();
    await expect(guide).toHaveCount(1);
    await guide.getByRole('button', { name: 'Close' }).click();
    await expect(guide).toHaveCount(0);
  });

  test('uses a native offer captured while Settings is closed, only once', async ({ page }) => {
    await page.goto('/saved');
    await expect(page.locator(action)).not.toHaveAttribute('hidden');
    const captured = await page.evaluate(() => {
      const offer = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
        prompt: async () => ({ outcome: 'accepted' }),
      });
      return !window.dispatchEvent(offer);
    });
    expect(captured).toBe(true);
    await page.locator(summary).click();
    await page.locator(action).click();
    if (process.env.SITE_URL) await expect(page.locator(action)).toHaveText('Share Five Minutes');
    else await expect(page.locator(action)).toBeHidden();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });

  test('shows manual steps when Web Install fails and accepts a successful retry', async ({ page }) => {
    await page.addInitScript(() => {
      let attempts = 0;
      Object.defineProperty(navigator, 'install', { value: async () => {
        if (++attempts === 1) throw new DOMException('Unavailable', 'NotSupportedError');
      } });
    });
    await page.goto('/saved');
    await page.locator(summary).click();
    const button = page.getByRole('button', { name: 'Install Five Minutes' });
    await button.click();
    const guide = page.getByRole('dialog', { name: 'Install Five Minutes' });
    await expect(guide).toBeVisible();
    await guide.getByRole('button', { name: 'Close' }).click();
    await button.click();
    if (process.env.SITE_URL) await expect(page.locator(action)).toHaveText('Share Five Minutes');
    else await expect(page.locator(action)).toBeHidden();
    await expect(guide).toHaveCount(0);
  });

  test('standalone shares the public home only and leaves native cancellation alone', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperties(navigator, {
        standalone: { value: true },
        canShare: { value: () => true },
        share: { configurable: true, value: async (data: ShareData) => {
          document.body.dataset.attempt = JSON.stringify(data);
          throw new DOMException('Cancelled', 'AbortError');
        } },
      });
    });
    await page.goto('/saved?example=private#reader');
    await page.locator(summary).click();
    if (!process.env.SITE_URL) {
      await expect(page.locator(action)).toBeHidden();
      return;
    }
    const url = new URL('/', process.env.SITE_URL).href;
    const button = page.getByRole('button', { name: 'Share Five Minutes' });
    await button.click();
    await expect(page.locator('body')).toHaveAttribute('data-attempt', JSON.stringify({ title: 'Five Minutes', url }));
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await page.evaluate(() => {
      Object.defineProperty(navigator, 'share', { value: undefined });
      Object.defineProperty(navigator, 'clipboard', { value: undefined });
    });
    await button.click();
    const field = page.getByLabel('Link to share');
    await expect(field).toHaveValue(url);
    await page.getByRole('button', { name: 'Copy link' }).click();
    await expect(field).toBeFocused();
    await expect(page.getByRole('dialog')).toContainText('Select the link and choose Copy.');
  });
});
