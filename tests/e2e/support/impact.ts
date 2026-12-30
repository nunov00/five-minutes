import type { LoadedLesson } from '../../../src/lib/content/loader';
import { lessonVisuals } from '../../../src/lib/figures/collection.mjs';

const core = ['home', 'today-reading', 'support/page-error-guard', 'm6-integration-webkit'];
const discovery = [...core, 'discovery', 'reader-foundation', 'reader-state-surfaces', 'weekly-visuals', 'editorial-render-evidence'];
const reading = [...discovery, 'reading-enhancements', 'source-citations', 'archive-catalogue', 'editorial-dates', 'figure-toolkit', 'guided-figures', 'phone-discovery'];
const webkit = ['m6-integration-webkit', 'weekly-visuals', 'source-citations', 'guided-figures', 'field-demo', 'phone-discovery'];

export function browserImpact(scope?: string, paths = '') {
  const targets = new Set(paths ? paths.split(',') : []);
  const directories = [...targets].filter(path => /^src\/content\/lessons\/\d{4}\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path));
  const images = [...targets].filter(path => /^public\/lesson-media\/[a-z0-9]+(?:-[a-z0-9]+)*\.(png|webp)$/.test(path));
  const lesson = scope === 'lesson' && directories.length === 1 && images.length <= 5 && targets.size === 1 + images.length;
  const image = scope === 'image' && targets.size === 1 && images.length === 1;
  const activity = scope === 'activity' && !targets.size;
  let specs: string[] | undefined;
  if (lesson || image) {
    specs = reading;
    if (directories.some(path => /\/(why-a-wet-towel-looks-darker|why-every-flat-map-lies)$/.test(path))) {
      specs = [...reading, 'field-demo'];
    }
  } else if (!targets.size) {
    if (scope === 'figure') specs = [...reading, 'archive-pilot', 'field-demo'];
    if (scope === 'discovery') specs = discovery;
    if (scope === 'field') specs = [...core, 'field-demo'];
    if (activity) specs = [...core, 'phone-discovery', 'reading-enhancements', 'archive-catalogue', 'figure-toolkit', 'editorial-render-evidence'];
  }
  const glob = (name: string) => `**/${name}.spec.ts`;
  return {
    chromium: specs?.map(glob) ?? ['**/*.spec.ts'],
    webkit: webkit.filter(name => !specs || specs.includes(name)).map(glob),
    focused: lesson || image || activity,
    requireMatch: lesson || image,
    affected(item: LoadedLesson) {
      const visuals = lessonVisuals(item.adult);
      if (activity) return !!item.adult?.activity || visuals.some(({ figure }) =>
        ['observation', 'scale-compare', 'number-model', 'path-tracing'].includes(figure.type));
      return targets.has(item.sourceDirectory) || visuals.some(({ figure }) =>
        figure.type === 'image' && targets.has(`public${figure.src}`));
    },
  };
}

export const impact = browserImpact(process.env.FIVE_MINUTES_CI_SCOPE, process.env.FIVE_MINUTES_CI_TARGETS);
