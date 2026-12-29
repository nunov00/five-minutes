import { expect, test } from './support/fixtures';

const towel = '/adult/why-a-wet-towel-looks-darker';
const map = '/adult/why-every-flat-map-lies';

test('Today keeps a keyboard path to the article alongside any experiment', async ({ page }) => {
  await page.goto('/');
  const demo = page.locator('.field-demo');
  const link = page.locator('[data-today-edition] .featured-card');
  const url = await link.getAttribute('href');
  if ([towel, map].includes(url!)) {
    await expect(demo).toBeVisible();
    await expect(link.locator('.print-frame')).toBeHidden();
    await expect(demo.locator('.answers button')).toHaveCount(3);
  }
  await expect(link).toBeVisible();
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(url!);
});

test('cotton responds to the prediction and lets the reader switch the light path', async ({ page }) => {
  await page.goto(towel);
  await page.locator('[data-water=light]').press('Enter');
  await expect(page.locator('#prediction')).toContainText('glint');
  await page.locator('#inside').click();
  await expect(page.locator('[data-dry=yes]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('[data-dry=no]').click();
  await expect(page.locator('#rayTitle')).toHaveText('More light goes in.');
  await expect(page.locator('[data-dry=no]')).toHaveAttribute('aria-pressed', 'true');
  await page.locator('#backTowel').click();
  await page.locator('[data-restart]').click();
  await expect(page.locator('[data-water=dark]')).toBeVisible();
  await page.locator('#cloth').click();
  await expect(page.locator('#prediction')).toContainText('Same blue');
  await expect(page.locator('.lesson-sources')).toBeVisible();
});

test('move either outline, count at one scale, return and reset', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(map);
  const africa = page.locator('#africa');
  await expect(africa).toHaveAttribute('d', /^M/);
  const original = await africa.getAttribute('d');
  await page.locator('[data-land="4"]').click();
  await expect(page.locator('#geoPrediction')).toContainText('less than a third');
  await expect(page.locator('.mapInfo')).toContainText('3°N');
  await page.locator('#north').press('Enter');
  await expect(page.locator('.mapInfo')).toContainText('45°N');
  await expect(africa).not.toHaveAttribute('d', original!);
  await page.locator('#compare').click();
  await expect(page.locator('#numbers use')).toHaveCount(14);
  await page.locator('#backMap').click();
  await page.locator('[data-restart]').click();
  await expect(africa).toHaveAttribute('d', original!);
  const chart = page.locator('#chart');
  await chart.scrollIntoViewIfNeeded();
  const { x, y, width: w, height: h } = (await chart.boundingBox())!;
  await page.mouse.move(x + w * 0.52, y + h * 0.72);
  await page.mouse.down();
  await page.mouse.move(x + w * 0.52, y + h * 0.52, { steps: 5 });
  await page.mouse.up();
  await expect(page.locator('.mapInfo')).toContainText('Africa');
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(
    0,
  );
});

test('a failed activity bundle keeps the linked cover and complete reading paths', async ({ page }) => {
  await page.route(/\/(cotton|atlas)\.[^/]*\.js$/, (route) => route.abort());
  for (const path of ['/', towel, map]) {
    await page.goto(path);
    await expect(page.locator('.field-demo')).toBeHidden();
    await expect(page.locator(path === '/' ? '.featured-card' : '.lesson-sources')).toBeVisible();
  }
});
