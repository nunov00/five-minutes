import { test, expect } from './support/fixtures';

const route = '/figure-fixtures/toolkit';
test('one input changes one bar on a fixed scale and the other figure waits for its reader', async ({page}) => {
  await page.setViewportSize({width: 320, height: 720});
  await page.emulateMedia({reducedMotion: 'reduce', colorScheme: 'dark'});
  await page.goto(route);
  const options = page.getByRole('group', {name: 'Choose a return speed'});
  const choice = (speed: number) => options.getByRole('radio',{name:speed+' km/h',exact:true});
  const bars = page.locator('figure:has([data-figure-guide="compare"]) .proportional-track span');
  const widths = () => bars.evaluateAll(els => els.map(el => el.getBoundingClientRect().width));
  const guide = page.locator('[data-figure-guide="sequence"]');
  const current = guide.locator('[data-current]');
  await expect(choice(60)).toBeChecked();
  const [fixed, before] = await widths();
  expect(fixed).toBeGreaterThan(0);
  expect(fixed).toBeCloseTo(before * 2/3, 0);
  await choice(60).press('ArrowRight');
  await expect(choice(120)).toBeChecked();
  await expect(page.locator('[data-guide-value]')).toHaveText('150 min');
  const [same, after] = await widths();
  expect(same).toEqual(fixed);
  expect(after).toBeCloseTo(before * 5/6, 0);
  await choice(240).check();
  await expect(page.locator('[data-guide-value]')).toHaveText('135 min');
  const [target, fastest] = await widths();
  expect(target).toEqual(fixed);
  expect(fastest).toBeCloseTo(before * .75, 0);
  expect(fastest).toBeGreaterThan(target);
  await choice(60).check();
  await expect(page.locator('[data-guide-value]')).toHaveText('180 min');
  await expect(current).toContainText('Step 1 of 3');
  const back = guide.getByRole('button',{name:'Previous'});
  const next = guide.getByRole('button',{name:'Next'});
  await expect(back).toBeDisabled();
  const height = () => guide.evaluate(el => el.getBoundingClientRect().height);
  const initial = await height();
  await next.click();
  await expect(current).toContainText('Step 2 of 3');
  await expect(page.locator('.concept-node[data-current]')).toContainText('Raise the boat');
  await back.click();
  await expect(current).toContainText('Step 1 of 3');
  await next.click();
  await next.click();
  await expect(current).toContainText('Open the upper gate');
  expect(await height()).toEqual(initial);
  await expect(page.locator('.concept-node[data-current] .concept-symbol')).toHaveCSS('transition-duration','0s');
  await guide.getByRole('button',{name:'Replay'}).click();
  await expect(current).toContainText('Step 1 of 3');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('controls work at double text size and motion only starts on request', async ({page}) => {
  await page.setViewportSize({width:320,height:720});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.goto(route);
  await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  await page.getByRole('radio',{name:'240 km/h'}).check();
  await expect(page.locator('[data-guide-value]')).toHaveText('135 min');
  const symbol = page.locator('.concept-node[data-current] .concept-symbol');
  await expect(symbol).toHaveCSS('transition-duration','0s');
  await page.getByRole('button',{name:'Next',exact:true}).click();
  await expect(symbol).toHaveCSS('transition-duration',/0\.2s/);
  await page.getByRole('button',{name:'Previous',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'Next',exact:true})).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('all results and explanations survive without script or any controls', async ({browser}) => {
  const context = await browser.newContext({javaScriptEnabled:false, viewport:{width:320,height:720}});
  try {
    const page = await context.newPage();
    await page.goto('http://127.0.0.1:4321'+route);
    const guides = page.locator('[data-figure-guide]');
    await expect(guides.locator('[data-guide-controls]:visible')).toHaveCount(0);
    await expect(guides.locator('[data-guide-note]:visible')).toHaveCount(6);
    await expect(guides.getByText('Choose a return speed')).toBeHidden();
    await expect(guides.locator('[data-guide-note]').filter({hasText:/240 km\/h.*135 min/})).toBeVisible();
    await expect(guides.getByText(/Step 3 of 3.*Open the upper gate/)).toBeVisible();
  } finally { await context.close(); }
});
