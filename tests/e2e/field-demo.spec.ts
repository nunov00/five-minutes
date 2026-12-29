import { expect, test } from './support/fixtures';

const towel = '/adult/why-a-wet-towel-looks-darker';
const map = '/adult/why-every-flat-map-lies';

test('Today keeps a keyboard path to the article alongside any experiment', { tag: '@desktop-webkit' }, async ({ page }) => {
  await page.goto('/');
  const demo = page.locator('.field-demo');
  const link = page.locator('[data-today-edition] .featured-card');
  const url = await link.getAttribute('href');
  if ([towel, map].includes(url!)) {
    await expect(demo).toBeVisible();
    await expect(link.locator('.print-frame')).toBeHidden();
    await expect(demo.locator('.answers button')).toHaveCount(3);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(
    0,
  );
  await expect(link).toBeVisible();
  await link.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(url!);
});

test('cotton responds to the prediction and lets the reader switch the light path', { tag: '@desktop-webkit' }, async ({ page }) => {
  await page.goto(towel);
  await page.locator('.field-demo:not([inert])').waitFor();
  await expect(page.getByRole('button', { name: /Tap me!/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(
    0,
  );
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
  await expect(page.locator('#waterQuestion')).toBeFocused();
  await expect(page.locator('#cloth')).not.toHaveClass(/falling|splash/);
  await expect(page.locator('[data-water=dark]')).toBeInViewport();
  await page.locator('[data-water=see]').click();
  await expect(page.locator('#prediction')).toContainText('Same blue');
  await expect(page.locator('.lesson-sources')).toBeVisible();
});

test('move either outline, count at one scale, return and reset', { tag: '@desktop-webkit' }, async ({ page }) => {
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

for (const path of ['/', towel, map]) {
  test('bundle failure leaves a full reading path on ' + path, { tag: '@desktop-webkit' }, async ({ page }) => {
    // A fresh page per case prevents WebKit reusing a prior failed module.
    const blocked: string[] = [];
    await page.route(/\/(cotton|atlas)\.[^/]*\.js$/, async (route) => {
      blocked.push(route.request().url());
      await route.abort();
    });
    await page.goto(path);
    if (
      path !== '/' ||
      [towel, map].includes((await page.locator('.featured-card').getAttribute('href'))!)
    ) {
      await expect.poll(() => blocked.length).toBeGreaterThan(0);
      await expect(page.locator('.field-demo')).toBeHidden();
    }
    await expect(
      page.locator(path === '/' ? '.featured-card .print-frame' : '.lesson-sources'),
    ).toBeVisible();
  });
}

for (const path of ['/', towel, map]) {
  test('late activity assets leave reading position unchanged on ' + path, { tag: '@desktop-webkit' }, async ({ page }) => {
    let resume!: () => void;
    const hold = new Promise<void>((resolve) => {
      resume = resolve;
    });
    const blocked: string[] = [];
    await page.route(/(atlas|cotton)\.[^/]*?(js|webp)$/, async (route) => {
      blocked.push(route.request().url());
      await hold;
      await route.continue();
    });
    try {
      await page.goto(path, { waitUntil: 'domcontentloaded' });
      const demo = page.locator('.field-demo');
      if (
        path === '/' &&
        ![towel, map].includes((await page.locator('.featured-card').getAttribute('href'))!)
      ) {
        await expect(demo).toHaveCount(0);
        return;
      }
      await expect(demo).toBeVisible();
      await expect(demo).toHaveAttribute('inert', '');
      await expect.poll(() => blocked.some((x) => x.endsWith('.js'))).toBe(true);
      if (await demo.locator('#cloth').count()) expect(blocked.some((x) => x.endsWith('.webp'))).toBe(true);
      // WebKit defers fonts.ready until the deliberately stalled image completes.
      await page.evaluate(async () => {
        await Promise.all(
          ['400 16px "DM Sans"', '700 16px "DM Sans"', '700 28px Fraunces', '700 20px Caveat'].map((face) =>
            document.fonts.load(face),
          ),
        );
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      });
      const target = page.locator(path === '/' ? '.featured-card-cue' : '.lesson-body').first();
      const before = (await target.boundingBox())!;
      resume();
      await expect(demo).not.toHaveAttribute('inert', '');
      await expect(demo).toBeVisible();
      expect(Math.abs((await target.boundingBox())!.y - before.y)).toBeLessThan(2);
    } finally {
      resume();
    }
  });
}

test('ocean leaves the answer hidden and mobile Chromium swipes scroll or move land', async ({
  page,
}, info) => {
  await page.goto(map);
  await page.locator('#africa[d]').waitFor();
  if (info.project.name !== 'mobile-iphone') {
    const chart = page.locator('#chart');
    const box = (await chart.boundingBox())!;
    await chart.click({ position: { x: box.width * 0.35, y: box.height * 0.69 } });
    await expect(page.locator('#geoPrediction')).toBeHidden();
    await expect(page.locator('.mapInfo')).toBeHidden();
    return;
  }
  const touch = await page.context().newCDPSession(page);
  const chart = page.locator('#chart');
  for (const [land, x, y, dy] of [
    ['sea', 0.35, 0.69, -14],
    ['africa', 0.52, 0.72, -14],
    ['greenland', 0.34, 0.25, 12],
  ] as const) {
    if (land !== 'sea') {
      await page.goto(map);
      await page.locator('#africa[d]').waitFor();
    }
    await chart.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const box = (await chart.boundingBox())!;
    const before = await page.evaluate(() => scrollY);
    for (let i = 0; i <= 11; i++) {
      await touch.send('Input.dispatchTouchEvent', {
        type: i === 0 ? 'touchStart' : i === 11 ? 'touchEnd' : 'touchMove',
        touchPoints: i === 11 ? [] : [{ x: box.x + x * box.width, y: box.y + y * box.height + i * dy }],
      });
    }
    if (land === 'sea') {
      await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
      await expect(page.locator('#geoPrediction')).toBeHidden();
      await expect(page.locator('.mapInfo')).toBeHidden();
    } else {
      expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(2);
      await expect(page.locator('.mapInfo')).toContainText(new RegExp(land, 'i'));
      await expect(page.locator('#geoPrediction')).toBeVisible();
      await page.locator('[data-restart]').click();
    }
  }
});

test('Greenland stays easy to grab on top of Africa at phone width', { tag: '@desktop-webkit' }, async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(map);
  await page.locator('[data-land="14"]').click();
  await expect(page.locator('.mapInfo')).toHaveText('Greenland · 3°N');
  const africa = page.locator('#africa');
  const outline = await africa.getAttribute('d');
  const chart = page.locator('#chart');
  await chart.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const spot = await page.locator('#greenland').boundingBox();
  const x = spot!.x + spot!.width / 2 + 12,
    y = spot!.y + spot!.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 85, { steps: 6 });
  await page.mouse.up();
  await expect(page.locator('.mapInfo')).toHaveText(/^Greenland · [4-7][0-9]°N$/);
  await expect(africa).toHaveAttribute('d', outline!);
});

for (const path of ['/', towel]) {
  test('the first towel tap offers the prediction before any reveal on ' + path, async ({page}) => {
    await page.setViewportSize({width:390,height:664});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(path);
    if (path === '/' && !(await page.locator('#cloth').count())) {
      expect(await page.locator('.featured-card').getAttribute('href')).not.toBe(towel);
      test.skip(true, 'Home features a different lesson today.');
    }
    await page.locator('.field-demo:not([inert])').waitFor();
    const drop=page.locator('#cloth');
    if (await page.evaluate(()=>navigator.maxTouchPoints>0)) await drop.tap();
    else await drop.press('Enter');
    await expect(page.locator('#waterQuestion')).toBeFocused();
    await expect(page.locator('#towel .guess')).toHaveText('Pick one or skip below');
    await expect(page.locator('#prediction')).toBeHidden();
    await expect(drop).not.toHaveClass(/falling|splash/);
    await expect(drop).toBeInViewport({ratio:0.5});
    for(const choice of ['light','same','dark','see'])
      await expect(page.locator('[data-water='+choice+']')).toBeInViewport({ratio:0.98});
    await page.locator('[data-water=dark]').click();
    await expect(page.locator('#prediction')).toContainText('You called it');
    await expect(drop).toHaveClass(/splash/);
    await expect(drop).toBeInViewport({ratio:0.85});
    await expect(page.locator('#prediction')).toBeInViewport({ratio:0.98});
    const navigation = await page.locator('.site-nav').boundingBox();
    const inside = await page.locator('#inside').boundingBox();
    expect(inside!.y + inside!.height).toBeLessThanOrEqual(navigation!.y);
  });
}

for (const path of ['/', towel]) {
  test('visible feedback on every dry tap with the question already in view on ' + path, { tag: '@desktop-webkit' }, async ({page}) => {
    await page.setViewportSize({width:1280,height:720});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto(path);
    test.skip(path==='/' && !(await page.locator('#cloth').count()), 'Home features a different lesson today.');
    await page.locator('.field-demo:not([inert])').waitFor();
    const drop=page.locator('#cloth');
    const cue=page.locator('#towel .guess');
    await page.locator('#towel').scrollIntoViewIfNeeded();
    await expect(page.locator('#waterQuestion')).toBeInViewport();
    for (const text of ['Pick one or skip below','More, the same or less?']) {
      await drop.click();
      await expect(drop.locator('.point')).toHaveText('Guess!');
      await expect(cue).toHaveText(text);
      await expect(cue).toBeInViewport();
      await expect(page.locator('[data-water=light]')).toHaveCSS('background-color','rgb(255, 242, 178)');
      await expect(drop).not.toHaveClass(/splash|falling/);
    }
    await drop.press('Enter');
    await expect(cue).toHaveText('Pick one or skip below');
    await page.locator('[data-water=see]').click();
    await expect(page.locator('#prediction')).toContainText('Same blue');
    await page.locator('#towel [data-restart]').click();
    await expect(drop.locator('.point')).toHaveText('Tap me!');
    await expect(cue).toHaveText('Make a guess');
    await page.locator('[data-water=light]').click();
    await expect(page.locator('#prediction')).toContainText('glint');
  });
}

test('short landscape keeps the wet patch visible even when the answer must follow', { tag: '@desktop-webkit' }, async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const [width,height] of [[667,331],[844,390],[320,480]]) {
    await page.setViewportSize({width,height});
    await page.goto(towel);
    await page.locator('.field-demo:not([inert])').waitFor();
    await page.locator('#cloth').click();
    await page.locator('[data-water=same]').click();
    await expect(page.locator('#cloth .glint')).toBeInViewport({ratio:0.95});
    await expect(page.locator('#prediction')).toContainText('dye stays');
  }
});
