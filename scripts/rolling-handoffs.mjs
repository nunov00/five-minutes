import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { isValidTimestamp } from './publication-time.mjs';
import { DISCUSSION_LIMITS_FROM, HANDOFFS_FROM, rollingCycle, weeklyCycle } from './weekly-cycle.mjs';

const fail = message => { throw new Error(message); };
const positive = n => Number.isSafeInteger(n) && n > 0;
const text = s => typeof s === 'string' && s.trim().length > 0;
const time = value => {
  if (!isValidTimestamp(value)) fail('Invalid handoff timestamp.');
  return Date.parse(value);
};

export function usesHandoffs(selection) {
  if (HANDOFFS_FROM === null) return false;
  rollingCycle(HANDOFFS_FROM, HANDOFFS_FROM + 'T12:00:00Z');
  return selection >= HANDOFFS_FROM;
}

// Only the trusted coordinator sets this for the guard process. A snapshot
// cannot set or override discussion policy. Read afresh on every assessment.
function discussionLimits(selection) {
  rollingCycle(DISCUSSION_LIMITS_FROM, DISCUSSION_LIMITS_FROM + 'T12:00:00Z');
  // Frozen pre-adoption contract for historical selections, never a fallback.
  if (selection < DISCUSSION_LIMITS_FROM) return { justifyAfter: 3, maxPairs: 5 };
  const raw = process.env.DISCUSSION_LIMITS ?? '';
  if (!/^[1-9]\d* [1-9]\d* [1-9]\d*$/.test(raw)) fail('Missing or invalid discussion limits.');
  const [normal, useful, maximum] = raw.split(' ').map(Number);
  if (![normal, useful, maximum].every(n => positive(n) && n % 2 === 0)
    || normal >= useful || useful >= maximum) fail('Invalid discussion limits.');
  return { justifyAfter: useful / 2, maxPairs: maximum / 2 };
}

// The Manager supplies the complete authenticated #210 history, including
// missed and uncertain attempts. This checks consistency, never authorship.
function checkPairs(input, releasing) {
  const { selection, now, stage, head, prNumber, pairs, queue, author, reviewer } = input;
  if (!usesHandoffs(selection)) fail('Handoffs are inactive for this selection.');
  const today = rollingCycle(selection, now);
  if (input.paused !== false || input.enabled !== true || input.published !== false)
    fail('Pause, task or publication-slot state is unsafe or uncertain.');
  const { justifyAfter, maxPairs } = discussionLimits(selection);
  if (!Array.isArray(pairs) || pairs.length < 1 || pairs.length > maxPairs || pairs[0]?.stage !== 'queue'
    || input.rounds !== undefined) fail('Require one complete ledger within the discussion limit, including the queue.');
  const last = pairs.at(-1);
  if (last?.head !== head || last?.stage !== stage || last?.prNumber !== prNumber)
    fail('Final reservation must match the current stage, PR and head.');

  // Preserve daily limits only for selections predating the shared policy.
  const legacy = selection < DISCUSSION_LIMITS_FROM;
  const days = new Map(), heads = new Map(), ids = new Set();
  let prior = 0, lastQueue, previousHeadAt = 0;
  for (const [i, pair] of pairs.entries()) {
    if (pair?.round !== i + 1 || !positive(pair.prNumber) || typeof pair.head !== 'string'
      || !/^[0-9a-f]{40}$/.test(pair.head)) fail('Invalid reservation or pair numbering.');
    const at = time(pair.reservedAt);
    if (at <= prior || at > time(now) || rollingCycle(selection, pair.reservedAt).age > 10)
      fail('Reservations must be ordered within the ten-day window.');
    // Preflight may propose exactly one new row. Recheck the recorded row
    // with its real comment ID and timestamps before sending any request.
    const proposed = !releasing && pair === last && pair.id === undefined && pair.updatedAt === undefined;
    if (proposed ? pair.reservedAt !== now : !positive(pair.id) || ids.has(pair.id) || pair.updatedAt !== pair.reservedAt)
      fail('Require distinct unedited reservation comments.');
    ids.add(pair.id);
    if (pair.stage === 'queue') {
      if (pair.prNumber !== pairs[0].prNumber || (i && pairs[i-1].stage !== 'queue'))
        fail('The same queue must precede all lessons.');
      lastQueue = pair;
    } else if (pair.stage !== 'lesson' || pair.prNumber !== prNumber || pair.prNumber === pairs[0].prNumber) {
      fail('Require one lesson PR distinct from the queue.');
    }
    if (i && (!legacy || pair.head !== pairs[i-1].head)) previousHeadAt = prior;
    prior = at;
    const day = weeklyCycle(pair.reservedAt).day;
    if (legacy) {
      const key = pair.stage + day;
      const count = (days.get(key) ?? 0) + 1;
      if (count > (pair.stage === 'queue' ? 1 : 3)) fail('Zurich daily review allowance exceeded.');
      days.set(key, count);
      if (heads.get(pair.head) === day) fail('Legacy replacements require a later day.');
    }
    if (heads.has(pair.head) && (!text(pair.reason) || pair.stage !== pairs[i-1].stage
      || pair.head !== pairs[i-1].head)) fail('Replacements need the immediately preceding head, stage and a reason.');
    heads.set(pair.head, day);
    if (pair.round > justifyAfter && (!text(pair.issue) || !text(pair.test))) fail('Record the remaining issue and test before each authorisation.');
  }
  if (!releasing && weeklyCycle(last.reservedAt).day !== today.day) fail('Do not dispatch an old reservation.');
  if (stage === 'lesson') {
    if (queue?.appSlug !== 'claude' || author?.appSlug !== 'chatgpt-codex-connector' || (releasing && reviewer?.appSlug !== 'claude'))
      fail('Require native GitHub app attribution for the queue, author and final review.');
    if (queue.prNumber !== lastQueue.prNumber || queue.head !== lastQueue.head || queue.provider !== 'anthropic'
      || queue.outcome !== 'Ready' || queue.updatedAt !== queue.createdAt || time(queue.createdAt) <= time(lastQueue.reservedAt)
      || time(queue.mergedAt) < time(queue.createdAt) || time(queue.mergedAt) >= time(pairs[lastQueue.round].reservedAt))
      fail('Require the unedited independent Ready review and merge of the last reserved queue before lesson review.');
    if (!positive(author?.id) || ids.has(author.id) || author.authorLogin !== 'nunov00' || author.issueNumber !== prNumber
      || author.receipt?.head !== head || author.receipt.kind !== 'author-quality' || author.receipt.provider !== 'openai'
      || author.createdAt !== author.updatedAt || time(author.createdAt) < time(queue.mergedAt)
      || time(author.createdAt) <= previousHeadAt || time(author.createdAt) > time(last.reservedAt))
      fail('Require the unedited author assessment on the reserved lesson head before handoff.');
    if (releasing && (ids.has(reviewer?.id) || time(reviewer?.createdAt) <= time(last.reservedAt) || rollingCycle(selection, reviewer.createdAt).age > 10))
      fail('Final approval must follow the latest reservation and arrive by day ten.');
  }
  return { selection, stage, prNumber, head, round: last.round, recorded: positive(last.id) };
}

export const assessHandoff = input => checkPairs(input, false);
export const assessHandoffRelease = input => checkPairs(input, true);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv.length !== 3) fail('Usage: rolling-handoffs.mjs <fresh-manager-snapshot.json>');
    console.log(JSON.stringify(assessHandoff(JSON.parse(readFileSync(process.argv[2], 'utf8')))));
  } catch (error) {
    console.error(`rolling-handoffs: FAIL: ${error.message}`);
    process.exitCode = 1;
  }
}
