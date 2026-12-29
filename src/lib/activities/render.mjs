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

export function renderFigure(type, data, alt, id) {
  checkId(id);
  const errors = validateFigure(type, data);
  if (errors.length) throw new TypeError(errors.join(' '));
  if (!validText(alt, 200)) throw new TypeError('Expected a short text alternative.');
  const label = escape(alt);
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
