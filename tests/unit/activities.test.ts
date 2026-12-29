import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import release from '../../src/lib/activities/release.json';
import { renderFigure, renderPrediction } from '../../src/lib/activities/render.mjs';

it('uses the complete reviewed activity release without local edits', () => {
  const files = ['activities.css', 'controls.mjs', 'data.mjs', 'render.mjs'] as const;
  expect(Object.keys(release.sha256).sort()).toEqual(files);
  for (const file of files) {
    const bytes = readFileSync(new URL('../../src/lib/activities/' + file, import.meta.url));
    expect(createHash('sha256').update(bytes).digest('hex'), file).toBe(release.sha256[file]);
  }
});

it('keeps text and attributes inert at the static HTML boundary', () => {
  const label = 'A" onfocus="go';
  const data = { shape: 'square', fixed: { label: 'B', value: 2 }, moving: { label, value: 1 }, unit: 'cm' };
  const html = renderFigure('scale-compare', data, label, 'length');
  expect(html).toContain('data-name="A&quot; onfocus=&quot;go"');
  expect(html).not.toContain(' onfocus="');
  expect(() => renderFigure('scale-compare', data, label, '" onclick="bad')).toThrow();
  expect(() => renderPrediction({
    prompt: 'Question', options: ['First', 'Second'], answer: 0,
    responses: ['One', '<script>bad()</script>'], explanation: 'Complete answer.'
  }, 'guess')).toThrow();
});
