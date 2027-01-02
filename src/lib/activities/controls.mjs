// Enhance the rendered descendants once. No client code for observations.
export function enhance(container = document) {
  comparisons(container);
  models(container);
  predictions(container);
  traces(container);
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

// A path is a list of dot indices. The same undirected edge is used in both directions.
function traces(container) {
  for (const root of container.querySelectorAll('[data-path-tracing]')) {
    const ui = root.querySelector('[data-trace-interactive]');
    if (!ui.hidden) continue;
    const panels = [...root.querySelectorAll('[data-trace-panel]')];
    const status = root.querySelector('[data-trace-status]');
    const undo = root.querySelector('[data-trace-undo]');
    const reset = root.querySelector('[data-trace-reset]');
    const hint = root.querySelector('[data-trace-hint]');
    const repeat = root.dataset.repeat === 'true';
    let panel, dots, edges, path = [], drag;
    const edgeBetween = (a, b) => edges.find(edge =>
      (edge.a === a && edge.b === b) || (edge.a === b && edge.b === a));
    const usedEdges = () => new Set(path.slice(1).map((b,i) => edgeBetween(path[i], b)));
    const current = () => path.at(-1);

    const preview = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    preview.setAttribute('data-trace-preview', '');

    function labelDot(dot) {
      const count = dot.querySelector('[data-trace-degree]');
      dot.setAttribute('aria-label', 'Dot ' + dot.dataset.name +
        (dot.hasAttribute('data-visited') ? ', visited' : '') +
        (count.hidden ? '' : ', ' + count.textContent + ' connected lines'));
    }

    function paint(message = '') {
      const used = usedEdges();
      const here = current();
      const next = dots.map((dot, i) => {
        const edge = edgeBetween(here, i);
        dot.toggleAttribute('data-visited', i !== here && path.includes(i));
        labelDot(dot);
        if (i === here) dot.setAttribute('aria-current', 'step');
        else dot.removeAttribute('aria-current');
        return edge && (repeat || !used.has(edge)) ? dot.dataset.name : null;
      }).filter(Boolean);
      edges.forEach(edge => edge.el.toggleAttribute('data-traced', used.has(edge)));
      undo.disabled = reset.disabled = !path.length;
      const solved = used.size === edges.length;
      root.toggleAttribute('data-trace-solved', solved);
      if (solved) {
        const title = document.createElement('strong');
        title.textContent = '✓ Challenge completed!';
        const detail = used.size === 1 ? 'You traced the line.' : `You traced all ${used.size} lines.`;
        status.replaceChildren(title, ' ' + detail);
        return;
      }
      const progress = `${used.size} of ${edges.length} lines. `;
      const state = here === undefined ? 'Choose a starting dot.' :
        !next.length ? `Dead end at dot ${dots[here].dataset.name}. Undo or reset to try again.` :
        `At dot ${dots[here].dataset.name}. Next: ${next.join(', ')}.`;
      status.textContent = progress + (message ? message + ' ' : '') + state;
    }

    function moveTo(index) {
      const here = current();
      if (index === here) return true;
      const used = usedEdges();
      if (used.size === edges.length) return false;
      if (here !== undefined) {
        const edge = edgeBetween(here, index);
        if (!edge || (!repeat && used.has(edge))) {
          paint(edge ? 'That line is already used.' : 'Those dots are not connected.');
          return false;
        }
      }
      path.push(index);
      paint();
      return true;
    }

    function endDrag() {
      if (!drag) return;
      const { target, id } = drag;
      preview.remove();
      drag = undefined;
      if (target.hasPointerCapture(id)) target.releasePointerCapture(id);
    }

    function selectPanel(index) {
      endDrag();
      // Switching starts fresh, including the hidden drawing's current marker.
      if (panel) {
        dots.forEach(dot => {
          dot.removeAttribute('aria-current');
          dot.removeAttribute('data-visited');
          labelDot(dot);
        });
        edges.forEach(edge => edge.el.removeAttribute('data-traced'));
      }
      panel = panels[index];
      panels.forEach(p => p.hidden = p !== panel);
      dots = [...panel.querySelectorAll('[data-trace-dot]')];
      edges = [...panel.querySelectorAll('[data-trace-line]')].map(el =>
        ({ el, a: Number(el.dataset.from), b: Number(el.dataset.to) }));
      path = [];
      paint();
    }

    // Project the pointer onto the nearest available segment. Only arriving
    // at a dot commits a move. A preview never enters the path or live region.
    function previewAt(e) {
      const svg = panel.querySelector('svg');
      const box = svg.getBoundingClientRect();
      const scale = box.width / 300;
      const x = (e.clientX - box.left) / scale, y = (e.clientY - box.top) / scale;
      const here = current();
      let best, tolerance = 32;
      for (const { a, b, el } of edges) {
        if (a !== here && b !== here) continue;
        const from = a === here ? 1 : 2, to = 3 - from;
        const x1 = el['x' + from].baseVal.value, y1 = el['y' + from].baseVal.value;
        const dx = el['x' + to].baseVal.value - x1, dy = el['y' + to].baseVal.value - y1;
        const t = ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy);
        if (t <= 0 || t >= 1) continue;
        const x2 = x1 + t * dx, y2 = y1 + t * dy;
        const distance = scale * Math.hypot(x - x2, y - y2);
        // Favour the current segment slightly when retreating near a fork.
        const score = distance - (drag.segment === el ? 8 : 0);
        if (distance <= 32 && score < tolerance) {
          tolerance = score;
          best = el.hasAttribute('data-traced') ? null : { el, coords: { x1, y1, x2, y2 } };
        }
      }
      drag.segment = best?.el;
      if (!best) return preview.remove();
      for (const [key, value] of Object.entries(best.coords)) preview.setAttribute(key, value);
      if (!preview.parentNode) svg.append(preview);
    }

    // Pointer capture keeps movement on the starting button. Hit test the swept
    // segment in screen coordinates so a quick move can still pass through a dot.
    function traceTo(e) {
      if (drag?.id !== e.pointerId) return;
      if (drag.tapOnly) {
        if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 12) drag.moved = true;
        return;
      }
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      const length2 = dx * dx + dy * dy;
      if (!length2) return;
      const hits = dots.map((dot, index) => {
        const box = dot.getBoundingClientRect();
        const x = box.x + box.width / 2, y = box.y + box.height / 2;
        const t = Math.max(0, Math.min(1, ((x - drag.x) * dx + (y - drag.y) * dy) / length2));
        const distance = Math.hypot(x - drag.x - t * dx, y - drag.y - t * dy);
        return { index, t, distance, radius: Math.min(box.width, box.height) / 2 };
      }).filter(hit => hit.distance <= hit.radius).sort((a,b) => a.t - b.t || a.distance - b.distance);
      for (const hit of hits) {
        if (hit.index !== drag.lastDot) {
          moveTo(hit.index);
          drag.lastDot = hit.index;
        }
      }
      previewAt(e);
      drag.x = e.clientX;
      drag.y = e.clientY;
    }

    for (const p of panels) {
      for (const dot of p.querySelectorAll('[data-trace-dot]')) {
        const index = Number(dot.dataset.traceDot);
        dot.addEventListener('pointerdown', e => {
          if (drag || !e.isPrimary || e.button !== 0) return;
          const tapOnly = current() !== undefined && current() !== index;
          if (!tapOnly && !moveTo(index)) return;
          dot.setPointerCapture(e.pointerId);
          drag = { target: dot, id: e.pointerId, x: e.clientX, y: e.clientY, lastDot: index, tapOnly };
        });
        dot.addEventListener('pointermove', traceTo);
        dot.addEventListener('pointerup', e => {
          if (drag?.id !== e.pointerId) return;
          traceTo(e);
          if (drag.tapOnly && !drag.moved) moveTo(index);
          endDrag();
        });
        for (const type of ['pointercancel', 'lostpointercapture'])
          dot.addEventListener(type, e => { if (drag?.id === e.pointerId) endDrag(); });
        // Pointer selection happened on pointerdown; the synthesized click must
        // not repeat it. Native keyboard / assistive activation has detail zero.
        dot.addEventListener('click', e => {
          if (e.detail === 0 && !drag) moveTo(index);
        });
        dot.hidden = false;
      }
      p.querySelectorAll('[data-trace-static-dot]').forEach(el => el.setAttribute('display', 'none'));
    }
    root.querySelector('[data-trace-switch]')?.addEventListener('change', e => selectPanel(Number(e.target.value)));
    undo.addEventListener('click', () => { endDrag(); path.pop(); paint(); });
    reset.addEventListener('click', () => { endDrag(); path = []; paint(); });
    if (hint) hint.addEventListener('click', () => {
      const shown = hint.getAttribute('aria-pressed') !== 'true';
      hint.setAttribute('aria-pressed', String(shown));
      hint.textContent = shown ? 'Hide line counts' : 'Show line counts';
      root.querySelectorAll('[data-trace-degree]').forEach(el => {
        el.hidden = !shown;
        labelDot(el.parentElement);
      });
    });
    window.addEventListener('blur', endDrag);
    window.addEventListener('pagehide', endDrag);
    selectPanel(Number(root.querySelector('[data-trace-switch]')?.value ?? 0));
    root.querySelector('[data-trace-fallback]').hidden = true;
    root.querySelector('[data-trace-actions]').hidden = false;
    ui.hidden = false;
  }
}
