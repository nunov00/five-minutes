// CI loads the previous trusted main revision before dependency installation. No PR imports.
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const full = { scope: 'full', targets: [] };
const lessonFile = /^(src\/content\/lessons\/\d{4}\/[a-z0-9]+(?:-[a-z0-9]+)*)\/(adult\.md|lesson\.yaml)$/;
const media = /^public\/lesson-media\/[a-z0-9]+(?:-[a-z0-9]+)*\.(png|webp)$/;
const documentation = /^(?:README|AGENTS|CONTRIBUTING|BACKLOG|docs\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+)\.md$/;

export function classifyDiff(raw) {
  // --raw --no-renames -z gives pairs of mode/status records and literal paths.
  const fields = raw.split('\0');
  if (fields.pop() !== '' || !fields.length || fields.length % 2) return full;
  const paths = [], lessons = new Set(), images = new Set();
  let ordinary = true;
  for (let i = 0; i < fields.length; i += 2) {
    const path = fields[i + 1];
    const match = /^:(\d{6}) (\d{6}) [a-f0-9]{40} [a-f0-9]{40} ([A-Z])$/.exec(fields[i]);
    if (!match || !path || /[\r\n]/.test(path)) return full;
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
    if (paths[0] === 'editorial/backlog.json') scope = 'queue';
    if (/^src\/components\/(LibraryPagination|LessonCard|LessonThumbnails)\.astro$/.test(paths[0])) scope = 'discovery';
    if (/^src\/components\/reading\/(LessonFigure|ToolkitFigure)\.astro$/.test(paths[0])) scope = 'figure';
    if (images.size) scope = 'image';
    if (paths[0] === 'src/components/reading/Activity.astro') scope = 'activity';
    if (/^src\/components\/field\/(FieldDemo\.astro|atlas\.js|cotton\.js|controls\.js|coasts\.json|field\.css)$/.test(paths[0])) scope = 'field';
  }
  const metadata = paths.some(path => path.endsWith('/lesson.yaml'));
  if (ordinary && lessons.size === 1 && images.size <= 5 && paths.every(path =>
    lessonFile.test(path) || images.has(path) || (metadata && ['editorial/backlog.json', 'src/content/route-ownership.json'].includes(path))
  )) scope = 'lesson';
  return { scope, targets };
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

function compare(run, base, ...end) {
  return classifyDiff(run('diff', '--raw', '--no-abbrev', '--no-ext-diff', '--no-textconv', '--no-renames', '-z', base, ...end, '--'));
}

export function eventImpact(env, run = git) {
  const { GITHUB_EVENT_NAME, GITHUB_BASE_REF, GITHUB_REF, BASE_SHA, PR_HEAD_SHA, GITHUB_SHA } = env;
  const pr = GITHUB_EVENT_NAME === 'pull_request' && GITHUB_BASE_REF === 'main';
  const push = GITHUB_EVENT_NAME === 'push' && GITHUB_REF === 'refs/heads/main';
  if ((!pr && !push) || ![BASE_SHA, GITHUB_SHA, ...(pr ? [PR_HEAD_SHA] : [])]
    .every(sha => /^[a-f0-9]{40}$/.test(sha) && !/^0+$/.test(sha))) return full;
  try {
    // Accept the exact PR merge or a single squash/merge onto the previous main.
    const [commit, first, second, ...extra] = run('rev-list', '--parents', '-1', 'HEAD').trim().split(' ');
    if (commit !== GITHUB_SHA || first !== BASE_SHA || extra.length ||
        (pr ? second !== PR_HEAD_SHA : second !== undefined && !/^[a-f0-9]{40}$/.test(second))) return full;
    return compare(run, BASE_SHA, 'HEAD');
  } catch {
    return full;
  }
}

export function localImpact(run = git) {
  try {
    // Compare all tracked edits, including unstaged ones. Never overlook new files.
    if (run('ls-files', '--others', '--exclude-standard', '-z')) return full;
    const base = run('rev-parse', '--verify', 'refs/remotes/origin/main').trim();
    if (!/^[a-f0-9]{40}$/.test(base) || run('merge-base', base, 'HEAD').trim() !== base) return full;
    return compare(run, base);
  } catch {
    return full;
  }
}

const main = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (main && process.argv[2] === '--local') {
  const { scope, targets } = localImpact();
  console.log(`Local scope: ${scope}`);
  if (process.env.FIVE_MINUTES_TEST_LIBRARY_PAGE_SIZE) throw new Error("Unset the fixture override before testing a release.");
  const env = { ...process.env, SITE_URL: 'https://example.test', FIVE_MINUTES_CI_SCOPE: scope, FIVE_MINUTES_CI_TARGETS: targets.join(',') };
  const npm = (script, vars = env) => execFileSync('npm', ['run', script], { env: vars, stdio: 'inherit' });
  npm('test');
  if (scope !== 'docs' && scope !== 'queue') {
    npm('build', { ...env, FIVE_MINUTES_TEST_LIBRARY_PAGE_SIZE: '5' });
    npm('test:e2e');
  }
} else if (main) {
  const { scope, targets } = eventImpact(process.env);
  console.log(`CI scope: ${scope} (${targets.length} lesson or media paths).`);
  // Only fixed scope names and paths from the two strict content patterns reach Actions.
  appendFileSync(process.env.GITHUB_OUTPUT, `scope=${scope}\ntargets=${targets.join(',')}\n`);
}
