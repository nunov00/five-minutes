import { describe, expect, it, vi } from 'vitest';
import owners from '../../src/content/route-ownership.json';
import type { LoadedLesson } from '../../src/lib/content/loader';
import { selectRelease } from '../../src/lib/content/release';
import { relatedLessons } from '../../src/lib/discovery/related';
import { validLesson } from '../fixtures/lesson-fixtures';

const towel = 'why-a-wet-towel-looks-darker';
const map = 'why-every-flat-map-lies';
const gps = 'why-gps-needs-einstein';
const alias = 'gps-and-relativity';
const kept = { [towel]: owners[towel], [map]: owners[map] };
const routes = { ...kept, [gps]: owners[gps], [alias]: owners[gps] };

function lesson(slug: string, id: string, publishedAt: string): LoadedLesson {
  const base = validLesson();
  return {
    ...base, adultHtml: '', teenHtml: '', sourceDirectory: slug,
    metadata: { ...base.metadata, slug, publishedAt, id, aliases: [] },
  };
}

function sources() {
  const wet = lesson(towel, owners[towel], '2026-12-29T09:15:00+01:00');
  const globe = lesson(map, owners[map], '2026-10-03T18:00:00+02:00');
  globe.metadata.revisedAt = '2026-12-20T05:00:00+01:00';
  globe.metadata.topic = 'society';
  globe.metadata.subtopic = 'geography';
  globe.metadata.concepts = ['maps'];
  const old = lesson(gps, owners[gps], '2026-10-03T18:00:00+02:00');
  old.metadata.aliases = [alias];
  return { wet, globe, old };
}

describe('public release', () => {
  it('keeps both originals with their dates and never restores old routes as time passes', () => {
    const { wet, globe, old } = sources();
    old.metadata.revisedAt = '2026-12-29T22:59:59.999Z';
    const expected = structuredClone([wet, globe]);
    vi.useFakeTimers();
    try {
      for (const date of ['2026-12-29', '2036-12-29']) {
        vi.setSystemTime(new Date(date));
        expect(selectRelease([wet, globe, old], routes)).toEqual({ lessons: expected, routes: kept });
      }
    } finally {
      vi.useRealTimers();
    }
  });

  it('admits new lessons at Zurich midnight and restores a revision under its original ID and aliases', () => {
    const { wet, globe, old } = sources();
    const fresh = lesson('new-lesson', validLesson().metadata.id, '2026-12-29T23:00:00Z');
    const ownership = { ...routes, [fresh.metadata.slug]: fresh.metadata.id };
    const all = [wet, globe, old, fresh];
    expect(selectRelease(all, ownership).lessons).toEqual([wet, globe, fresh]);
    old.metadata.revisedAt = '2026-12-30T00:00:00+01:00';
    const release = selectRelease(all, ownership);
    expect(release.routes).toEqual(ownership);
    expect(release.lessons.find(item => item.metadata.id === owners[gps])).toEqual(old);
  });

  it('rejects missing retained lessons and orphaned ownership even for a withdrawn URL', () => {
    const { wet, globe } = sources();
    expect(() => selectRelease([wet], { [towel]: owners[towel] })).toThrow(/Missing retained lesson/);
    expect(() => selectRelease([wet, globe], routes)).toThrow(/Missing source for registered lesson/);
  });

  it('removes stale relationships without mutating sources and honours exclusions in the fallback', () => {
    const { wet, globe, old } = sources();
    wet.metadata.related.manual = [{ id: owners[gps], reason: 'An earlier lesson' }];
    globe.metadata.related.exclude = [owners[gps], owners[towel]];
    const all = [wet, globe, old];
    const original = structuredClone(all);
    const { lessons } = selectRelease(all, routes);
    expect(all).toEqual(original);
    expect(lessons[0].metadata.related.manual).toEqual([]);
    expect(lessons[1].metadata.related.exclude).toEqual([owners[towel]]);
    expect(relatedLessons(owners[towel], lessons, 'adult')).toMatchObject([
      { id: owners[map], reason: globe.adult!.description },
    ]);
    expect(relatedLessons(owners[map], lessons, 'adult')).toEqual([]);
    old.metadata.revisedAt = '2027-01-01T00:00:00Z';
    expect(selectRelease(all, routes).lessons[0].metadata.related).toEqual(wet.metadata.related);
  });
});
