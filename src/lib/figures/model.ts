/** Validated whole-number stops only. Keep the unit size fixed across the entire series. */
export function modelGrid(rule: 'doubling' | 'square', input: number) {
  if (rule === 'square') return { columns: input, rows: input, total: input * input };
  // Double the number of cells by adding a column block, then a row block.
  return { columns: 2 ** Math.ceil(input / 2), rows: 2 ** Math.floor(input / 2), total: 2 ** input };
}
