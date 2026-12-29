import { readFile, readdir, unlink } from 'node:fs/promises';
import { defineConfig } from 'astro/config';
import { configuredOrigin } from './src/lib/site-origin.mjs';

const site = configuredOrigin(process.env.SITE_URL);
// public/ is copied wholesale by Astro. Keep only images actually used by
// the released articles. Never delete sources or assume an image is unshared.
async function trimLessonMedia({ dir }) {
  const media = new URL('lesson-media/', dir);
  const { routes } = JSON.parse(await readFile(new URL('delivery.json', dir), 'utf8'));
  const used = new Set();
  for (const { slug } of routes) {
    const html = await readFile(new URL(`adult/${slug}/index.html`, dir), 'utf8');
    for (const match of html.matchAll(/src="\/lesson-media\/([a-z0-9.-]+)"/g)) used.add(match[1]);
  }
  for (const name of await readdir(media)) {
    if (!/^[a-z0-9-]+\.(png|webp)$/.test(name)) throw Error('Unexpected lesson media path.');
    if (!used.has(name)) await unlink(new URL(name, media));
  }
}

const fixtures = Boolean(process.env.FIVE_MINUTES_TEST_LIBRARY_PAGE_SIZE);
export default defineConfig({
  outDir: fixtures ? './dist-fixtures' : './dist',
  integrations: fixtures ? [] : [{ name: 'release-artwork', hooks: { 'astro:build:done': trimLessonMedia } }],
  output: 'static',
  trailingSlash: 'never',
  ...(site ? { site } : {}),
  build: { inlineStylesheets: 'never' },
});
