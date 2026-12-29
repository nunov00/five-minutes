import { expect, it } from 'vitest';
import { modelGrid } from '../../src/lib/activities/render.mjs';

it('each new fold doubles the number of painted cells', () => {
  let expected = 1;
  for (let folds = 0; folds <= 10; folds++) {
    const grid = modelGrid('doubling', folds);
    expect(grid.columns * grid.rows).toBe(expected);
    expect(grid.total).toBe(expected);
    expected *= 2;
  }
});
it('squares a length, including both ends of the scale', () => {
  for (const [side, area] of [
    [1, 1],
    [3, 9],
    [6, 36],
    [32, 1024],
  ]) {
    expect(modelGrid('square', side)).toEqual({ columns: side, rows: side, total: area });
  }
});
