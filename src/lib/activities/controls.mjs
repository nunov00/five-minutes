// Enhance the rendered descendants once. No client code for observations.
export function enhance(container = document) {
  comparisons(container);
  models(container);
  predictions(container);
}

function comparisons(container) {
  for (const root of container.querySelectorAll('[data-scale-study="length"]')) {
    const piece = root.querySelector('[data-piece]');
    if (piece.hasAttribute('role')) continue;
    const board = piece.parentElement;
    let position = 100;
    function place(next) {
      position = Math.min(100, Math.max(0, Math.round(next)));
      piece.style.left = 25 + position / 2 + '%';
      piece.setAttribute('aria-valuenow', String(position));
      piece.setAttribute(
        'aria-valuetext',
        position === 0
          ? 'Centres aligned'
          : position === 100
            ? 'Side by side'
            : position + '% of the way to the right',
      );
    }
    piece.setAttribute('role', 'slider');
    piece.setAttribute('aria-label', `Position of ${piece.dataset.name} (striped)`);
    piece.tabIndex = 0;
    place(100);
    let drag;
    piece.addEventListener('pointerdown', (e) => {
      if (drag || e.button !== 0 || !e.isPrimary) return;
      piece.setPointerCapture(e.pointerId);
      drag = { id: e.pointerId, x: e.clientX, start: position };
    });
    piece.addEventListener('pointermove', (e) => {
      if (drag?.id === e.pointerId)
        place(drag.start + (200 * (e.clientX - drag.x)) / board.getBoundingClientRect().width);
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      piece.addEventListener(event, (e) => {
        if (drag?.id === e.pointerId) drag = undefined;
      });
    piece.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = new Map([
        ['Home', 0],
        ['End', 100],
        ['ArrowLeft', position - 5],
        ['ArrowDown', position - 5],
        ['ArrowRight', position + 5],
        ['ArrowUp', position + 5],
      ]).get(e.key);
      if (target !== undefined) {
        e.preventDefault();
        place(target);
      }
    });
    root.querySelector('[data-align]').addEventListener('click', () => place(0));
    root.querySelector('[data-apart]').addEventListener('click', () => place(100));
    root.querySelectorAll('.actions, .hint').forEach((el) => (el.hidden = false));
  }
}

function models(container) {
  for (const model of container.querySelectorAll('[data-model="grid"]')) {
    const controls = model.querySelector('fieldset');
    if (!controls.hidden) continue;
    const grids = model.querySelectorAll('[data-grid]');
    const outcomes = model.querySelectorAll('[data-outcome]');
    function update() {
      const selected = Number(controls.querySelector('input:checked')?.value ?? 0);
      grids.forEach((grid, i) => grid.toggleAttribute('data-off', i !== selected));
      outcomes.forEach((row, i) => row.toggleAttribute('data-visible', i === selected));
    }
    controls.addEventListener('change', update);
    window.addEventListener('pageshow', update);
    update();
    controls.hidden = false;
  }
}

function predictions(container) {
  const activities = [...container.querySelectorAll('[data-activity="prediction"]')].filter(
    (el) => el.querySelector('[data-activity-choices]')?.hidden,
  );
  if (!activities.length) return;
  function resetActivity(activity) {
    activity.querySelectorAll('input[type="radio"]').forEach((input) => (input.checked = false));
    const reveal = activity.querySelector('[data-activity-reveal]');
    const selection = activity.querySelector('[data-activity-selection]');
    if (reveal) reveal.open = false;
    const reasons = activity.querySelector('[data-reasons]');
    if (reasons) reasons.hidden = false;
    if (selection) selection.textContent = '';
    activity.open = false;
  }
  for (const activity of activities) {
    const reveal = activity.querySelector('[data-activity-reveal]');
    const selection = activity.querySelector('[data-activity-selection]');
    const fieldset = activity.querySelector('[data-activity-choices]');
    if (!reveal || !selection || !fieldset) continue;
    fieldset.addEventListener('change', (event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || input.type !== 'radio' || !input.checked) return;
      const label = input.closest('label')?.querySelector('span')?.textContent;
      const reasons = activity.querySelector('[data-reasons]');
      const note = reasons?.querySelectorAll('dd')[Number(input.value)]?.textContent;
      if (reasons) reasons.hidden = true;
      selection.textContent = note ? `You chose “${label}”. ${note}` : `You chose: ${label ?? ''}`;
      reveal.open = true;
    });
    resetActivity(activity);
    activity.querySelectorAll('[data-activity-static]').forEach((element) => (element.hidden = true));
    activity.querySelectorAll('[data-activity-js]').forEach((element) => (element.hidden = false));
    fieldset.hidden = false;
  }
  // Setup clears reloads. The first pageshow can arrive after a reader has answered.
  window.addEventListener('pageshow', ({ persisted }) => {
    if (!persisted) return;
    for (const activity of activities) resetActivity(activity);
  });
}
