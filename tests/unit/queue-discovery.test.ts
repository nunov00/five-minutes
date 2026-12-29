import { describe, expect, it } from 'vitest';
import { verifyQueueDiscovery } from '../../scripts/queue-discovery.mjs';

const selection = '2026-12-30', now = Date.parse('2027-01-02T10:00:00Z');
const pitches = ['one', 'two', 'three', 'four', 'five', 'six'].map(slug => `idea-${slug}`);
const idea = (key: string) => ({
  key, kind: 'new', slug: key.slice(5), state: 'queued', priority: 20,
  queuedAt: '2026-12-29T23:04:00Z', reason: 'An everyday puzzle.', criteria: ['Explain the mechanism.'],
});
const brief = (key: string) => ({
  key, headline: 'A puzzle', description: 'A change', hook: 'Why?', rankReason: 'Useful', relevance: 'Evergreen', evidenceUrls: [],
});
const base = {
  version: 1,
  entries: [{ ...idea('idea-old'), queuedAt: '2026-12-29T08:00:00Z', legacySlugs: ['previous'] },
    { ...idea('idea-finished'), state: 'complete', queuedAt: '2026-12-28T14:00:00Z', completedAt: '2026-12-29T15:00:00Z',
      destinationSlug: 'destination', destinationId: '12345678-1234-4234-9234-123456789abc' }],
  pipeline: { assessedAt: '2026-12-29T09:00:00Z', summary: 'Earlier', shortfall: 'Small pool', ranking: [brief('idea-old')] },
};
function proposal(keys: string[] = []) {
  return {
    ...base, entries: [...structuredClone(base.entries), ...keys.map(idea)],
    pipeline: { ...base.pipeline, assessedAt: '2026-12-29T23:05:00Z', ranking: [...keys, 'idea-old'].map(brief) },
  };
}
const check = (head: ReturnType<typeof proposal>, keys = pitches, time = now) =>
  verifyQueueDiscovery(JSON.stringify(base), JSON.stringify(head), selection, keys, time);

describe('queue discovery preflight', () => {
  it('allows an existing winner with zero additions and independent convergence', () => {
    expect(check(proposal(), [...pitches.slice(0, 3), ...pitches.slice(0, 3)])).toBe('idea-old');
  });
  it('allows Claude’s sixth pitch to win with five additions on a later review day', () => {
    const head = proposal(pitches.slice(1).reverse());
    head.entries[2].queuedAt = '2027-01-02T10:00:00Z';
    expect(check(head)).toBe('idea-six');
  });
  it('uses the ranked winner even with new additions and holds an empty selection', () => {
    const head = proposal([pitches[0]]);
    head.pipeline.ranking.reverse();
    expect(check(head)).toBe('idea-old');
    const empty = { ...proposal(), entries: [], pipeline: { ...proposal().pipeline, ranking: [] } };
    expect(() => verifyQueueDiscovery('{"version":1,"entries":[]}', JSON.stringify(empty), selection, pitches, now))
      .toThrow(/first eligible/);
  });
  it('requires three fresh, distinct keys per provider, including unranked pitches', () => {
    expect(() => check(proposal(), pitches.slice(1))).toThrow(/three distinct/);
    for (const key of ['idea-two', 'idea-old', 'idea-previous', 'idea-destination', 'idea-gps-and-relativity', 'bad key'])
      expect(() => check(proposal(), [key, ...pitches.slice(1)])).toThrow(/distinct|fresh/);
  });
  it('holds rewritten history, excess, unpitched, renamed or unranked additions', () => {
    const changed = proposal(), extra = proposal(['idea-other']), added = proposal([pitches[0]]);
    changed.entries[0].criteria = ['Rewrite history.'];
    expect(() => check(changed)).toThrow(/unchanged/);
    expect(() => check(proposal(pitches))).toThrow(/five/);
    expect(() => check(extra)).toThrow(/shortlisted/);
    added.entries[2].slug = 'renamed';
    expect(() => check(added)).toThrow(/shortlisted/);
    added.entries[2].slug = 'one';
    added.pipeline.ranking.shift();
    expect(() => check(added)).toThrow(/shortlisted/);
  });
  it.each([{ priority: 0 }, { destinationSlug: 'invented' }, { legacySlugs: ['alias'] }, { lessonId: 'fake' },
    { queuedAt: '2026-12-29T22:59:00Z' }, { queuedAt: '2027-01-02T10:00:01Z' }, { queuedAt: '2026-12-30T12:00:00' }])
  ('holds unsafe additions %j', patch => {
    const head = proposal([pitches[0]]);
    Object.assign(head.entries[2], patch);
    expect(() => check(head)).toThrow();
  });
  it('pins the original Zurich assessment through day ten and rejects stale or future assessments', () => {
    const head = proposal();
    expect(check(head, pitches, Date.parse('2027-01-08T22:59:59Z'))).toBe('idea-old');
    expect(() => check(head, pitches, Date.parse('2027-01-08T23:00:00Z'))).toThrow(/assessment/);
    expect(() => check(head, pitches, Date.parse('2026-12-29T23:00:00Z'))).toThrow(/assessment/);
    head.pipeline.assessedAt = base.pipeline.assessedAt;
    expect(() => check(head)).toThrow(/assessment/);
  });
});
