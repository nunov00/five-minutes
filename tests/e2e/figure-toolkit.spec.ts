import {lessonVisuals} from '../../src/lib/figures/collection.mjs';
import { test,expect } from './support/fixtures';
import { loadPublishedLessons } from '../../src/lib/content/loader';
import type { LessonFigure } from '../../src/lib/content/presentation-extensions';
import { readFileSync } from 'node:fs';
import { impact } from './support/impact';
const routeOwnership=JSON.parse(readFileSync('src/content/route-ownership.json','utf8'));

test('toolkit figures remain readable and proportional on phones and desktop',async({page},testInfo)=>{
 for(const width of [320,393,1440])for(const colorScheme of ['light','dark'] as const){
  await page.setViewportSize({width,height:900});await page.emulateMedia({colorScheme});
  await page.goto('/figure-fixtures/toolkit');
  await expect(page.locator('.lesson-figure')).toHaveCount(10);
  // A single SVG path with three subpaths only draws its final marker: each body needs an arrow.
  await expect(page.locator('.free-fall-cabin .gravity-vector[marker-end]')).toHaveCount(3);
  for(const figure of await page.locator('.lesson-figure').all()){
   await expect(figure.getByRole('img')).toHaveAccessibleName(/\S/);
   const geometry=await figure.evaluate(root=>{
    const bounds=root.getBoundingClientRect(),labels=[...root.querySelectorAll('[data-visual-label]')].map(el=>el.getBoundingClientRect());
    let collisions=0;for(let i=0;i<labels.length;i++)for(let j=i+1;j<labels.length;j++)if(Math.min(labels[i].right,labels[j].right)-Math.max(labels[i].left,labels[j].left)>1&&Math.min(labels[i].bottom,labels[j].bottom)-Math.max(labels[i].top,labels[j].top)>1)collisions++;
    return {collisions,outside:labels.filter(b=>b.left<bounds.left-1||b.right>bounds.right+1||b.top<bounds.top-1||b.bottom>bounds.bottom+1).length,clipped:[...root.querySelectorAll<HTMLElement>('[data-visual-copy]')].filter(el=>el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1).length,overflow:document.documentElement.scrollWidth>innerWidth};
   });
   expect(geometry).toEqual({collisions:0,outside:0,clipped:0,overflow:false});
  }
  const lengths=await page.locator('[data-fixture="5"] .proportional-track span').evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().width));
  expect(lengths[0]).toBe(0);expect(lengths[2]).toBeCloseTo(2*lengths[1],0);
  // Limit chain: the application highlights the lowest link and the result bar matches it.
  const chain=page.locator('.limit-chain');
  await expect(chain.locator('.limit-link.is-limit')).toHaveCount(1);
  await expect(chain.locator('.limit-link.is-limit')).toContainText('Cable carries');
  await expect(chain.locator('.limit-result')).toContainText('60 W');
  const chainLengths=await chain.locator('.proportional-track span').evaluateAll(elements=>elements.map(el=>el.getBoundingClientRect().width));
  expect(chainLengths[3]).toBeCloseTo(chainLengths[1],0);expect(chainLengths[1]).toBeCloseTo(.6*chainLengths[0],0);
  if(testInfo.project.name==='desktop-chromium'){
   for(let index=0;index<10;index++)await page.locator(`[data-fixture="${index}"]`).screenshot({path:testInfo.outputPath(`visual-toolkit-${index}-${width}-${colorScheme}.png`),animations:'disabled'});
  }
 }
});

test('toolkit figures remain available without scripts and with enlarged text',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:700}}),page=await context.newPage();
 await page.goto('http://127.0.0.1:4321/figure-fixtures/toolkit');
 await expect(page.locator('.lesson-figure')).toHaveCount(10);
 await page.locator('.figure-description summary').first().click();await expect(page.locator('.figure-description p').first()).toBeVisible();
 await page.evaluate(()=>document.documentElement.style.fontSize='200%');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await context.close();
});

// Check every eligible figure on the actual reading page, loading it once per width.
const usesToolkit = (figure: LessonFigure) =>
  figure.type === 'image' || figure.type === 'number-model' || figure.type === 'scale-compare' ||
  figure.type === 'observation' || figure.type === 'path-tracing' ||
  figure.type === 'concept-flow' || figure.type === 'orbital-motion' ||
  figure.type === 'limit-chain' || (figure.type === 'comparison-bars' && figure.data.style === 'proportional');

const toolkitLessons = (await loadPublishedLessons('src/content/lessons', routeOwnership))
  .filter(lesson => !impact.focused || impact.affected(lesson));

for (const lesson of toolkitLessons) {
  const visuals = lessonVisuals(lesson.adult).filter(({ figure }) => usesToolkit(figure));
  if (!visuals.length) continue;

  const { id, slug } = lesson.metadata;
  test(`daily figures adult/${slug} remain readable`, async ({ page }, testInfo) => {
    for (const width of [320, 393, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/adult/${slug}`);
      for (const visual of visuals) {
        await test.step(`${visual.id} at ${width}px`, async () => {
          const { figure, role } = visual;
          const rendered = page.locator(`[aria-labelledby="figure-adult-${id}-${visual.id}-caption"]`);
          await rendered.scrollIntoViewIfNeeded();
          if (figure.type === 'path-tracing') {
            await expect(rendered.getByRole('region', { name: figure.alt, exact: true })).toBeVisible();
          } else {
            await expect(rendered.getByRole(figure.type === 'observation' ? 'region' : 'img')).toHaveAccessibleName(figure.alt);
          }
          await expect(rendered.locator('.figure-description')).toHaveCount(figure.description && role !== 'lead' ? 1 : 0);
          expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
          if (figure.type === 'image') {
            const image = rendered.locator('img');
            await expect.poll(() => image.evaluate((el: HTMLImageElement) => ({
              loaded: el.complete, width: el.naturalWidth, height: el.naturalHeight,
            }))).toEqual({ loaded: true, width: figure.width, height: figure.height });
          }
          if (testInfo.project.name === 'desktop-chromium') {
            await rendered.screenshot({ path: testInfo.outputPath(`visual-daily-adult-${slug}-${visual.id}-${width}.png`) });
          }
        });
      }
    }
  });
}
