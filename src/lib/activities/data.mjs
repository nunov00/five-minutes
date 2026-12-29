// Static activities 1.0.0. Accept decoded, inert data only.
export const figureTypes = Object.freeze(['scale-compare', 'number-model', 'observation']);
const object = (v) =>
  v !== null &&
  typeof v === 'object' &&
  !Array.isArray(v) &&
  [Object.prototype, null].includes(Object.getPrototypeOf(v));
const only = (v, names) => Object.keys(v).every((key) => names.includes(key));
// Questions and alternatives also allow line breaks and tabs in plain text.
export const validText = (v, max) =>
  typeof v === 'string' &&
  v.trim().length > 0 &&
  v.length <= max &&
  !/[<>`]|!\[|\[[^\]]*\]\(|\*\*|(?:^|\n)\s*(?:#|[-*]\s)|[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(
    v,
  );

// Figure fields and individual replies must fit on one source line.
const plain = (text, limit) => validText(text, limit) && !/[\r\n\t]/.test(text);
const unique = (labels) =>
  new Set(labels.map((s) => s.trim().toLowerCase().replace(/\s+/g, ' '))).size === labels.length;

/** Return diagnostic strings for the host's build and editorial checks. */
export function validateFigure(type, data) {
  if (!object(data)) return ['Expected a structured toolkit data mapping.'];
  if (type === 'observation') {
    const { prompt, steps, result, why } = data;
    return only(data, ['prompt', 'steps', 'result', 'why']) &&
      plain(prompt, 120) &&
      Array.isArray(steps) &&
      steps.length >= 1 &&
      steps.length <= 4 &&
      Array.from(steps).every((step) => plain(step, 140)) &&
      unique(steps) &&
      plain(result, 180) &&
      plain(why, 240)
      ? []
      : ['Supply a prompt, 1–4 short steps, an expected observation and an explanation.'];
  }
  if (type === 'number-model') {
    const { rule, input, output, stops } = data;
    return only(data, ['rule', 'input', 'output', 'stops']) &&
      ['doubling', 'square'].includes(rule) &&
      plain(input, 30) &&
      plain(output, 30) &&
      unique([input, output]) &&
      Array.isArray(stops) &&
      stops.length >= 2 &&
      stops.length <= 6 &&
      Array.from(stops).every(
        (s, i) =>
          object(s) &&
          only(s, ['value', 'note']) &&
          plain(s.note, 160) &&
          Number.isInteger(s.value) &&
          (rule === 'square' ? s.value >= 1 && s.value <= 32 : s.value >= 0 && s.value <= 10) &&
          (!i || s.value > stops[i - 1].value),
      )
      ? []
      : ['Use a known rule, distinct labels and 2–6 increasing, annotated integer inputs.'];
  }
  if (type === 'scale-compare') {
    const { fixed, moving } = data;
    const measure = (v) =>
      object(v) &&
      only(v, ['label', 'value']) &&
      plain(v.label, 26) &&
      Number.isFinite(v.value) &&
      v.value >= 0.001 &&
      v.value <= 1_000_000;
    return only(data, ['shape', 'fixed', 'moving', 'unit']) &&
      ['disc', 'square'].includes(data.shape) &&
      plain(data.unit, 12) &&
      measure(fixed) &&
      measure(moving) &&
      unique([fixed.label, moving.label]) &&
      Math.max(fixed.value, moving.value) <= 4 * Math.min(fixed.value, moving.value)
      ? []
      : ['Use two distinct labelled lengths within a factor of four and the same unit.'];
  }
  return ['Unknown activity type.'];
}

// Optional, one plain-language response per prediction in the same order.
export function validResponses(activity) {
  if (!object(activity)) return false;
  if (!Object.hasOwn(activity, 'responses')) return true;
  const { options, responses } = activity;
  return (
    Array.isArray(options) &&
    options.length <= 4 &&
    Array.isArray(responses) &&
    responses.length === options.length &&
    Array.from(responses).every((note) => plain(note, 180)) &&
    unique(responses)
  );
}

export function validPrediction(activity) {
  if (!object(activity) || !only(activity, ['prompt', 'options', 'answer', 'explanation', 'responses']))
    return false;
  const { prompt, options, answer, explanation } = activity;
  return (
    validText(prompt, 140) &&
    validText(explanation, 400) &&
    Array.isArray(options) &&
    options.length >= 2 &&
    options.length <= 4 &&
    Array.from(options).every((o) => validText(o, 80)) &&
    unique(options) &&
    Number.isInteger(answer) &&
    answer >= 0 &&
    answer < options.length &&
    validResponses(activity)
  );
}
