import { readFileSync } from 'node:fs';
import type { APIRequestContext } from '@playwright/test';
import type { RouteManifestEntry } from '../../src/lib/delivery-manifest';
import type { BrowserCatalogueEntry, SearchDocument } from '../../src/lib/discovery/types';
import { emptyReaderState, READER_STATE_KEY } from '../../src/lib/reader/state';
import { expect, test } from '../e2e/support/fixtures';

const owners: Record<string, string> = JSON.parse(readFileSync('src/content/route-ownership.json', 'utf8'));
const kept = ['why-a-wet-towel-looks-darker', 'why-every-flat-map-lies'];

async function release(request: APIRequestContext) {
  const { routes } = await (await request.get('/delivery.json')).json() as { routes: RouteManifestEntry[] };
  const live = new Map(routes.map(route => [route.lessonId, route.path]));
  for (const slug of kept) expect(live.get(owners[slug])).toBe(`/adult/${slug}`);
  return live;
}

test('Search, Library and Surprise Me use only the released lessons', async ({ page, request }) => {
  const live = await release(request);
  const paths = [...live.values()].sort();
  const search = page.waitForResponse(/\/discovery\/search-adult\./);
  await page.goto('/search?q=Greenland');
  await expect(page.locator(`.search-results a[href="/adult/${kept[1]}"]`)).toBeVisible();
  const index: SearchDocument[] = await (await search).json();
  expect(index.map(item => item.path).sort()).toEqual(paths);
  for (const item of index) {
    expect(live.get(item.id)).toBe(item.path);
    if (!kept.some(slug => owners[slug] === item.id)) {
      expect(Date.parse(item.revisedAt ?? item.publishedAt), item.path)
        .toBeGreaterThanOrEqual(Date.parse('2026-12-30T00:00:00+01:00'));
    }
  }

  await page.goto('/library');
  const library: string[] = [];
  for (let i = 0; i < live.size; i++) {
    library.push(...await page.locator('article[data-lesson-id] h2 a').evaluateAll(links => links.map(a => a.getAttribute('href')!)));
    const next = page.getByRole('link', { name: 'Next', exact: true });
    if (!await next.count()) break;
    await next.click();
  }
  expect(library.sort()).toEqual(paths);

  await page.goto('/');
  const today = await page.locator('[aria-labelledby="today-heading"][data-lesson-id]').getAttribute('data-lesson-id');
  await expect(page.locator('[data-surprise]')).toHaveAttribute('data-exclude-id', today!);
  const surprise = page.getByRole('link', { name: 'Surprise me' });
  const choices = paths.filter(path => path !== live.get(today!));
  expect(choices).toContain(await surprise.getAttribute('href'));
  const catalogue = await page.locator('[data-surprise]').getAttribute('data-catalogue');
  const entries: BrowserCatalogueEntry[] = await (await request.get(catalogue!)).json();
  expect(entries.map(entry => entry.adult.path).sort()).toEqual(paths);
  await Promise.all([page.waitForResponse(/\/discovery\/catalogue\./), surprise.click()]);
  await page.waitForURL(url => choices.includes(url.pathname));
  await expect(page.locator('[data-reader-lesson]')).toBeVisible();
});

test('retained links, recommendations and share images work on the release build', async ({ page, request }) => {
  const live = await release(request);
  for (const slug of kept) {
    const path = live.get(owners[slug])!;
    await page.goto(`/teen/${slug}`);
    await expect(page).toHaveURL(path);
    await expect(page.locator('[data-reader-lesson]')).toHaveAttribute('data-lesson-id', owners[slug]);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', `https://example.test${path}`);
    const image = new URL((await page.locator('meta[property="og:image"]').getAttribute('content'))!);
    expect(image.origin).toBe('https://example.test');
    expect((await request.get(image.pathname)).headers()['content-type']).toMatch(/^image\//);
    for (const card of await page.locator('[data-related-id]').all()) {
      const id = await card.getAttribute('data-related-id');
      expect(id).not.toBe(owners[slug]);
      expect(await card.locator('a').getAttribute('href')).toBe(live.get(id!));
    }
  }
});

test('withdrawn URLs return 404 and saved history survives without broken links', async ({ page, request }) => {
  const live = await release(request);
  const missing = Object.keys(owners).filter(slug => !live.has(owners[slug]));
  for (const slug of missing) {
    for (const edition of ['adult', 'teen']) {
      const path = `/${edition}/${slug}`;
      expect((await request.get(path, { maxRedirects: 0 })).status(), path).toBe(404);
    }
  }
  // Keep testing unavailable bookmarks even if every original lesson eventually returns.
  const old = ['how-jpeg-makes-photos-smaller', 'why-earth-has-seasons'].find(slug => missing.includes(slug)) ?? missing[0];
  await page.goto(`/adult/${old ?? 'missing-lesson'}`);
  await expect(page.locator('main a[href="/"], main a[href="/library"]').first()).toBeVisible();
  const oldId = owners[old] ?? '00000000-0000-4000-8000-000000000000';
  const state = emptyReaderState();
  state.saved = [oldId, owners[kept[1]]].map(id => ({ id, edition: 'teen' }));
  state.recent = state.saved.map(entry => ({ ...entry, visitedAt: '2026-12-28T09:00:00Z' }));
  await page.evaluate(({ key, state }) => localStorage.setItem(key, JSON.stringify(state)), { key: READER_STATE_KEY, state });
  await page.goto('/saved');
  await expect(page.locator('[data-missing-items]')).toContainText('2 local entries');
  const path = live.get(owners[kept[1]])!;
  for (const list of ['saved', 'recent']) {
    await expect(page.locator(`[data-${list}-list] a`)).toHaveAttribute('href', path);
  }
  expect(await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), READER_STATE_KEY)).toEqual(state);
  await page.locator('[data-saved-list] a').click();
  await expect(page).toHaveURL(path);
  await expect(page.locator('[data-save-lesson]')).toHaveAttribute('aria-pressed', 'true');
});
