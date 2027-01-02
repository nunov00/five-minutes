import { validateFigure, validPrediction, validText } from './data.mjs';

// Keep dynamic text out of markup and attribute syntax, including quoted labels.
const escape = (text) =>
  text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
function checkId(id) {
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(id))
    throw new TypeError('Expected a page-unique identifier.');
}

export function renderFigure(type, data, alt, id, options = {}) {
  checkId(id);
  const errors = validateFigure(type, data);
  if (errors.length) throw new TypeError(errors.join(' '));
  if (!validText(alt, 200)) throw new TypeError('Expected a short text alternative.');
  const label = escape(alt);
  if (type === 'path-tracing') return tracing(data, label, id, options);
  if (type === 'observation') return observation(data, label);
  if (type === 'scale-compare') return comparison(data, label);
  return model(data, label, id);
}

function observation({ prompt, steps, result, why }, alt) {
  return `<section class="observation" data-observation="steps" aria-label="${alt}">
    <p class="cue">Try it where you are</p>
    <strong>${escape(prompt)}</strong>
    <ol>${steps.map((step) => `<li>${escape(step)}</li>`).join('')}</ol>
    <details>
      <summary>See what happens and why</summary>
      <p>${escape(result)}</p>
      <p>${escape(why)}</p>
    </details>
    <small>Can’t try it? Open the result above.</small>
  </section>`;
}

function comparison({ shape, fixed, moving, unit }, alt) {
  const size = (item) => (42 * item.value) / Math.max(fixed.value, moving.value) + '%';
  const key = (item) =>
    `<div><i aria-hidden="true"></i>${escape(item.label)} <strong>${item.value} ${escape(unit)}</strong></div>`;
  return `<div class="scale-study" data-scale-study="length">
    <p class="dimension">${shape === 'disc' ? 'Diameter' : 'Side length'} · ${escape(unit)}</p>
    <div class="keys">${key(fixed)}${key(moving)}</div>
    <div class="board ${shape}">
      <div class="fixed" style="width:${size(fixed)}"></div>
      <div class="moving" style="width:${size(moving)}" data-piece data-name="${escape(moving.label)}">
        <span aria-hidden="true">↔</span>
      </div>
    </div>
    <span class="scale-alt" role="img" aria-label="${alt}"></span>
    <div class="actions" hidden>
      <button type="button" class="button" data-align>Overlap</button>
      <button type="button" class="button button-secondary" data-apart>Reset</button>
    </div>
    <p class="hint" hidden>Slide the striped shape over the solid one.</p>
  </div>`;
}

/** Validated integer stops only. Alternate growth along the two axes when doubling. */
export function modelGrid(rule, input) {
  if (rule === 'square') return { columns: input, rows: input, total: input * input };
  return { columns: 2 ** Math.ceil(input / 2), rows: 2 ** Math.floor(input / 2), total: 2 ** input };
}

function model({ rule, input, output, stops }, alt, id) {
  const cases = stops.map((stop) => ({ ...stop, ...modelGrid(rule, stop.value) }));
  const { columns, rows } = cases.at(-1);
  const grids = cases.map(
    (c, i) =>
      `<rect data-grid ${i ? 'data-off="yes"' : ''} y="${(rows - c.rows) * 10}" width="${c.columns * 10}" height="${c.rows * 10}" fill="url(#${id}-cell)"></rect>`,
  );
  const choices = cases.map(
    (c, i) =>
      `<label><input type="radio" name="${id}-input" value="${i}" ${i ? '' : 'checked'} autocomplete="off"><span>${c.value}</span></label>`,
  );
  const outcomes = cases.map(
    (c) =>
      `<div data-outcome><strong>${escape(input)} ${c.value} → ${escape(output)} ${c.total.toLocaleString('en')}</strong><p>${escape(c.note)}</p></div>`,
  );
  return `<div class="model" data-model="grid">
    <div class="paper" role="img" aria-label="${alt}">
      <svg viewBox="0 0 ${columns * 10} ${rows * 10}" aria-hidden="true">
        <defs><pattern id="${id}-cell" width="10" height="10" patternUnits="userSpaceOnUse">
          <rect x=".6" y=".6" width="8.8" height="8.8" rx="1.8" fill="currentColor"></rect>
        </pattern></defs>
        <rect width="100%" height="100%" opacity=".13" fill="url(#${id}-cell)"></rect>
        ${grids.join('')}
      </svg>
    </div>
    <small>The grid shows the first case.</small>
    <fieldset hidden><legend>${escape(input)}</legend>${choices.join('')}</fieldset>
    <div class="outcomes" role="status" aria-atomic="true">${outcomes.join('')}</div>
  </div>`;
}

export function renderPrediction(activity, id) {
  checkId(id);
  if (!validPrediction(activity))
    throw new TypeError('Check the question, choices, responses, answer and explanation.');
  const { prompt, options, answer, explanation, responses } = activity;
  const labels = options.map(escape);
  const choices = labels.map(
    (label, i) =>
      `<label class="activity-choice" for="${id}-choice-${i}"><input type="radio" id="${id}-choice-${i}" name="${id}-choice" value="${i}" autocomplete="off"><span>${label}</span></label>`,
  );
  const reasons = responses?.map(
    (note, i) => `<div><dt>${labels[i]}</dt><dd>${escape(note)}</dd></div>`,
  );
  return `<details data-activity="prediction">
    <summary>${responses ? escape(prompt) : 'What do you think?'}</summary>
    ${responses ? '' : `<p class="activity-prompt">${escape(prompt)}</p>`}
    <p data-activity-static>Decide before you reveal.</p>
    <p data-activity-js hidden>Choose an option to see the explanation.</p>
    <ul class="activity-plain-options" data-activity-static>${labels.map((label) => `<li>${label}</li>`).join('')}</ul>
    <fieldset data-activity-choices hidden><legend>Choose one</legend>${choices.join('')}</fieldset>
    <p data-activity-selection aria-live="polite" aria-atomic="true"></p>
    <details data-activity-reveal>
      <summary>Reveal the explanation</summary>
      ${reasons ? `<dl data-reasons>${reasons.join('')}</dl>` : ''}
      <p><strong>${labels[answer]}</strong></p>
      <p>${escape(explanation)}</p>
    </details>
  </details>`;
}

// Decorative strokes never participate in hit testing or path validation.
function sketch(p, q) {
  const dx = q.x - p.x, dy = q.y - p.y;
  const length = Math.hypot(dx, dy);
  const at = (t, offset) => [p.x + t*dx - offset*dy/length, p.y + t*dy + offset*dx/length]
    .map(v => v.toFixed(1)).join(' ');
  return `<g data-trace-sketch><path d="M${at(0, -1)} Q${at(.45, -3)} ${at(1, 0)} M${at(.06, 1.7)} Q${at(.54, 3.3)} ${at(.98, 1)}"/>
    <path d="M${at(.03, -3)} L${at(.86, -2)} M${at(.18, 3)} L${at(.95, 1.5)} M${at(.28, 0)} L${at(.74, 1)}"/></g>`;
}

function tracing({ drawings, allowRepeat = false, degreeHint = false }, alt, id,
                 { theme = 'classic', accentLines = [] }) {
  if (!['classic', 'notebook'].includes(theme)) throw new TypeError('Unknown tracing theme.');
  const matches = (a, b) => pair => Array.isArray(pair) && pair.length === 2 && pair.includes(a) && pair.includes(b);
  if (!Array.isArray(accentLines) || !Array.from(accentLines).every(pair =>
    drawings.some(d => d.lines.some(([a,b]) => matches(a,b)(pair)))))
    throw new TypeError('Expected existing connections for accent lines.');
  const notebook = theme === 'notebook';
  const rule = allowRepeat ? 'Trace every line. You may use a line again.' : 'Trace every line without using any line twice.';
  const panels = drawings.map(({ label, dots, lines, solution }, i) => {
    const index = name => dots.findIndex(dot => dot.id === name);
    const degree = name => lines.filter(line => line.includes(name)).length;
    const segments = lines.map(([a,b]) => {
      const p = dots[index(a)], q = dots[index(b)];
      const accent = notebook && accentLines.some(matches(a,b)) ? ' data-trace-accent' : '';
      return `<line data-trace-line${accent} data-from="${index(a)}" data-to="${index(b)}" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"/>${notebook ? sketch(p, q) : ''}`;
    }).join('');
    const staticDots = dots.map(({id,x,y}) => `<g data-trace-static-dot><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y}">${escape(id)}</text></g>`).join('');
    const buttons = dots.map(({id: name,x,y}, n) =>
      `<button type="button" data-trace-dot="${n}" data-name="${escape(name)}" aria-label="Dot ${escape(name)}" style="left:${x/3}%;top:${y/3}%" hidden><span>${escape(name)}</span><span data-trace-degree hidden>${degree(name)}</span></button>`).join('');
    const route = solution ? ` data-trace-route="${solution.map(index).join(' ')}"` : '';
    return `<section data-trace-panel="${i}"${route} aria-label="${escape(label)}">
      <strong data-trace-title>${escape(label)} · ${lines.length} lines</strong>
      <div data-trace-board${notebook ? ' data-trace-theme="notebook"' : ''}>
        <svg viewBox="0 0 300 300" width="300" height="300" aria-hidden="true">${segments}${staticDots}</svg>
        ${buttons}
      </div>
      <details><summary>Drawing connections</summary><ul>${dots.map(({id}) =>
        `<li>Dot ${escape(id)}: ${lines.filter(line => line.includes(id)).map(line => escape(line.find(n => n !== id))).join(', ')}</li>`).join('')}</ul></details>
    </section>`;
  }).join('');
  return `<section data-path-tracing data-repeat="${allowRepeat}" aria-label="${alt}">
    <p>${rule} Crossings without a dot are not junctions.</p>
    <p data-trace-fallback>Try each drawing on paper, or trace the lines with a finger. Revisit dots as needed without lifting your pen.</p>
    <div data-trace-interactive hidden>
      <p>Start on any dot. Drag through connected dots or tap them in order. Resume a drag from the current dot. Use Tab and Enter or Space with a keyboard.</p>
      ${drawings.length > 1 ? `<label for="${id}-drawing">Drawing</label> <select id="${id}-drawing" data-trace-switch>${drawings.map((d,i) => `<option value="${i}">${escape(d.label)}</option>`).join('')}</select>` : ''}
      <p data-trace-status role="status" aria-atomic="true"></p>
    </div>
    ${panels}
    <div data-trace-actions hidden>${drawings.some(d => d.solution) ? `
      <button type="button" data-trace-show hidden>Show me</button>
      <button type="button" data-trace-stop hidden>Stop</button>` : ''}
      <button type="button" data-trace-undo>Undo</button>
      <button type="button" data-trace-reset>Reset</button>
      ${degreeHint ? '<button type="button" data-trace-hint aria-pressed="false">Show line counts</button>' : ''}
    </div>
  </section>`;
}
