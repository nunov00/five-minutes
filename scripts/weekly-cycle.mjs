// Trusted main only. Set once to the first Zurich selection date at verified
// activation. Existing selections keep their original contract throughout.
export const HANDOFFS_FROM = '2026-12-27';
// Earliest eligible selection. Verify activation on #210 between cycles.
// Advance and review this date before merge if a prior-contract cycle starts first.
export const DISCUSSION_LIMITS_FROM = '2026-12-29';

// Calendar arithmetic uses local dates, never a fixed UTC offset or 24-hour Swiss days.
export function weeklyCycle(now) {
  const instant = new Date(now);
  if (!Number.isFinite(instant.valueOf())) throw new Error('Invalid weekly run time.');
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Zurich' }).format(instant);
  const calendar = new Date(`${day}T12:00:00Z`);
  const weekday = calendar.getUTCDay();
  calendar.setUTCDate(calendar.getUTCDate() - weekday);
  const sunday = calendar.toISOString().slice(0, 10);
  calendar.setUTCDate(calendar.getUTCDate() + 5);
  return { day, sunday, friday: calendar.toISOString().slice(0, 10), weekday,
    stage: weekday === 0 ? 'selection' : weekday < 5 ? 'writing' : weekday === 5 ? 'publication' : 'idle' };
}

// Date-only subtraction counts local calendar days across clock changes.
export function rollingCycle(selection, now) {
  const day = weeklyCycle(now).day;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(selection) || selection < '2026-12-05'
    || weeklyCycle(selection + 'T12:00:00Z').day !== selection || selection > day) {
    throw new Error('Invalid rolling selection date.');
  }
  return { selection, day, age: (Date.parse(day) - Date.parse(selection)) / 86400000 + 1 };
}

export function weeklyLessonBranch(cycle, slug) {
  if (typeof cycle === 'string' && cycle.startsWith('rolling-')) {
    const selection = cycle.slice(8);
    rollingCycle(selection, selection + 'T12:00:00Z');
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug ?? '')) throw new Error('Invalid lesson slug.');
    return `weekly-lesson/${cycle}/${slug}`;
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cycle ?? '') || weeklyCycle(`${cycle}T12:00:00Z`).sunday !== cycle
    || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug ?? '')) throw new Error('Invalid weekly cycle or slug.');
  return `weekly-lesson/${cycle}/${slug}`;
}

export const WEEKLY_SHORTFALL = 'Weekly completion removed the selected idea; Sunday will reassess the shortlist.';
export function weeklyRemainingPipeline(pipeline, rolling = false) {
  const next = structuredClone(pipeline);
  next.ranking.shift();
  if (next.ranking.length < 10 && next.shortfall === undefined) next.shortfall = rolling
    ? 'The next selection run will reassess the remaining topics.' : WEEKLY_SHORTFALL;
  return next;
}
