import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { test, expect } from './support/fixtures';
import { loadPublishedLessons } from '../../src/lib/content/loader';
import { lessonVisuals } from '../../src/lib/figures/collection.mjs';
import { impact } from './support/impact';

const ownership = JSON.parse(await readFile(resolve('src/content/route-ownership.json'), 'utf8'));
const catalogue = await loadPublishedLessons('src/content/lessons', ownership);
const lessons = catalogue.filter(lesson => lesson.metadata.archive);
const subjects = catalogue.filter(lesson => impact.affected(lesson) || (!impact.singleLesson && lesson.metadata.archive));
if (impact.singleLesson && !subjects.length) throw new Error('The changed lesson must be in the validated catalogue.');

// Apply the same checks to changed lessons outside the archive.
// Each lesson gets its own bounded test, rather than extending one hard-coded pilot list.
for (const lesson of subjects) for (const edition of ['adult'] as const) {
  test(`${lesson.metadata.archive ? 'archive' : 'changed'} catalogue: ${edition}/${lesson.metadata.slug}`, async ({ page }, testInfo) => {
    const presentation = lesson[edition];
    if (!presentation) throw new Error(`Missing ${edition} presentation for ${lesson.metadata.slug}`);
    // Figures appear in paragraph order, with source order breaking ties.
    const visuals = lessonVisuals(presentation).sort(
      (a, b) => (a.figure.afterParagraph ?? 1) - (b.figure.afterParagraph ?? 1),
    );
    expect(visuals).toHaveLength(presentation.figures?.length ?? (presentation.figure ? 1 : 0));
    for (const width of [320, 393, 1440]) {
      await page.setViewportSize({ width, height: width < 1000 ? 800 : 1000 });
      const response = await page.goto(`/${edition}/${lesson.metadata.slug}`);
      expect(response?.status()).toBe(200);
      await expect(page.locator('.reader-header .eyebrow')).not.toContainText('Archive');
      await expect(page.locator('.reader-header .eyebrow')).not.toContainText('Adapted');
      await expect(page.locator('.lesson-body').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

      const figures = page.locator('.lesson-figure');
      await expect(figures).toHaveCount(visuals.length);
      for (const [index, { id, role, figure: expected }] of visuals.entries()) {
        const figure = figures.nth(index);
        await expect(figure).toBeVisible();
        await expect(figure).toHaveAttribute('data-figure-type', expected.type);
        await expect(figure).toHaveAttribute('aria-labelledby', `figure-${edition}-${lesson.metadata.id}-${id}-caption`);
        if (expected.type === 'image') {
          const image = figure.locator('img');
          await image.scrollIntoViewIfNeeded();
          await expect(image).toBeVisible();
          await expect(image).toHaveAttribute('src', expected.src);
          await expect(image).toHaveAttribute('alt', expected.alt);
          await expect.poll(() => image.evaluate(element => {
            const image = element as HTMLImageElement;
            return { complete: image.complete, width: image.naturalWidth, height: image.naturalHeight };
          })).toEqual({ complete: true, width: expected.width, height: expected.height });
        }
        if (testInfo.project.name === 'desktop-chromium') {
          await figure.screenshot({
            path: testInfo.outputPath(`visual-archive-${lesson.metadata.slug}-${edition}-${width}${presentation.figures ? `-${id}` : ''}.png`),
            animations: 'disabled',
          });
        }
        const disclosure = figure.locator('.figure-description');
        const hasDisclosure = role !== 'lead' && !!expected.description;
        await expect(disclosure).toHaveCount(hasDisclosure ? 1 : 0);
        if (hasDisclosure) {
          await disclosure.locator('summary').click();
          await expect(disclosure.locator('p')).toBeVisible();
        }
      }

      if (presentation.activity) {
        const activity = page.locator('[data-activity]');
        await activity.locator(':scope > summary').click();
        await activity.getByRole('radio').nth(presentation.activity.answer).check();
        await expect(activity.locator('[data-activity-reveal]')).toHaveAttribute('open', '');
        await expect(activity.locator('[data-activity-reveal]')).toContainText(presentation.activity.explanation);
      } else {
        await expect(page.locator('[data-activity]')).toHaveCount(0);
      }
      await page.locator('[data-recall-reveal] > summary').click();
      await expect(page.locator('[data-recall] .answer')).toBeVisible();
    }
  });
}

test('unrevised transferred lessons stay outside Today and Earlier', async ({ page }) => {
  await page.goto('/');
  for (const lesson of lessons.filter(l => !l.metadata.revisedAt)) {
    await expect(page.locator(`[data-today-edition] a[href$="/${lesson.metadata.slug}"]`)).toHaveCount(0);
    await expect(page.locator(`.earlier-list a[href$="/${lesson.metadata.slug}"]`)).toHaveCount(0);
  }
});
