import { test, expect } from './support/fixtures';

const route = '/figure-fixtures/discover/phone';

test('a horizontal drag preserves scale, keyboard and buttons give the same comparison', async ({
  page,
}, info) => {
  await page.goto(route);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const board = page.locator('[data-scale-study]').first();
  const piece = board.getByRole('slider');
  await expect(piece).toHaveAccessibleName('Position of Small pizza (striped)');
  await piece.scrollIntoViewIfNeeded();
  const fixed = (await board.locator('.fixed').boundingBox())!;
  const start = (await piece.boundingBox())!;
  expect(start.width / fixed.width).toBeCloseTo(2 / 3, 2);
  if (info.project.name === 'mobile-iphone') {
    const session = await page.context().newCDPSession(page);
    const x = start.x + start.width / 2,
      y = start.y + start.height / 2;
    const distance = x - (fixed.x + fixed.width / 2) + 16;
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
    for (let i = 1; i <= 8; i++)
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: x - (distance * i) / 8, y }],
      });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await session.detach();
  } else {
    await page.mouse.move(start.x + start.width / 2, start.y + start.height / 2);
    await page.mouse.down();
    await page.mouse.move(fixed.x + fixed.width / 2 - 8, fixed.y + fixed.height / 2, { steps: 6 });
    await page.mouse.up();
  }
  await expect(piece).toHaveAttribute('aria-valuenow', '0');
  expect((await piece.boundingBox())!.width).toBeCloseTo(start.width, 1);
  expect(await board.locator('.fixed').boundingBox()).toEqual(fixed);
  await expect(board.locator('.keys i').first()).toBeVisible();
  await expect(board.locator('.keys i').last()).toHaveCSS('background-image', /repeating-linear-gradient/);
  await piece.press('ArrowRight');
  await expect(piece).toHaveAttribute('aria-valuenow', '5');
  await piece.press('End');
  await expect(piece).toHaveAttribute('aria-valuenow', '100');
  await board.getByText('Overlap').click();
  await expect(piece).toHaveAttribute('aria-valuetext', 'Centres aligned');
  await board.getByText('Reset').click();
  await expect(piece).toHaveAttribute('aria-valuetext', 'Side by side');
  await expect(page.getByRole('slider').last()).toHaveAttribute('aria-valuenow', '100');
});

test('calculated models are independent, reversible and keep a fixed scale', { tag: '@desktop-webkit' }, async ({ page }) => {
  await page.goto(route);
  const folds = page.locator('[data-model]').first();
  const tiles = page.locator('[data-model]').last();
  const cells = folds.locator('[data-grid]:visible');
  const small = (await cells.boundingBox())!;
  await folds.getByRole('radio', { name: '3' }).press('ArrowRight');
  await expect(folds.locator('[data-visible]')).toContainText('Layers 64');
  await folds.getByRole('radio', { name: '10' }).check();
  await expect(cells).toHaveCount(1);
  const full = (await cells.boundingBox())!;
  expect((full.width * full.height) / (small.width * small.height)).toBeCloseTo(128, 0);
  await expect(folds.locator('[data-visible]')).toContainText('1,024');
  await expect(tiles.locator('[data-visible]')).toContainText('Total tiles 9');
  await tiles.getByRole('radio', { name: '6' }).check();
  await expect(tiles.locator('[data-visible]')).toContainText('Total tiles 36');
  await folds.getByRole('radio', { name: '3' }).check();
  await expect(folds.locator('[data-visible]')).toContainText('Layers 8');
});

test('the answer follows the chosen misconception, with no previous answer on return', { tag: '@desktop-webkit' }, async ({
  page,
}) => {
  await page.goto(route);
  const activity = page.locator('[data-activity]');
  await activity.locator(':scope > summary').click();
  await expect(activity.locator('[data-activity-reveal]')).not.toHaveAttribute('open', '');
  for (const [i, text] of ['correct it', 'Nothing has changed', 'independence'].entries()) {
    await activity.getByRole('radio').nth(i).check();
    await expect(activity.locator('[data-activity-selection]')).toContainText(text);
    await expect(activity.locator('[data-reasons]')).toBeHidden();
    await expect(activity.locator('[data-activity-reveal] p').last()).toContainText('two equal chances');
  }
  await page.reload();
  await expect(activity.locator('[data-activity-selection]')).toBeEmpty();
  await expect(activity.locator('input:checked')).toHaveCount(0);
});

test('a reader can skip the experiment and get every explanation without scripts', { tag: '@desktop-webkit' }, async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 320, height: 700 },
  });
  try {
    const page = await context.newPage();
    await page.goto(route);
    await page.locator('[data-activity] > summary').click();
    await page.locator('[data-activity-reveal] > summary').click();
    await expect(page.locator('[data-reasons] dd:visible')).toHaveCount(3);
    await expect(page.locator('[data-outcome]:visible')).toHaveCount(6);
    await expect(page.locator('.keys').getByText('Large pizza')).toContainText('30 cm');
    await expect(page.locator('.examples button:visible,.examples input:visible')).toHaveCount(0);
    const experiment = page.locator('.observation');
    await expect(experiment.getByRole('listitem')).toHaveCount(3);
    await experiment.locator('summary').press('Enter');
    await expect(experiment.getByText(/thumb seems/)).toBeVisible();
    await expect(experiment.getByText(/eyes see/)).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  } finally {
    await context.close();
  }
});

test('the examples fit a narrow phone, enlarged type and wide reading', { tag: '@desktop-webkit' }, async ({ page }) => {
  await page.goto(route);
  await page.locator('[data-activity] > summary').click();
  await page.locator('[data-activity-reveal] > summary').click();
  await page.locator('.observation summary').click();
  for (const width of [320, 393, 1440]) {
    await page.setViewportSize({ width, height: 760 });
    await page.emulateMedia({ colorScheme: width === 320 ? 'dark' : 'light' });
    await page.evaluate(
      (zoom) => (document.documentElement.style.fontSize = zoom ? '200%' : '100%'),
      width === 320,
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(
      await page
        .locator('.examples figure,.examples [data-activity]')
        .evaluateAll((elements) => elements.filter((el) => el.scrollWidth > el.clientWidth + 1).length),
    ).toBe(0);
  }
});
