import type { LoadedLesson } from './loader';
import type { RouteOwnershipRegistry } from './schema';

// The two retained releases keep their original URLs and dates. A new release
// or a reviewed rewrite can join them. Wall-clock time never reveals old work.
const retained = new Set([
  'e7dfde01-7c94-4197-9466-6e28a0bf851f', // Wet towel
  'b6fbc2e0-bcad-4ad7-8336-2fed9576e788', // Greenland
]);
const firstNewRelease = Date.parse('2026-12-30T00:00:00+01:00');

export function selectRelease(all: LoadedLesson[], ownership: RouteOwnershipRegistry) {
  // Validate the entire source collection before projecting the public site.
  // An unknown owner is an error even if its URL would otherwise be omitted.
  const known = new Set(all.map(lesson => lesson.metadata.id));
  for (const id of Object.values(ownership)) {
    if (!known.has(id)) throw new Error(`Missing source for registered lesson ${id}.`);
  }
  for (const id of retained) {
    if (!known.has(id)) throw new Error(`Missing retained lesson ${id}.`);
  }
  const selected = all.filter(({ metadata: m }) => retained.has(m.id)
    || Date.parse(m.revisedAt ?? m.publishedAt) >= firstNewRelease);
  const ids = new Set(selected.map(lesson => lesson.metadata.id));
  const lessons = selected.map(lesson => {
    const { metadata } = lesson;
    const related = {
      manual: metadata.related.manual.filter(link => ids.has(link.id)),
      exclude: metadata.related.exclude.filter(id => ids.has(id)),
    };
    return { ...lesson, metadata: { ...metadata, related } };
  });
  const routes = Object.fromEntries(Object.entries(ownership).filter(([, id]) => ids.has(id)));
  return { lessons, routes };
}
