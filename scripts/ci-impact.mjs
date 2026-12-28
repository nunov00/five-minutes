// Run only the base revision, before dependency installation. No PR imports.
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';

const full = { scope: 'full', targets: [] };
const lessonFile = /^(src\/content\/lessons\/\d{4}\/[a-z0-9]+(?:-[a-z0-9]+)*)\/(adult\.md|lesson\.yaml)$/;
const media = /^public\/lesson-media\/[a-z0-9]+(?:-[a-z0-9]+)*\.(png|webp)$/;
const documentation = /^(?:README|AGENTS|BACKLOG|docs\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+)\.md$/;

export function classifyDiff(raw) {
  // --raw --no-renames -z gives pairs of mode/status records and literal paths.
  const fields = raw.split('\0');
  if (fields.pop() !== '' || !fields.length || fields.length % 2) return full;
  const paths = [], lessons = new Set(), images = new Set();
  let ordinary = true;
  for (let i = 0; i < fields.length; i += 2) {
    const path = fields[i + 1];
    const match = /^:(\d{6}) (\d{6}) [a-f0-9]{40} [a-f0-9]{40} ([A-Z])$/.exec(fields[i]);
    if (!match || !path) return full;
    const [, before, after, status] = match;
    const regular = (before === '000000' && status === 'A') || (before === '100644' && status === 'M');
    if (!regular || after !== '100644') ordinary = false;
    if (status !== 'D') {
      const lesson = lessonFile.exec(path);
      if (lesson) lessons.add(lesson[1]);
      if (media.test(path)) images.add(path);
    }
    paths.push(path);
  }

  // A broad change still gets renders of its changed lessons in addition to the full suite.
  const targets = [...lessons, ...images];
  let scope = 'full';
  if (ordinary && paths.every(path => documentation.test(path))) scope = 'docs';
  if (ordinary && paths.length === 1) {
    if (/^src\/components\/(LibraryPagination|LessonCard|LessonThumbnails)\.astro$/.test(paths[0])) scope = 'discovery';
    if (/^src\/components\/reading\/(LessonFigure|ToolkitFigure)\.astro$/.test(paths[0]) || images.size) scope = 'figure';
  }
  const metadata = paths.some(path => path.endsWith('/lesson.yaml'));
  if (ordinary && lessons.size === 1 && images.size <= 5 && paths.every(path =>
    lessonFile.test(path) || images.has(path) || (metadata && ['editorial/backlog.json', 'src/content/route-ownership.json'].includes(path))
  )) scope = 'lesson';
  return { scope, targets };
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

export function pullRequestImpact(env, run = git) {
  const { GITHUB_EVENT_NAME, GITHUB_BASE_REF, PR_BASE_SHA, PR_HEAD_SHA, GITHUB_SHA } = env;
  if (GITHUB_EVENT_NAME !== 'pull_request' || GITHUB_BASE_REF !== 'main' ||
      ![PR_BASE_SHA, PR_HEAD_SHA, GITHUB_SHA].every(sha => /^[a-f0-9]{40}$/.test(sha))) return full;
  try {
    // Compare the checked-out merge result, including every commit, to its exact event base.
    if (run('rev-list', '--parents', '-1', 'HEAD').trim() !== `${GITHUB_SHA} ${PR_BASE_SHA} ${PR_HEAD_SHA}`) return full;
    return classifyDiff(run('diff', '--raw', '--no-abbrev', '--no-ext-diff', '--no-textconv', '--no-renames', '-z', PR_BASE_SHA, 'HEAD', '--'));
  } catch {
    return full;
  }
}

if (import.meta.main) {
  const { scope, targets } = pullRequestImpact(process.env);
  console.log(`CI scope: ${scope} (${targets.length} lesson or media paths).`);
  // Only fixed scope names and paths from the two strict content patterns reach Actions.
  appendFileSync(process.env.GITHUB_OUTPUT, `scope=${scope}\ntargets=${targets.join(',')}\n`);
}
