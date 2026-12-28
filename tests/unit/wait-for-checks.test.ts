import { describe, expect, it } from 'vitest';
import { PUBLICATION_CHECKS, waitForChecks } from '../../scripts/wait-for-checks.mjs';

const target = { prNumber: 256, base: 'a'.repeat(40), head: 'b'.repeat(40) };
const repo = { id: 1400756733 };
const pr = { number: target.prNumber, state: 'open', base: { repo, ref: 'main', sha: target.base }, head: { repo, sha: target.head } };
const green = PUBLICATION_CHECKS.map((name, id) => ({
  name, id: id + 1, app: { slug: 'github-actions' }, head_sha: target.head, status: 'completed', conclusion: 'success',
}));
const pending = { ...green[1], id: 10, status: 'in_progress', conclusion: null };

function exercise(history: unknown[][], changes = {}, extra = 0, priorGuardId = 0) {
  let time = 0;
  const reads: string[] = [];
  const run = waitForChecks({ ...target, priorGuardId }, {
    now: () => time,
    delay: async (ms: number) => { time += ms; },
    get: async (path: string) => {
      reads.push(path);
      if (path === 'pulls/256') return { ...pr, ...changes };
      expect(path).toBe(`commits/${target.head}/check-runs?filter=all&per_page=100`);
      const runs = history[Math.min(time / 60_000, history.length - 1)];
      return { total_count: runs.length + extra, check_runs: [...runs] };
    },
  });
  return { run, reads, elapsed: () => time };
}

describe('waiting inside an authorised execution', () => {
  it('rechecks the exact PR every minute through missing and pending e2e, returning only a readback instruction', async () => {
    const { run, reads, elapsed } = exercise([green.filter(r => r.name !== 'e2e'), [pending, ...green], green]);
    await expect(run).resolves.toEqual({ ...target, action: 'RECHECK' });
    expect(elapsed()).toBe(120_000);
    expect(reads.filter(p => p === 'pulls/256')).toHaveLength(3);
  });

  it('waits for a guard newer than the one seen before a label or ready change on the same commit', async () => {
    const prior = green.find(run => run.name === 'lesson-guard')!;
    const next = { ...prior, id: 12 };
    const wait = exercise([green, [...green, { ...next, status: 'queued', conclusion: null }], [...green, next]], {}, 0, prior.id);
    await expect(wait.run).resolves.toEqual({ ...target, action: 'RECHECK' });
    expect(wait.elapsed()).toBe(120_000);
    await expect(exercise([green], {}, 0, prior.id).run).rejects.toThrow('expired');
    await expect(waitForChecks({ ...target, priorGuardId: -1 })).rejects.toThrow('Expected');
  });

  it('stops after ten minutes with no new execution or request', async () => {
    const { run, reads, elapsed } = exercise([[pending, ...green]]);
    await expect(run).rejects.toThrow('expired');
    expect(elapsed()).toBe(600_000);
    expect(reads).toHaveLength(20);
  });

  it.each(['failure', 'neutral', 'cancelled', 'skipped', 'timed_out'])('holds on a newer %s even with another check missing', async conclusion => {
    const newer = { ...green[1], id: 11, conclusion };
    await expect(exercise([[...green.slice(0, 3), newer]]).run).rejects.toThrow('Inspect e2e');
  });

  it.each([{ number: 257 }, { state: 'closed' }, { base: { ...pr.base, sha: target.head } },
    { base: { ...pr.base, ref: 'other' } }, { head: { ...pr.head, sha: target.base } },
    { head: { ...pr.head, repo: { id: 1 } } }])('holds on changed PR evidence %j', async change => {
    const { run, reads } = exercise([green], change);
    await expect(run).rejects.toThrow('PR changed');
    expect(reads).toHaveLength(1);
  });

  it('rejects incomplete, duplicate, stale, unexpected and malformed evidence', async () => {
    await expect(exercise([green], {}, 1).run).rejects.toThrow('Incomplete');
    await expect(exercise([[...green, green[0]]]).run).rejects.toThrow('Incomplete');
    await expect(exercise([[...green, { ...pending, head_sha: target.base }]]).run).rejects.toThrow('Incomplete');
    await expect(exercise([[...green, { ...pending, app: { slug: 'other' } }]]).run).rejects.toThrow('Unexpected');
    await expect(exercise([[...green, { ...pending, status: 'unknown' }]]).run).rejects.toThrow('Inspect');
    await expect(waitForChecks({ ...target, base: 'short' })).rejects.toThrow('Expected');
  });
});
