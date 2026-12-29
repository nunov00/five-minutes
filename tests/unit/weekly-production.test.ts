import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { weeklyCycle, weeklyLessonBranch } from '../../scripts/weekly-cycle.mjs';
import { evaluateLessonPullRequest } from '../../scripts/lesson-guard-core.mjs';
import { assessWeeklyPublication, parseWeeklySnapshot } from '../../scripts/weekly-publication.mjs';
import { weeklyCandidate } from '../fixtures/weekly-candidate';
import { assessHandoff, assessHandoffRelease } from '../../scripts/rolling-handoffs.mjs';
import { assessPublicationChecks } from '../../scripts/lesson-submission.mjs';

function publication() {
  const guardInput = weeklyCandidate(), head = guardInput.pr.headSha;
  const names = ['baseline','e2e','lesson-guard','privacy'];
  const checks = names.map((name,i)=>({name,id:i+1,head_sha:head,status:'completed',conclusion:'success',app:{slug:'github-actions'},
    details_url:`https://github.com/nunov00/five-minutes/actions/runs/${i+1}/job/100`, started_at:'2026-10-08T08:00:00Z',completed_at:'2026-10-08T08:30:00Z'}));
  const workflowRuns = names.map((name,i)=>({id:i+1,repository:{full_name:'nunov00/five-minutes'},head_repository:{full_name:'nunov00/five-minutes'},head_sha:head,
    path:`.github/workflows/${name==='lesson-guard'?'lesson-guard':name==='privacy'?'privacy':'ci'}.yml`,event:name==='lesson-guard'?'pull_request_target':'pull_request'}));
  const record = (id:number,provider:string,kind:string)=>({id,authorLogin:'nunov00',issueNumber:211,createdAt:id===10?'2026-10-08T09:00:00Z':'2026-10-08T10:00:00Z',updatedAt:id===10?'2026-10-08T09:00:00Z':'2026-10-08T10:00:00Z',receipt:{kind,provider,head,lessonQuality:9,topicAppeal:7,outcome:'Ready',unresolvedBlockerImportant:0,sources:'pass',phoneAndWideRender:'pass'}});
  return {prNumber:211,guardInput,checks,workflowRuns,author:record(10,'openai','author-quality'),reviewer:record(11,'anthropic','editorial-review'),rounds:[{round:1,head}],published:false,paused:false,enabled:true,now:guardInput.now};
}

describe('Swiss weekly calendar',()=>{
  it.each([
    ['2026-10-25T00:30:00Z','2026-10-25','selection'], // clock-change Sunday
    ['2026-10-25T23:30:00Z','2026-10-25','writing'],
    ['2026-10-30T23:30:00Z','2026-10-25','idle'],
    ['2026-12-31T23:30:00Z','2026-12-27','publication'],
    ['2027-03-28T01:30:00Z','2027-03-28','selection'],
  ])('resolves %s without a fixed offset',(now,sunday,stage)=>expect(weeklyCycle(now)).toMatchObject({sunday,stage}));
  it('rejects impossible dates and non-Sunday branch cycles',()=>{
    expect(()=>weeklyLessonBranch('2026-02-30','shadows')).toThrow();
    expect(()=>weeklyLessonBranch('2026-10-05','shadows')).toThrow();
  });
});

describe('bounded weekly candidate guard',()=>{
  it.each(['2026-10-05T08:00:00Z','2026-10-08T08:00:00Z','2026-10-09T08:00:00Z'])('accepts the frozen Sunday queue and Friday release on %s',now=>{
    const input=weeklyCandidate(); input.now=now;
    expect(evaluateLessonPullRequest(input)).toMatchObject({applicable:true,slug:'why-shadows-change'});
  });
  it.each(['2026-10-04T08:00:00Z','2026-10-10T08:00:00Z','2026-10-12T08:00:00Z'])('rejects Sunday, Saturday and stale cycles: %s',now=>{
    const input=weeklyCandidate(); input.now=now; expect(()=>evaluateLessonPullRequest(input)).toThrow(/Weekly candidate/);
  });
  it('keeps daily same-day and pipeline assessment rules',()=>{
    const input=weeklyCandidate(); input.pr.headRef='lesson/why-shadows-change';
    expect(()=>evaluateLessonPullRequest(input)).toThrow(/Pipeline assessment/);
  });
  it('cannot fall through as not applicable when its review label is removed',()=>{
    const input=weeklyCandidate(); input.pr.labels=['review:mandatory']; expect(()=>evaluateLessonPullRequest(input)).toThrow(/missing label/);
  });
  it.each(['2026-09-27T08:00:00Z','2026-10-05T08:00:00Z'])('rejects a queue assessed outside selection Sunday: %s',assessedAt=>{
    const input=weeklyCandidate(), base=JSON.parse(input.baseBacklogText); base.pipeline.assessedAt=assessedAt; input.baseBacklogText=JSON.stringify(base);
    expect(()=>evaluateLessonPullRequest(input)).toThrow(/Sunday/);
  });
  it('rejects a changed selection brief in a lesson PR',()=>{
    const input=weeklyCandidate(), blob=input.blobs['editorial/backlog.json']; const head=JSON.parse(blob.text); head.pipeline.summary='Different queue'; blob.text=JSON.stringify(head);blob.size=Buffer.byteLength(blob.text);
    expect(()=>evaluateLessonPullRequest(input)).toThrow(/may only complete/);
  });
  it('rejects extra code and stale main as daily candidates do',()=>{
    const input=weeklyCandidate();input.behindBy=1;expect(()=>evaluateLessonPullRequest(input)).toThrow(/current main/);
    input.behindBy=0;input.files.push({filename:'scripts/evil.mjs',status:'added',additions:1,deletions:0,changes:1});expect(()=>evaluateLessonPullRequest(input)).toThrow(/may change only/);
  });
});

describe('Friday publication decision',()=>{
  it('requires both lesson ratings ≥9 but allows advisory topic appeal below 9',()=>expect(assessWeeklyPublication(publication())).toMatchObject({eligible:true,expectedHeadSha:'c'.repeat(40)}));
  it.each(['author','reviewer'] as const)('rejects low or stale %s lesson evidence',key=>{
    const input=publication();input[key].receipt.lessonQuality=8;expect(()=>assessWeeklyPublication(input)).toThrow(/at least 9/);
    input[key].receipt.lessonQuality=9;input[key].receipt.head='d'.repeat(40);expect(()=>assessWeeklyPublication(input)).toThrow(/exact-head/);
  });
  it.each(['paused','published','enabled'] as const)('fails closed on unsafe %s state',key=>{const input=publication();input[key]=key!=='enabled';expect(()=>assessWeeklyPublication(input)).toThrow(/unsafe/);});
  it('rejects publishing before the intended Friday release time', () => {
    const input=publication();input.now='2026-10-09T02:00:00Z';input.guardInput.now=input.now;
    expect(()=>assessWeeklyPublication(input)).toThrow(/has not arrived/);
  });
  it('rejects Thursday publication, wrong provider, missing renders, unresolved findings and missing evidence',()=>{
    for(const mutate of [
      (v:any)=>v.now='2026-10-08T08:00:00Z', (v:any)=>v.reviewer.receipt.provider='openai',
      (v:any)=>v.reviewer.receipt.phoneAndWideRender='missing',(v:any)=>v.reviewer.receipt.unresolvedBlockerImportant=1,
      (v:any)=>delete v.reviewer,
    ]) {const v=publication();mutate(v);expect(()=>assessWeeklyPublication(v)).toThrow();}
  });
  it('rejects five review rounds and an earlier head masquerading as the latest',()=>{
    const input=publication();input.rounds=Array.from({length:5},(_,i)=>({round:i+1,head:String(i).repeat(40)}));expect(()=>assessWeeklyPublication(input)).toThrow(/ledger/);
    input.rounds=[{round:1,head:'c'.repeat(40)},{round:2,head:'d'.repeat(40)}];expect(()=>assessWeeklyPublication(input)).toThrow(/ledger/);
  });
  it.each(['missing review','uncertain dispatch','declined finding'])('allows another consumed round on identical content after %s',()=>{
    const input=publication();input.rounds.push({round:2,head:input.guardInput.pr.headSha});
    expect(assessWeeklyPublication(input)).toMatchObject({eligible:true});
  });
  it('accepts a later successful guard rerun while still requiring the newest run to succeed',()=>{
    const input=publication();const earlier=input.checks.find(c=>c.name==='lesson-guard')!;
    const rerun={...earlier,id:20,completed_at:'2026-10-09T07:00:00Z'};input.checks.push(rerun);
    expect(assessWeeklyPublication(input)).toMatchObject({eligible:true});
    rerun.conclusion='failure';expect(()=>assessWeeklyPublication(input)).toThrow(/current-head checks/);
    rerun.conclusion='success';rerun.status='queued';expect(()=>assessWeeklyPublication(input)).toThrow(/current-head checks/);
  });
  it('does not count an earlier spoofed success as review prerequisites',()=>{
    const input=publication();const check=input.checks[2];
    input.checks.push({...check,id:20,completed_at:'2026-10-09T07:00:00Z'});
    check.app={slug:'spoof'};
    expect(()=>assessWeeklyPublication(input)).toThrow(/after verified successful/);
  });
  it.each(['author','reviewer'] as const)('rejects edited or foreign-PR %s receipts',key=>{
    const input=publication();input[key].issueNumber=210;expect(()=>assessWeeklyPublication(input)).toThrow(/exact-head/);
    input[key].issueNumber=211;input[key].updatedAt='2026-10-09T07:00:00Z';expect(()=>assessWeeklyPublication(input)).toThrow(/exact-head/);
  });
  it('rejects author assessments posted after Claude or before the checks',()=>{
    const input=publication();input.author.createdAt=input.author.updatedAt='2026-10-08T11:00:00Z';
    expect(()=>assessWeeklyPublication(input)).toThrow(/precede/);
    input.author.createdAt=input.author.updatedAt='2026-10-08T08:00:00Z';
    expect(()=>assessWeeklyPublication(input)).toThrow(/after verified successful/);
  });
  it('rejects skipped or spoofed checks and reviews predating check completion',()=>{
    for(const mutate of [(v:any)=>v.checks[0].conclusion='skipped',(v:any)=>v.workflowRuns[0].event='push',
      (v:any)=>v.reviewer.createdAt='2026-10-08T08:00:00Z']) {const v=publication();mutate(v);expect(()=>assessWeeklyPublication(v)).toThrow();}
  });
});

describe('weekly snapshot image transport',()=>{
  it('restores exactly the API-fetched binary bytes across JSON transport',()=>{
    const input:any=publication();input.guardInput.blobs['public/lesson-media/shadows.png']={size:4,bytes:Buffer.from([0,127,128,255])};
    const loaded=parseWeeklySnapshot(JSON.stringify(input));
    expect(Buffer.isBuffer(loaded.guardInput.blobs['public/lesson-media/shadows.png'].bytes)).toBe(true);
    expect(loaded.guardInput.blobs['public/lesson-media/shadows.png'].bytes).toEqual(Buffer.from([0,127,128,255]));
    // This parser grants no exception to the structural guard for extra files.
    expect(assessWeeklyPublication(parseWeeklySnapshot(JSON.stringify(publication())))).toMatchObject({eligible:true});
  });
  it.each([{size:1,bytes:{type:'Buffer',data:[256]}},{size:2,bytes:{type:'Buffer',data:[1]}},
    {size:1,bytes:{type:'Buffer',data:[-1]}},{size:1,bytes:{type:'Buffer',data:[null]}},
    {size:2_000_000,bytes:{type:'Buffer',data:[]}}])('rejects corrupt or oversized bytes: %j',blob=>{
    const input:any=publication();input.guardInput.blobs.image=blob;
    expect(()=>parseWeeklySnapshot(JSON.stringify(input))).toThrow(/snapshot image bytes/);
  });
});

describe('rolling publication after the weekly handover', () => {
  function rollingPublication() {
    // Move a complete authentic-shaped snapshot to a Thursday selection,
    // Friday review and Saturday release. Keep every receipt tied to its head.
    const shifted = JSON.stringify(publication())
      .replaceAll('2026-10-04', '2026-12-10')
      .replaceAll('2026-10-05', '2026-12-11')
      .replaceAll('2026-10-08', '2026-12-11')
      .replaceAll('2026-10-09', '2026-12-12');
    const input: ReturnType<typeof publication> = JSON.parse(shifted);
    input.guardInput.pr.headRef = weeklyLessonBranch('rolling-2026-12-10', 'why-shadows-change');
    return input;
  }

  it('publishes the reviewed lesson on Saturday and preserves its selection identity', () => {
    expect(assessWeeklyPublication(rollingPublication())).toMatchObject({eligible: true, cycle: '2026-12-10', cycleDay: 3});
  });

  it('accepts ten reservations for a day-12 technical retry but rejects eleven', () => {
    // Assume editorial approval by day ten and a later release-date refresh.
    // The Manager checks these facts and daily reservations on #210, outside the helper.
    const input: ReturnType<typeof publication> = JSON.parse(JSON.stringify(rollingPublication())
      .replaceAll('2026-12-11', '2026-12-20')
      .replaceAll('2026-12-12', '2026-12-21'));
    const head = input.guardInput.pr.headSha;
    input.rounds = Array.from({length: 10}, (_, i) => ({
      round: i + 1, head: i < 8 ? String(i).repeat(40) : head,
    }));
    expect(assessWeeklyPublication(input)).toMatchObject({eligible: true, cycleDay: 12});
    input.rounds.push({round: 11, head});
    expect(() => assessWeeklyPublication(input)).toThrow(/ledger/);
  });

  it('keeps the original cycle out of the rolling path', () => {
    expect(() => weeklyLessonBranch('rolling-2026-11-29', 'why-shadows-change')).toThrow();
  });

  it('rejects pre-handover and selection-day branches in the guard', () => {
    const input = rollingPublication().guardInput;
    input.pr.headRef = input.pr.headRef.replace('2026-12-10', '2026-12-04');
    expect(() => evaluateLessonPullRequest(input)).toThrow(/Invalid rolling selection date/);
    input.pr.headRef = input.pr.headRef.replace('2026-12-04', '2026-12-12');
    expect(() => evaluateLessonPullRequest(input)).toThrow(/after selection day/);
  });

  it('rejects a release timestamp before the selected topic', () => {
    const input = rollingPublication().guardInput;
    for (const blob of Object.values(input.blobs)) {
      blob.text = blob.text.replaceAll('2026-12-12', '2026-12-09');
    }
    expect(() => evaluateLessonPullRequest(input)).toThrow(/Release cannot precede selection/);
  });

  it('rejects an unreviewed release date or a different selection', () => {
    const input = rollingPublication();
    input.guardInput.now = input.now = '2026-12-13T08:00:00Z';
    expect(() => assessWeeklyPublication(input)).toThrow(/publication day/);
    input.guardInput.pr.headRef = weeklyLessonBranch('rolling-2026-12-11', 'why-shadows-change');
    expect(() => evaluateLessonPullRequest(input.guardInput)).toThrow(/matching trusted-main selection/);
  });
});

describe('immediate handoffs from a trusted activation boundary', () => {
  beforeEach(() => { vi.stubEnv('DISCUSSION_LIMITS', undefined); });
  afterEach(() => { vi.unstubAllEnvs(); });

  const selection = '2026-12-27';
  const date = (hour: string) => selection + 'T' + hour + ':00Z';
  const queueHead = 'a'.repeat(40), finalHead = 'c'.repeat(40);
  function pair(round: number, head: string, reservedAt: string, stage = 'lesson') {
    return { round, stage, head, reservedAt, updatedAt: reservedAt, id: 100 + round, prNumber: stage === 'queue' ? 209 : 211,
      ...(round < 4 ? {} : { issue: 'Explain the shadow at noon', test: 'Check the diagram against the noon example' }) };
  }
  function snapshot() {
    const input = JSON.parse(JSON.stringify(publication())
      .replaceAll('2026-10-04T08:00:00Z', date('06:00'))
      .replaceAll('2026-10-05T04:30:00+02:00', selection + 'T08:30:00+01:00')
      .replaceAll('2026-10-08', selection)
      .replaceAll('2026-10-09T05:00:00+02:00', selection + 'T09:00:00+01:00')
      .replaceAll('2026-10-09T08:00:00Z', date('11:00')));
    input.guardInput.pr.headRef = weeklyLessonBranch('rolling-' + selection, 'why-shadows-change');
    delete input.rounds;
    input.pairs = [pair(1, queueHead, date('06:10'), 'queue'), pair(2, finalHead, date('09:10'))];
    input.author.appSlug = 'chatgpt-codex-connector';
    input.reviewer.appSlug = 'claude';
    input.queue = { appSlug: 'claude', prNumber: 209, head: queueHead, provider: 'anthropic', outcome: 'Ready',
      createdAt: date('06:30'), updatedAt: date('06:30'), mergedAt: date('07:00') };
    return input;
  }

  it('rehearses a queue, two revisions, four checks, publication and matching synthetic deployment', () => {
    const input = snapshot();
    const pairs = [input.pairs[0], pair(2, 'd'.repeat(40), date('09:10')),
      pair(3, 'e'.repeat(40), date('09:30')), pair(4, finalHead, date('09:50'))];
    for (const { round, head, prNumber, stage, reservedAt } of pairs) {
      const current = JSON.parse(JSON.stringify(input).replaceAll(finalHead, head));
      const request = { ...current, selection, head, prNumber, stage, now: reservedAt, pairs: pairs.slice(0, round) };
      if (stage === 'lesson') {
        current.guardInput.now = reservedAt;
        current.author.createdAt = current.author.updatedAt = date(['','','09:00','09:20','09:40'][round]);
        expect(evaluateLessonPullRequest(current.guardInput).applicable).toBe(true);
        expect(assessPublicationChecks(head, current.checks, current.workflowRuns).readyForReview).toBe(true);
      }
      const proposed = structuredClone(request);
      delete proposed.pairs.at(-1).id;
      delete proposed.pairs.at(-1).updatedAt;
      expect(assessHandoff(proposed)).toMatchObject({ recorded: false, round });
      expect(assessHandoff(request)).toMatchObject({ recorded: true, round, head });
    }
    input.pairs = pairs;
    input.author.createdAt = input.author.updatedAt = date('09:40');
    const result = assessWeeklyPublication(parseWeeklySnapshot(JSON.stringify(input)));
    const deployment = { reviewedHead: finalHead, route: '/adult/why-shadows-change' };
    expect(result).toMatchObject({ eligible: true, cycleDay: 1, expectedHeadSha: deployment.reviewedHead });
    expect('/adult/' + result.slug).toBe(deployment.route);
    input.published = true;
    expect(() => assessWeeklyPublication(input)).toThrow(/unsafe/);
  });

  it('rejects missing or swapped GitHub apps even with matching logins and declared providers', () => {
    for (const key of ['author', 'queue', 'reviewer']) {
      const input = snapshot();
      delete input[key].appSlug;
      expect(() => assessWeeklyPublication(input)).toThrow(/native GitHub app/);
      input[key].appSlug = key === 'author' ? 'claude' : 'chatgpt-codex-connector';
      expect(() => assessWeeklyPublication(input)).toThrow(/native GitHub app/);
    }
  });

  it('limits each legacy Zurich day and counts missed attempts, including queue retries', () => {
    const input = snapshot();
    const reserve = (rows: any[]) => assessHandoff({ ...input, ...rows.at(-1), selection, now: rows.at(-1).reservedAt, pairs: rows });
    const first = input.pairs[0];
    expect(() => reserve([first, pair(2, 'd'.repeat(40), date('12:00'), 'queue')])).toThrow(/daily/);
    const rows = [first, pair(2, '1'.repeat(40), date('09:10')), pair(3, 'd'.repeat(40), date('10:00')), pair(4, 'e'.repeat(40), date('11:00'))];
    const fifth = pair(5, finalHead, '2026-12-27T23:00:00Z');
    expect(() => reserve([...rows, pair(5, 'f'.repeat(40), '2026-12-27T22:59:59Z')])).toThrow(/daily/);
    expect(() => reserve([...rows, fifth])).toThrow(/author assessment/);
    input.author.createdAt = input.author.updatedAt = date('22:50');
    expect(reserve([...rows, fifth])).toMatchObject({ round: 5 });
    expect(() => reserve([...rows, fifth, pair(6, '9'.repeat(40), '2026-12-28T01:00:00Z')])).toThrow(/discussion limit/);
    for (const row of [rows[3], fifth]) {
      for (const key of ['issue','test']) {
        const incomplete = [...rows, fifth].map(p => p === row ? { ...p, [key]: ' ' } : p);
        expect(() => reserve(incomplete)).toThrow(/issue and test/);
      }
    }
  });

  it('keeps earlier selections on their original allowance even under a more permissive policy', () => {
    const input = snapshot();
    const pairs = [input.pairs[0], pair(2, '1'.repeat(40), date('09:10')),
      pair(3, '2'.repeat(40), date('10:00')), pair(4, '3'.repeat(40), date('11:00')),
      pair(5, finalHead, '2026-12-28T09:00:00Z')];
    input.author.createdAt = input.author.updatedAt = '2026-12-28T08:40:00Z';
    input.reviewer.createdAt = input.reviewer.updatedAt = '2026-12-28T09:30:00Z';
    const request = { ...input, pairs, selection, head: finalHead, stage: 'lesson', now: '2026-12-28T10:00:00Z' };
    for (const limits of [undefined, '2 6 10', '4 12 20']) {
      vi.stubEnv('DISCUSSION_LIMITS', limits);
      for (const check of [assessHandoff, assessHandoffRelease]) {
        expect(check(request)).toMatchObject({ round: 5 });
        const missing = pairs.map(p => p.round === 4 ? { ...p, test: '' } : p);
        expect(() => check({ ...request, pairs: missing })).toThrow(/issue and test/);
        const sixth = [...pairs.slice(0, -1), pair(5, '4'.repeat(40), '2026-12-28T08:00:00Z'),
          pair(6, finalHead, '2026-12-28T09:00:00Z')];
        expect(() => check({ ...request, pairs: sixth })).toThrow(/discussion limit/);
      }
    }
  });

  const eligible = '2026-12-29';
  function eligibleSnapshot() {
    return JSON.parse(JSON.stringify(snapshot()).replaceAll(selection, eligible));
  }

  it('requires a trusted policy for dispatch and release even if a snapshot supplies values', () => {
    const input = { ...eligibleSnapshot(), selection: eligible, head: finalHead, stage: 'lesson', DISCUSSION_LIMITS: '2 4 8' };
    for (const value of [undefined, '', '2 4', '0 4 6', '2 3 6', '4 4 8', '2 8 6', '2 4 6 ', '2 4 9007199254740992']) {
      vi.stubEnv('DISCUSSION_LIMITS', value);
      expect(() => assessHandoff(input)).toThrow(/discussion limits/);
      expect(() => assessWeeklyPublication(input)).toThrow(/discussion limits/);
    }
  });

  it('uses the supplied thresholds for double-digit rounds and rechecks every justification at release', () => {
    vi.stubEnv('DISCUSSION_LIMITS', '4 12 20');
    const input = eligibleSnapshot();
    const rows = [input.pairs[0]];
    for (let round = 2; round <= 10; round++) {
      const day = 29 + Math.floor((round - 2) / 3);
      const at = `2026-12-${day}T${10 + (round - 2) % 3}:00:00Z`;
      const row = pair(round, round === 10 ? finalHead : String(round).repeat(40), at);
      if (round <= 6) { delete row.issue; delete row.test; }
      rows.push(row);
    }
    input.author.createdAt = input.author.updatedAt = '2026-12-31T11:30:00Z';
    input.reviewer.createdAt = input.reviewer.updatedAt = '2026-12-31T12:10:00Z';
    const request = { ...input, selection: eligible, head: finalHead, stage: 'lesson', pairs: rows, now: '2026-12-31T12:15:00Z' };
    expect(assessHandoff(request)).toMatchObject({ round: 10, recorded: true });
    expect(assessHandoffRelease(request)).toMatchObject({ round: 10 });
    for (const row of rows.slice(6)) {
      for (const key of ['issue', 'test']) {
        const pairs = rows.map(item => item === row ? { ...item, [key]: ' ' } : item);
        expect(() => assessHandoff({ ...request, pairs })).toThrow(/issue and test/);
        expect(() => assessHandoffRelease({ ...request, pairs })).toThrow(/issue and test/);
      }
    }
    const extra = { ...request, pairs: [...rows, pair(11, finalHead, '2027-01-01T10:00:00Z')] };
    expect(() => assessHandoff(extra)).toThrow(/discussion limit/);
    expect(() => assessHandoffRelease(extra)).toThrow(/discussion limit/);
  });

  it('rehearses two queue and four lesson pairs in one day through guarded release', () => {
    vi.stubEnv('DISCUSSION_LIMITS', '2 8 12');
    const input = eligibleSnapshot();
    const at = (hour: string) => eligible + 'T' + hour + ':00Z';
    const pairs = [pair(1, 'b'.repeat(40), at('06:05'), 'queue'), pair(2, queueHead, at('06:15'), 'queue'),
      pair(3, 'd'.repeat(40), at('08:10')), pair(4, 'e'.repeat(40), at('08:20')),
      pair(5, finalHead, at('08:40')), { ...pair(6, finalHead, at('09:10')), reason: 'Incomplete reader evidence reconciled' }];
    const request = { ...input, pairs, selection: eligible, stage: 'lesson', head: finalHead };
    expect(assessHandoff({ ...request, ...pairs[1], pairs: pairs.slice(0, 2) })).toMatchObject({ round: 2 });
    expect(assessHandoff(request)).toMatchObject({ recorded: true, round: 6 });
    expect(assessWeeklyPublication(request)).toMatchObject({ eligible: true, cycleDay: 1 });
    for (const check of [assessHandoff, assessWeeklyPublication]) {
      const replace = (patch: object) => [...pairs.slice(0, -1), { ...pairs[5], ...patch }];
      expect(() => check({ ...request, pairs: replace({ reason: ' ' }) })).toThrow(/reason/);
      expect(() => check({ ...request, pairs: replace({ id: pairs[4].id }) })).toThrow(/distinct/);
      expect(() => check({ ...request, pairs: [...pairs, pair(7, finalHead, at('09:30'))] })).toThrow(/discussion limit/);
      const stale = { ...input.author, createdAt: at('08:35'), updatedAt: at('08:35') };
      expect(() => check({ ...request, author: stale })).toThrow(/author assessment/);
      const reverted = pairs.map(p => p.round === 4 ? { ...p, head: finalHead } :
        p.round === 5 ? { ...p, head: 'e'.repeat(40) } : p);
      expect(() => check({ ...request, pairs: reverted })).toThrow(/preceding/);
    }
    input.reviewer.createdAt = input.reviewer.updatedAt = at('09:05');
    expect(() => assessWeeklyPublication(request)).toThrow(/latest reservation/);
  });

  it('permits a justified unchanged-head replacement only on a later day with a fresh verdict', () => {
    const input = snapshot();
    const request = { ...input, selection, stage: 'lesson', head: finalHead, now: '2026-12-28T10:00:00Z' };
    input.pairs.push({ ...pair(3, finalHead, date('10:00')), reason: 'Missing dispatch reconciled' });
    expect(() => assessHandoff(request)).toThrow(/later day/);
    input.pairs[2] = pair(3, finalHead, '2026-12-28T09:00:00Z');
    expect(() => assessHandoff(request)).toThrow(/reason/);
    input.pairs[2].reason = 'Missing dispatch reconciled';
    expect(assessHandoff(request)).toMatchObject({ round: 3 });
    input.now = input.guardInput.now = request.now;
    expect(() => assessWeeklyPublication(input)).toThrow(/publication day/);
  });

  it('accepts a day-ten approval reconciled later but never an eleventh-day reservation or approval', () => {
    const input = snapshot();
    input.now = input.guardInput.now = '2027-01-06T09:00:00Z';
    // The reviewed candidate already targets the release date, without changing its head.
    for (const blob of Object.values(input.guardInput.blobs) as any[]) {
      blob.text = blob.text.replaceAll('2026-12-27T09:00:00+01:00', '2027-01-06T09:00:00+01:00');
    }
    // A year change also moves a new lesson to its release-year directory.
    const move = (path: string) => path.replace('/2026/', '/2027/');
    for (const file of input.guardInput.files) file.filename = move(file.filename);
    input.guardInput.blobs = Object.fromEntries(Object.entries(input.guardInput.blobs).map(([k,v]) => [move(k),v]));
    input.pairs[1] = pair(2, finalHead, '2027-01-05T17:00:00Z');
    input.reviewer.createdAt = input.reviewer.updatedAt = '2027-01-05T22:59:59Z';
    expect(assessWeeklyPublication(input)).toMatchObject({ eligible: true, cycleDay: 11 });
    input.reviewer.createdAt = input.reviewer.updatedAt = '2027-01-05T23:00:00Z';
    expect(() => assessWeeklyPublication(input)).toThrow(/day ten/);
    input.pairs[1] = pair(2, finalHead, '2027-01-05T23:00:00Z');
    expect(() => assessHandoff({ ...input, selection, head: finalHead, stage: 'lesson' })).toThrow(/ten-day/);
  });

  it('rejects downgrades, ambiguous chronology, stale or edited evidence and an unmerged queue', () => {
    for (const alter of [
      (v:any) => { delete v.pairs; v.rounds = [{round:1,head:finalHead}]; },
      (v:any) => v.rounds = [{round:1,head:finalHead}],
      (v:any) => v.pairs.shift(), (v:any) => v.pairs[1].round = 1,
      (v:any) => v.pairs[1].head = queueHead, (v:any) => v.pairs[1].prNumber = 209,
      (v:any) => v.pairs[1].updatedAt = date('09:11'), (v:any) => v.pairs[1].id = v.pairs[0].id,
      (v:any) => v.pairs[1] = pair(2, finalHead, date('08:59')),
      (v:any) => v.pairs[1] = pair(2, finalHead, date('10:00')),
      (v:any) => v.pairs[0] = pair(1, queueHead, date('05:59'), 'queue'),
      (v:any) => v.queue.outcome = 'Revise', (v:any) => v.queue.head = finalHead,
      (v:any) => v.queue.updatedAt = date('06:40'), (v:any) => delete v.queue.mergedAt,
      (v:any) => v.queue.mergedAt = date('08:30'), (v:any) => v.guardInput.behindBy = 1,
      (v:any) => v.reviewer.receipt.lessonQuality = 8, (v:any) => v.author.updatedAt = date('09:01'),
    ]) {
      const input = snapshot();
      alter(input);
      expect(() => assessWeeklyPublication(input)).toThrow();
    }
  });
});
