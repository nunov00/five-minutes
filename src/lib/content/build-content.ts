import { join } from 'node:path';
import routeOwnership from '../../content/route-ownership.json';
import { selectRelease } from './release';
import { loadPublishedLessons } from './loader';
import { createBuildSnapshotLoader } from './build-snapshot';

const createLoader = () => createBuildSnapshotLoader(
  () => loadPublishedLessons(join(process.cwd(), 'src/content/lessons'), routeOwnership),
  routeOwnership,
  // The pagination fixture uses the complete corpus in a separate output directory.
  process.env.FIVE_MINUTES_TEST_LIBRARY_PAGE_SIZE ? undefined : selectRelease,
);
const loadBuildSnapshot = createLoader();

// Astro's static build runs in a fresh process. Its server bundle shares this
// module across routes. In dev/test, fresh reads avoid stale content and registry
// edits; no persistent cache or cross-build state is introduced.
export const getBuildContent = () => import.meta.env.PROD ? loadBuildSnapshot() : createLoader()();

export async function getBuildMetadata() {
  return (await getBuildContent()).metadata;
}
