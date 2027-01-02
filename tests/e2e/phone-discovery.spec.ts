import { test, expect } from './support/fixtures';

const route = '/figure-fixtures/discover/phone';
const house = '/adult/how-to-draw-a-house-in-one-stroke';

test('the crossed square gets stuck but the house can be traced in one stroke', async ({ page, hasTouch }) => {
  await page.goto(house);
  const puzzle = page.locator('figure[data-figure-type="path-tracing"]');
  const status = puzzle.getByRole('status');
  const dot = (id: string) => puzzle.getByRole('button', { name: 'Dot ' + id });
  async function trace(path: string) {
    for (const id of path) {
      if (hasTouch) await dot(id).tap();
      else await dot(id).press('Enter');
    }
  }

  await expect(puzzle.getByRole('region', { name: 'Square', exact: true })).toBeVisible();
  await trace('ABA');
  await expect(status).toContainText('1 of 6 lines. That line is already used.');
  await trace('CDAC');
  await expect(status).toContainText('5 of 6 lines. Dead end');
  await puzzle.getByRole('button', { name: 'Undo' }).press('Enter');
  await expect(status).toContainText('4 of 6 lines. At dot A');

  await puzzle.getByRole('combobox', { name: 'Drawing' }).selectOption({ label: 'House' });
  await expect(status).toContainText('0 of 8 lines');
  await puzzle.getByRole('button', { name: 'Show line counts' }).press('Space');
  await expect(dot('A')).toHaveAccessibleName('Dot A, 3 connected lines');
  await expect(dot('C')).toHaveAccessibleName('Dot C, 4 connected lines');
  await expect(dot('E')).toHaveAccessibleName('Dot E, 2 connected lines');
  await trace('ABCDACEDB');
  await expect(status).toHaveText('✓ Challenge completed! You traced all 8 lines.');
  await expect(puzzle.locator('[data-trace-board]:visible [data-traced]')).toHaveCount(8);
  await puzzle.getByRole('button', { name: 'Undo' }).press('Enter');
  await expect(status).toContainText('7 of 8 lines. At dot D');
  await expect(puzzle.locator('[data-trace-solved]')).toHaveCount(0);
  await trace('B');
  await expect(status).toHaveText('✓ Challenge completed! You traced all 8 lines.');
  await puzzle.getByRole('button', { name: 'Reset' }).press('Enter');
  await expect(status).toContainText('0 of 8 lines. Choose a starting dot.');
});

test('Notebook demonstrates only the house and restores the reader’s own path', async ({ page, hasTouch }) => {
  await page.goto(house);
  const puzzle = page.locator('.house-puzzle');
  const status = puzzle.getByRole('status');
  const drawing = puzzle.getByRole('combobox', { name: 'Drawing' });
  const button = (name: string) => puzzle.getByRole('button', { name, exact: true });
  const activate = (name: string) => hasTouch ? button(name).tap() : button(name).press('Enter');
  await expect(drawing).toBeVisible();
  await expect(button('Show me')).toHaveCount(0);
  await drawing.selectOption({ label: 'House' });
  const paper = puzzle.locator('[data-trace-theme="notebook"]:visible');
  await expect(paper).toHaveCSS('background-image', /linear-gradient/);
  await expect(paper.locator('[data-trace-accent]')).toHaveCount(2);
  await activate('Dot B');
  await activate('Dot C');
  await expect(status).toContainText('1 of 8 lines. At dot C');
  await activate('Show me');
  await expect(paper.locator('[data-trace-overlay]')).toBeVisible();
  await activate('Pause');
  await expect(status).toContainText('Paused');
  await expect(drawing).toBeDisabled();
  await activate('Resume');
  await expect(status).toContainText('Demonstration complete', { timeout: 18_000 });
  await expect(paper.locator('[data-traced]')).toHaveCount(8);
  await expect(puzzle.locator('[data-trace-solved]')).toHaveCount(0);
  // A second tap in the same spot must not fall through to Reset or Undo.
  const doubleTap = async (name: string) => {
    const control = button(name);
    await control.scrollIntoViewIfNeeded();
    const box = (await control.boundingBox())!;
    const x = box.x + box.width / 2, y = box.y + box.height / 2;
    for (let i = 0; i < 2; i++) {
      if (hasTouch) await page.touchscreen.tap(x, y);
      else await page.mouse.click(x, y);
    }
  };
  await activate('Replay');
  await doubleTap('Stop');
  await expect(status).toContainText('1 of 8 lines. At dot C');
  await expect(paper.locator('[data-trace-overlay]')).toHaveCount(0);
  await activate('Undo');
  await expect(status).toContainText('0 of 8 lines. At dot B');
  await drawing.selectOption({ label: 'Square' });
  await expect(button('Show me')).toHaveCount(0);
});

test('the moving tip remains visible in forced colours', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Playwright WebKit cannot emulate forced colours.');
  await page.emulateMedia({ forcedColors: 'active' });
  await page.goto(house);
  const puzzle = page.locator('.house-puzzle');
  await puzzle.getByRole('combobox').selectOption({ label: 'House' });
  await puzzle.getByRole('button', { name: 'Show me', exact: true }).click();
  const tip = puzzle.locator('[data-trace-overlay] > span');
  await expect(tip).toBeVisible();
  const colours = await tip.evaluate(el => [
    getComputedStyle(el, '::before').backgroundColor,
    getComputedStyle(el.closest('[data-trace-board]')!).backgroundColor,
  ]);
  expect(colours[0]).not.toBe(colours[1]);
});

test.describe('house puzzle without scripts', () => {
  test.use({ javaScriptEnabled: false });
  test('both drawings and the solution are available without tracing', { tag: '@desktop-webkit' }, async ({ page }) => {
    await page.goto(house);
    const puzzle = page.locator('figure[data-figure-type="path-tracing"]');
    await expect(puzzle.getByRole('combobox')).toHaveCount(0);
    await expect(puzzle.getByRole('button', { name: /^Dot / })).toHaveCount(0);
    for (const name of ['Square', 'House']) {
      const drawing = puzzle.getByRole('region', { name, exact: true });
      await expect(drawing.locator('svg')).toBeVisible();
      await drawing.getByText('Drawing connections').click();
      await expect(drawing.getByRole('listitem')).toHaveCount(name === 'Square' ? 4 : 5);
    }
    await expect(page.getByRole('heading', { name: 'Try all eight lines' })).toBeVisible();
    await page.locator('[data-recall-reveal] > summary').click();
    await expect(page.locator('[data-recall] .answer')).toBeVisible();
  });
});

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
