import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { nextBacklogEntry, parseBacklog } from './editorial-backlog.mjs';
import { isValidTimestamp } from './publication-time.mjs';
import { rollingCycle, weeklyCycle } from './weekly-cycle.mjs';

const fields = new Set(['key', 'kind', 'slug', 'title', 'state', 'priority', 'queuedAt', 'reason', 'criteria']);

// Run from trusted main. Reviewers verify the pitches and their independence in the PR.
export function verifyQueueDiscovery(baseText, headText, selection, pitches, now = Date.now()) {
  const base = parseBacklog(baseText), head = parseBacklog(headText);
  const assessed = head.pipeline?.assessedAt, current = new Date(now).valueOf();
  if (!assessed || weeklyCycle(assessed).day !== selection || Date.parse(assessed) > current
    || (base.pipeline && Date.parse(assessed) <= Date.parse(base.pipeline.assessedAt))
    || rollingCycle(selection, now).age > 10) throw new Error('Stale or invalid selection assessment.');
  if (JSON.stringify(head.entries.slice(0, base.entries.length)) !== JSON.stringify(base.entries))
    throw new Error('Keep every existing queue record unchanged and in order.');

  const registry = JSON.parse(readFileSync(new URL('../src/content/route-ownership.json', import.meta.url), 'utf8'));
  const reserved = new Set(Object.keys(registry));
  for (const entry of base.entries) {
    reserved.add(entry.slug);
    if (entry.destinationSlug) reserved.add(entry.destinationSlug);
    for (const alias of entry.legacySlugs ?? []) reserved.add(alias);
  }
  if (pitches.length !== 6 || new Set(pitches.slice(0, 3)).size !== 3 || new Set(pitches.slice(3)).size !== 3)
    throw new Error('Supply three distinct keys per provider.');
  for (const key of pitches) {
    if (!/^idea-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(key) || reserved.has(key.slice(5)) || base.entries.some(e => e.key === key))
      throw new Error('Each pitch needs a fresh idea-<slug> key and unclaimed route.');
  }

  const additions = head.entries.slice(base.entries.length);
  if (additions.length > 5) throw new Error('At most five new ideas may be appended.');
  for (const entry of additions) {
    if (!pitches.includes(entry.key) || entry.key !== `idea-${entry.slug}` || !head.pipeline.ranking.some(b => b.key === entry.key))
      throw new Error('Only shortlisted pitches may be added under their proposed keys and slugs.');
    if (entry.kind !== 'new' || entry.state !== 'queued' || entry.priority < 1
      || Object.keys(entry).some(k => !fields.has(k))
      || (entry.title !== undefined && (typeof entry.title !== 'string' || !entry.title.trim())))
      throw new Error('Append only queued new ideas with ordinary priority and no publication history.');
    // The second trio can reach the queue after the original Zurich assessment day.
    if (!isValidTimestamp(entry.queuedAt) || weeklyCycle(entry.queuedAt).day < selection || Date.parse(entry.queuedAt) > current)
      throw new Error('New ideas require an actual queuedAt during this selection.');
  }
  const winner = nextBacklogEntry(head);
  if (!winner || winner.key !== head.pipeline.ranking[0]?.key) throw new Error('Require a first eligible ranked entry.');
  return winner.key;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [base, head, selection, ...pitches] = process.argv.slice(2);
    if (pitches.length !== 6) throw new Error('Usage: queue-discovery.mjs BASE.json HEAD.json YYYY-MM-DD CODEX_1 CODEX_2 CODEX_3 CLAUDE_1 CLAUDE_2 CLAUDE_3');
    console.log(verifyQueueDiscovery(readFileSync(base, 'utf8'), readFileSync(head, 'utf8'), selection, pitches));
  } catch (error) {
    console.error(`queue-discovery: FAIL: ${error.message}`);
    process.exitCode = 1;
  }
}
