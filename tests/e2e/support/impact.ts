import type { LoadedLesson } from '../../../src/lib/content/loader';
import { lessonVisuals } from '../../../src/lib/figures/collection.mjs';

const smoke = ['home', 'today-reading', 'support/page-error-guard', 'm6-integration-webkit'];
const discovery = [...smoke, 'discovery', 'reader-foundation', 'reader-state-surfaces', 'weekly-visuals', 'editorial-render-evidence'];
const reading = [...discovery, 'reading-enhancements', 'source-citations', 'archive-catalogue', 'archive-pilot', 'editorial-dates', 'figure-toolkit', 'guided-figures', 'field-demo', 'phone-discovery'];
const webkit = ['m6-integration-webkit', 'weekly-visuals', 'source-citations', 'guided-figures', 'field-demo', 'phone-discovery'];

export function browserImpact(scope?: string, paths = '') {
  const targets = new Set(paths.split(',').filter(Boolean));
  const singleLesson = scope === 'lesson' && [...targets].filter(path => /^src\/content\/lessons\/\d{4}\/[a-z0-9-]+$/.test(path)).length === 1;
  const specs = singleLesson || scope === 'figure' ? reading :
    targets.size ? undefined : scope === 'discovery' ? discovery : scope === 'docs' ? smoke : undefined;
  const glob = (name: string) => `**/${name}.spec.ts`;
  return {
    chromium: specs?.map(glob) ?? ['**/*.spec.ts'],
    webkit: webkit.filter(name => !specs || specs.includes(name)).map(glob),
    singleLesson,
    affected(lesson: LoadedLesson) {
      // Directories are organisational only. The validated metadata supplies the public slug.
      return targets.has(lesson.sourceDirectory) || lessonVisuals(lesson.adult)
        .some(({figure}) => figure.type === 'image' && targets.has(`public${figure.src}`));
    },
  };
}

export const impact = browserImpact(process.env.FIVE_MINUTES_CI_SCOPE, process.env.FIVE_MINUTES_CI_TARGETS);
