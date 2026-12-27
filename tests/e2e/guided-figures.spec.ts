import { test, expect } from './support/fixtures';

const route = '/figure-fixtures/toolkit';
test('one input changes one bar on a fixed scale and the other figure waits for its reader', async ({page}) => {
  await page.setViewportSize({width: 320, height: 720});
  await page.emulateMedia({reducedMotion: 'reduce', colorScheme: 'dark'});
  await page.goto(route);
  const slider = page.getByRole('slider', {name: 'Choose a speed for the same 60 km'});
  const bars = page.locator('figure:has([data-figure-guide="compare"]) .proportional-track span');
  const widths = () => bars.evaluateAll(els => els.map(el => el.getBoundingClientRect().width));
  const guide = page.locator('[data-figure-guide="sequence"]');
  const current = guide.locator('[data-current]');
  await expect(slider).toHaveAttribute('aria-valuetext', /75 km\/h.*48 min/);
  const [fixed, before] = await widths();
  expect(fixed).toBeGreaterThan(0);
  expect(before).toBeCloseTo(fixed * .8, 0);
  await slider.press('ArrowRight');
  await expect(slider).toHaveAttribute('aria-valuetext', /90 km\/h.*40 min/);
  await expect(page.locator('[data-guide-value]')).toHaveText('40 min');
  const [same, after] = await widths();
  expect(same).toEqual(fixed);
  expect(after).toBeCloseTo(fixed * 2/3, 0);
  await slider.press('End');
  await expect(page.locator('[data-guide-value]')).toHaveText('≈34 min');
  await slider.press('Home');
  await expect(page.locator('[data-guide-value]')).toHaveText('48 min');
  await expect(current).toContainText('Step 1 of 3');
  const back = guide.getByRole('button',{name:'Previous'});
  const next = guide.getByRole('button',{name:'Next'});
  await expect(back).toBeDisabled();
  const height = () => guide.evaluate(el => el.getBoundingClientRect().height);
  const initial = await height();
  await next.click();
  await expect(current).toContainText('Step 2 of 3');
  await expect(page.locator('.concept-node[data-current]')).toContainText('The van leaves');
  await back.click();
  await expect(current).toContainText('Step 1 of 3');
  await next.click();
  await next.click();
  await expect(current).toContainText('too early');
  expect(await height()).toEqual(initial);
  await expect(page.locator('.concept-node[data-current] .concept-symbol')).toHaveCSS('transition-duration','0s');
  await guide.getByRole('button',{name:'Replay'}).click();
  await expect(current).toContainText('Step 1 of 3');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('all results and explanations survive without script or any controls', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false, viewport:{width:320,height:720}});
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4321'+route);
    const guides = page.locator('[data-figure-guide]');
    await expect(guides.locator('[data-guide-controls]:visible')).toHaveCount(0);
    await expect(guides.locator('[data-guide-note]:visible')).toHaveCount(6);
    await expect(guides.getByText(/105 km\/h.*34 min/)).toBeVisible();
    await expect(guides.getByText(/spare minutes came too early/)).toBeVisible();
  } finally { await context.close(); }
});
