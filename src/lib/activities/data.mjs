// Static activities 1.5.0. Accept decoded, inert data only.
export const figureTypes = Object.freeze(['scale-compare', 'number-model', 'observation', 'path-tracing']);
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
  if (type === 'path-tracing') return validateTracing(data);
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

// Small, straight, undirected graphs in a fixed 300 × 300 coordinate space.
function validateTracing(data) {
  const { drawings, allowRepeat = false, degreeHint = false } = data;
  const validDrawing = (drawing) => {
    if (!object(drawing) || !only(drawing, ['label', 'dots', 'lines', 'solution'])) return false;
    const { label, dots, lines } = drawing;
    if (!plain(label, 40) || !Array.isArray(dots) || dots.length < 2 || dots.length > 12 ||
        !Array.isArray(lines) || lines.length < 1 || lines.length > 30) return false;
    if (!Array.from(dots).every((dot, i) => object(dot) && only(dot, ['id', 'x', 'y']) &&
        typeof dot.id === 'string' && /^[A-Za-z0-9]{1,3}$/.test(dot.id) &&
        Number.isInteger(dot.x) && dot.x >= 30 && dot.x <= 270 &&
        Number.isInteger(dot.y) && dot.y >= 30 && dot.y <= 270 &&
        dots.slice(0, i).every(other => Math.hypot(dot.x - other.x, dot.y - other.y) >= 60))) return false;
    const ids = dots.map(dot => dot.id);
    if (!unique(ids)) return false;
    if (!Array.from(lines).every(line => Array.isArray(line) && line.length === 2 &&
        ids.includes(line[0]) && ids.includes(line[1]) && line[0] !== line[1])) return false;
    if (new Set(lines.map(line => [...line].sort().join('-'))).size !== lines.length) return false;
    // Show Me is opt-in. Stop precisely at coverage of the final distinct edge.
    if (Object.hasOwn(drawing, 'solution')) {
      const route = drawing.solution;
      if (!Array.isArray(route) || route.length < lines.length + 1 || route.length > 121) return false;
      const used = new Set();
      for (let i = 1; i < route.length; i++) {
        const a = route[i-1], b = route[i];
        const edge = lines.findIndex(pair => pair.includes(a) && pair.includes(b));
        if (a === b || edge < 0 || used.size === lines.length || (!allowRepeat && used.has(edge))) return false;
        used.add(edge);
      }
      if (used.size !== lines.length) return false;
    }
    // Every dot must be reachable. Keep unrelated dots away from a segment, and split explicit junctions.
    const reached = new Set([ids[0]]);
    for (const _ of ids) for (const [a, b] of lines) {
      if (reached.has(a) || reached.has(b)) { reached.add(a); reached.add(b); }
    }
    if (reached.size !== ids.length) return false;
    return lines.every(([a, b]) => {
      const p = dots[ids.indexOf(a)], q = dots[ids.indexOf(b)];
      const dx = q.x - p.x, dy = q.y - p.y;
      return dots.every(r => {
        if (r.id === a || r.id === b) return true;
        const t = Math.max(0, Math.min(1, ((r.x - p.x) * dx + (r.y - p.y) * dy) / (dx*dx + dy*dy)));
        return Math.hypot(r.x - p.x - t * dx, r.y - p.y - t * dy) >= 35;
      });
    });
  };
  return only(data, ['drawings', 'allowRepeat', 'degreeHint']) &&
    typeof allowRepeat === 'boolean' && typeof degreeHint === 'boolean' &&
    Array.isArray(drawings) && drawings.length >= 1 && drawings.length <= 4 &&
    Array.from(drawings).every(validDrawing) && unique(drawings.map(d => d.label))
    ? [] : ['Use 1–4 named connected drawings with 2–12 separated dots, 1–30 distinct undirected lines, and optional boolean repeat and degree hints. Split lines at explicit junctions. Optional solutions must cover every line, respect repeats and end on completion within 120 moves.'];
}
