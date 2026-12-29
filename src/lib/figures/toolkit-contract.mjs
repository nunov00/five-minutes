/** Closed, application-owned symbols. Lesson data never supplies drawing commands. */
export const FIGURE_SYMBOLS = Object.freeze({
  source: 'M8 32h48M40 16l16 16-16 16M8 20v24',
  filter: 'M8 12h48L38 34v18H26V34Z',
  container: 'M12 12v40h40V12M12 32h40',
  output: 'M8 12h20v40H8M30 32h26M42 18l14 14-14 14',
  energy: 'M36 6 14 36h16l-2 22 22-32H34Z',
  clock: 'M32 8a24 24 0 1 0 0 48 24 24 0 1 0 0-48M32 16v16l14 8',
  sensor: 'M8 32c12-24 36-24 48 0-12 24-36 24-48 0ZM32 24a8 8 0 1 0 0 16 8 8 0 1 0 0-16',
  adjustment: 'M12 16h40M12 32h40M12 48h40M24 10v12M42 26v12M30 42v12',
  person: 'M32 8a8 8 0 1 0 0 16 8 8 0 1 0 0-16M32 24v20M16 34l16-8 16 8M20 56l12-12 12 12',
  object: 'M12 18 32 8l20 10v28L32 56 12 46ZM12 18l20 10 20-10M32 28v28',
  document: 'M14 8h26l10 10v38H14ZM38 8v14h12M22 32h20M22 42h20',
  decision: 'M32 6 58 32 32 58 6 32ZM24 24c0-12 22-10 16 2l-8 6v6M32 46v1',
  cable: 'M24 8h16v14H24ZM28 8V3M36 8V3M32 22v10c0 12-20 8-20 18 0 8 10 10 20 10h18',
  device: 'M14 14h36v26H14ZM6 46h52l-4 6H10Z',
});
export const TOOLKIT_TYPES = Object.freeze(['concept-flow', 'orbital-motion', 'limit-chain', 'scale-compare', 'number-model', 'observation']);
const object = v => v !== null && typeof v === 'object' && !Array.isArray(v)
  && [Object.prototype, null].includes(Object.getPrototypeOf(v));
const only = (v, names) => Object.keys(v).every(key => names.includes(key));
const plain = (v, max) => typeof v === 'string' && v.trim().length > 0 && v.length <= max
  && !/[<>`]|!\[|\[[^\]]*\]\(|\*\*|(?:^|\n)\s*(?:#|[-*]\s)|[\u0000-\u001f]/.test(v);
const barValue = item => typeof item.value === 'number' && Number.isFinite(item.value)
  && item.value >= 0 && item.value <= 1_000_000_000 && plain(item.display, 16);
const unique = labels => new Set(labels.map(s => s.trim().toLowerCase().replace(/\s+/g, ' '))).size === labels.length;

/** Returns plain diagnostic strings; used by both the canonical loader and trusted-base guard.
 * @param {string} type
 * @param {unknown} data
 * @returns {string[]}
 */
export function validateToolkitData(type, data) {
  if (!object(data)) return ['Expected a structured toolkit data mapping.'];
  if (type === 'observation') {
    const {prompt,steps,result,why} = data;
    return only(data,['prompt','steps','result','why']) && plain(prompt,120)
      && Array.isArray(steps) && steps.length >= 1 && steps.length <= 4
      && steps.every(step=>plain(step,140)) && unique(steps) && plain(result,180) && plain(why,240)
      ? [] : ['Supply a prompt, 1–4 short steps, an expected observation and an explanation.'];
  }
  if (type === 'number-model') {
    const {rule,input,output,stops} = data;
    return only(data,['rule','input','output','stops']) && ['doubling','square'].includes(rule)
      && plain(input,30) && plain(output,30) && unique([input,output])
      && Array.isArray(stops) && stops.length >= 2 && stops.length <= 6
      && stops.every((s,i) => object(s) && only(s,['value','note']) && plain(s.note,160)
        && Number.isInteger(s.value) && (rule==='square' ? s.value>=1 && s.value<=32 : s.value>=0 && s.value<=10)
        && (!i || s.value>stops[i-1].value)) ? [] : ['Use a known rule, distinct labels and 2–6 increasing, annotated integer inputs.'];
  }
  if (type === 'scale-compare') {
    const {fixed, moving} = data;
    const measure = v => object(v) && only(v, ['label', 'value']) && plain(v.label, 26)
      && Number.isFinite(v.value) && v.value >= 0.001 && v.value <= 1_000_000;
    return only(data, ['shape','fixed','moving','unit']) && ['disc','square'].includes(data.shape)
      && plain(data.unit, 12) && measure(fixed) && measure(moving) && unique([fixed.label,moving.label])
      && Math.max(fixed.value,moving.value) <= 4 * Math.min(fixed.value,moving.value)
      ? [] : ['Use two distinct labelled lengths within a factor of four and the same unit.'];
  }
  if (type === 'orbital-motion') {
    return only(data, ['style']) && data.style === 'shared-free-fall' ? [] : ['Unknown orbital-motion style or fields.'];
  }
  if (type === 'concept-flow') {
    if (!only(data, ['pattern', 'nodes', 'stepNotes']) || !['sequence', 'cycle', 'branch'].includes(data.pattern)) return ['Expected an approved concept-flow pattern.'];
    const min = data.pattern === 'sequence' ? 2 : 3;
    if (!Array.isArray(data.nodes) || data.nodes.length < min || data.nodes.length > (data.pattern==='branch'?3:4)) return ['Sequences require 2–4 nodes, cycles 3–4, and a branch exactly one source and two outcomes.'];
    if (!data.nodes.every(n => object(n) && only(n, ['label', 'symbol']) && plain(n.label, 28)
      && typeof n.symbol === 'string' && Object.hasOwn(FIGURE_SYMBOLS, n.symbol))) return ['Each node needs a bounded label and an approved semantic symbol.'];
    if (!unique(data.nodes.map(n => n.label))) return ['Concept-flow labels must be unique.'];
    if ('stepNotes' in data && (data.pattern !== 'sequence' || !Array.isArray(data.stepNotes)
      || data.stepNotes.length !== data.nodes.length || !data.stepNotes.every(note => plain(note, 120)))) {
      return ['Only a sequence can have step notes. Supply one short explanation per node.'];
    }
    return [];
  }
  if (type === 'limit-chain') {
    if (!only(data, ['style', 'links', 'result', 'unit']) || data.style !== 'lowest-wins'
      || (data.unit !== undefined && !plain(data.unit, 40))) return ['Expected a lowest-wins limit chain with a bounded optional unit.'];
    if (!Array.isArray(data.links) || data.links.length < 2 || data.links.length > 4) return ['A limit chain requires 2–4 links.'];
    if (!data.links.every(n => object(n) && only(n, ['label', 'symbol', 'value', 'display']) && plain(n.label, 24)
      && typeof n.symbol === 'string' && Object.hasOwn(FIGURE_SYMBOLS, n.symbol)
      && typeof n.value === 'number' && Number.isFinite(n.value) && n.value > 0 && n.value <= 1_000_000_000
      && plain(n.display, 16))) return ['Each limit-chain link needs a bounded label, an approved symbol, a positive value and a display value.'];
    if (!object(data.result) || !only(data.result, ['label']) || !plain(data.result.label, 24)) return ['A limit chain needs a bounded result label; the application computes its value.'];
    if (!unique([...data.links.map(n => n.label), data.result.label])) return ['Limit-chain labels must be unique.'];
    return [];
  }
  if (type === 'comparison-bars') {
    if (!only(data, ['style', 'items', 'unit', 'explore']) || data.style !== 'proportional'
      || (data.unit !== undefined && !plain(data.unit, 40))) return ['Expected proportional bars with a bounded optional unit.'];
    if (!Array.isArray(data.items) || data.items.length < 2 || data.items.length > 6) return ['Proportional bars require 2–6 items.'];
    if (!data.items.every(n => object(n) && only(n, ['label', 'value', 'display']) && plain(n.label, 24)
      && barValue(n))) return ['Invalid proportional-bar label, value or display.'];
    if (!unique(data.items.map(n => n.label)) || !data.items.some(n => n.value > 0)) return ['Bar labels must be unique and at least one value positive.'];
    if ('explore' in data) {
      const e = data.explore;
      if (!object(e) || !only(e, ['label', 'choices']) || !plain(e.label, 40)
        || !Array.isArray(e.choices) || e.choices.length < 2 || e.choices.length > 5
        || !e.choices.every(c => object(c) && only(c, ['label', 'value', 'display', 'note'])
          && plain(c.label, 24) && barValue(c) && plain(c.note, 120))
        || !unique(e.choices.map(c => c.label)) || !e.choices.some(c => c.value !== e.choices[0].value)) {
        return ['Supply 2–5 distinct choices with bounded values, labels and short explanations.'];
      }
      const initial = data.items.at(-1);
      if (initial.value !== e.choices[0].value || initial.display !== e.choices[0].display) {
        return ['The first choice must match the final bar exactly.'];
      }
    }
    return [];
  }
  return ['Unknown toolkit type.'];
}

// Optional, one plain-language response per prediction in the same order.
export function validResponses(activity) {
  if (!Object.hasOwn(activity, 'responses')) return true;
  const {options, responses} = activity;
  return Array.isArray(options) && Array.isArray(responses) && responses.length === options.length
    && responses.every(note => plain(note, 180)) && unique(responses);
}
