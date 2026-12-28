// Read-only pacing for an already authorised run. This never grants review or release.
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';

export const PUBLICATION_CHECKS = Object.freeze(['baseline', 'e2e', 'lesson-guard', 'privacy']);
const repo = 'nunov00/five-minutes';
const sha = /^[a-f0-9]{40}$/;

async function read(path, signal) {
  const response = await fetch(`https://api.github.com/repos/${repo}/${path}`, {
    redirect: 'error', signal, headers: { 'User-Agent': 'five-minutes-check-wait' },
  });
  if (!response.ok) throw new Error('Check lookup unavailable.');
  return response.json();
}

// Use no token, local dependencies, subprocesses, writes or candidate-supplied URLs.
// Re-read the PR on every poll. Its recorded base may lag behind live main.
// The coordinator independently verifies live main, the latest full CI attempt,
// the guard transition, pause, concurrency and reservations.
export async function waitForChecks({ prNumber, base, head, priorGuardId = 0 }, {
  get = read, delay = ms => sleep(ms), now = Date.now,
} = {}) {
  if (!Number.isSafeInteger(prNumber) || prNumber < 1
    || !Number.isSafeInteger(priorGuardId) || priorGuardId < 0
    || typeof base !== 'string' || typeof head !== 'string' || !sha.test(base) || !sha.test(head))
    throw new Error('Expected PR number, base and head.');
  const deadline = now() + 10 * 60_000;
  for (let attempt = 0; attempt < 11 && now() < deadline; attempt++) {
    const signal = AbortSignal.timeout(Math.min(20_000, Math.max(1, deadline - now())));
    const pr = await get(`pulls/${prNumber}`, signal);
    if (pr.number !== prNumber || pr.state !== 'open' || pr.base?.ref !== 'main'
      || pr.base?.repo?.id !== 1400756733 || pr.head?.repo?.id !== 1400756733
      || pr.base.sha !== base || pr.head.sha !== head)
      throw new Error('PR changed. Reconcile before continuing.');
    const data = await get(`commits/${head}/check-runs?filter=all&per_page=100`, signal);
    const runs = data.check_runs;
    if (!Array.isArray(runs) || runs.length !== data.total_count
      || runs.some(r => r.head_sha !== head || !Number.isSafeInteger(r.id))
      || new Set(runs.map(r => r.id)).size !== runs.length)
      throw new Error('Incomplete check history. Use the paginated readback.');
    let waiting = false;
    runs.sort((a, b) => b.id - a.id);
    for (const name of PUBLICATION_CHECKS) {
      const latest = runs.find(run => run.name === name);
      // A label or ready transition queues a new guard on the same SHA.
      if (!latest || (name === 'lesson-guard' && latest.id <= priorGuardId)) { waiting = true; continue; }
      if (latest.app?.slug !== 'github-actions') throw new Error('Unexpected check provider.');
      if (['queued', 'in_progress', 'pending', 'waiting', 'requested'].includes(latest.status)) waiting = true;
      else if (latest.status !== 'completed' || latest.conclusion !== 'success')
        throw new Error(`Inspect ${name} before continuing.`);
    }
    if (now() >= deadline) break;
    if (!waiting) return { action: 'RECHECK', prNumber, base, head };
    await delay(Math.min(60_000, deadline - now()));
  }
  throw new Error('Wait expired. Reconcile at the next authorised recovery.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [number, base, head, prior = '0'] = process.argv.slice(2);
    console.log(JSON.stringify(await waitForChecks({ prNumber: Number(number), base, head, priorGuardId: Number(prior) })));
  } catch (error) {
    console.error('HOLD', error.message);
    process.exitCode = 1;
  }
}
