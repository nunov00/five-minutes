import { describe, expect, it, vi } from 'vitest';
import { classifyDiff, eventImpact, localImpact } from '../../scripts/ci-impact.mjs';
import { browserImpact } from '../e2e/support/impact';
import { validLesson } from '../fixtures/lesson-fixtures';

const base = 'a'.repeat(40), head = 'b'.repeat(40), merge = 'c'.repeat(40);
const directory = 'src/content/lessons/2026/first-draft', prose = `${directory}/adult.md`;
const image = 'public/lesson-media/first-draft-vlead.webp';
const modify = (path: string) => `:100644 100644 ${base} ${head} M\0${path}\0`;
const add = (path: string) => `:000000 100644 ${'0'.repeat(40)} ${head} A\0${path}\0`;
const pr = { GITHUB_EVENT_NAME: 'pull_request', GITHUB_BASE_REF: 'main', BASE_SHA: base, PR_HEAD_SHA: head, GITHUB_SHA: merge };

describe('trusted change impact', () => {
  it('compares the checked-out merge to its exact event base and disables rename folding', () => {
    const git = vi.fn().mockReturnValueOnce(`${merge} ${base} ${head}\n`).mockReturnValueOnce(modify(prose));
    expect(eventImpact(pr, git)).toEqual({ scope: 'lesson', targets: [directory] });
    expect(git.mock.calls[1]).toEqual(['diff', '--raw', '--no-abbrev', '--no-ext-diff', '--no-textconv', '--no-renames', '-z', base, 'HEAD', '--']);
  });

  it('defaults to full on manual runs, other targets, invalid history or an unreadable diff', () => {
    const git = vi.fn();
    for (const override of [{ GITHUB_EVENT_NAME: 'push' }, { GITHUB_EVENT_NAME: 'workflow_dispatch' },
      { GITHUB_BASE_REF: 'release' }, { BASE_SHA: '--help' }, { PR_HEAD_SHA: '' }]) {
      expect(eventImpact({ ...pr, ...override }, git).scope).toBe('full');
    }
    expect(git).not.toHaveBeenCalled();
    for (const history of [`${merge} ${head} ${base}`, `${head} ${base}`, `${merge} ${base} ${head}`]) {
      const run = vi.fn().mockReturnValueOnce(history).mockImplementation(() => { throw Error('missing'); });
      expect(eventImpact(pr, run).scope).toBe('full');
      expect(run).toHaveBeenCalledTimes(history === `${merge} ${base} ${head}` ? 2 : 1);
    }
  });

  it('requires the exact previous main for a one-commit push, including squash and merge', () => {
    const push = { GITHUB_EVENT_NAME: 'push', GITHUB_REF: 'refs/heads/main', BASE_SHA: base, GITHUB_SHA: merge };
    for (const parents of [base, `${base} ${head}`, head, `${base} ${head} ${head}`]) {
      const run = vi.fn().mockReturnValueOnce(`${merge} ${parents}\n`).mockReturnValueOnce(modify('BACKLOG.md'));
      expect(eventImpact(push, run).scope).toBe([base, `${base} ${head}`].includes(parents) ? 'docs' : 'full');
    }
    expect(eventImpact({ ...push, BASE_SHA: '0'.repeat(40) }, vi.fn()).scope).toBe('full');
    expect(eventImpact({ ...push, GITHUB_REF: 'refs/heads/other' }, vi.fn()).scope).toBe('full');
  });

  it('includes working changes locally and refuses to narrow unknown files or a stale base', () => {
    const run = (untracked: string, ancestor: string) => vi.fn().mockReturnValueOnce(untracked)
      .mockReturnValueOnce(base).mockReturnValueOnce(ancestor).mockReturnValueOnce(modify('CONTRIBUTING.md'));
    expect(localImpact(run('', base)).scope).toBe('docs');
    expect(localImpact(run('new.js', base)).scope).toBe('full');
    expect(localImpact(run('', head)).scope).toBe('full');
  });

  it('distinguishes non-rendering edits from lessons, assets and automation', () => {
    expect(classifyDiff(modify('README.md') + add('docs/adr/0001-example.md')).scope).toBe('docs');
    expect(classifyDiff(modify('editorial/backlog.json')).scope).toBe('queue');
    expect(classifyDiff(modify('editorial/backlog.json') + modify('BACKLOG.md')).scope).toBe('full');
    expect(classifyDiff(modify('BACKLOG.md') + modify('scripts/weekly-cycle.mjs')).scope).toBe('full');
    expect(classifyDiff(modify('BACKLOG.md') + modify('src/styles/global.css')).scope).toBe('full');
  });

  it('limits a rolling change to one canonical directory, including associated data and visual evidence', () => {
    const raw = add(prose) + add(`${directory}/lesson.yaml`) + modify('editorial/backlog.json') +
      add(image) + modify('src/content/route-ownership.json');
    expect(classifyDiff(raw)).toEqual({ scope: 'lesson', targets: [directory, image] });
    expect(classifyDiff(modify(prose) + modify('src/styles/global.css'))).toEqual({ scope: 'full', targets: [directory] });
    expect(classifyDiff(modify(prose) + modify('src/content/route-ownership.json')).scope).toBe('full');
    expect(classifyDiff(modify(prose) + modify('README.md')).scope).toBe('full');
    expect(classifyDiff(modify(prose) + modify(prose.replace('first-draft', 'second')))).toEqual({
      scope: 'full', targets: [directory, directory.replace('first-draft', 'second')],
    });
  });

  it('rejects ambiguous, malformed, deleted, executable, symlink and injected paths', () => {
    const docs = modify('README.md');
    for (const raw of ['', docs.slice(0, -1), docs + 'extra\0', 'garbage\0README.md\0',
      docs.replace(' M\0', ' D\0') + add('docs/guide.md'), docs.replace(' 100644 ', ' 100755 '),
      add('README.md').replace('100644', '120000'), modify('docs/guide.md\nscope=docs'), modify('docs/../README.md'),
      modify('src/content/lessons/2026/trap\noutput=docs/adult.md'), modify('docs/visuals/references/butterfly.webp'),
      modify('scripts/ci-impact.mjs'), modify('tests/e2e/home.spec.ts'), modify('.github/workflows/ci.yml'),
      modify('src/content/route-ownership.json'), modify('src/lib/content/loader.ts'), modify('src/components/reading/LessonBody.astro'),
      modify('package-lock.json'), modify('src/lib/activities/controls.mjs')]) {
      expect(classifyDiff(raw), raw).toEqual({ scope: 'full', targets: [] });
    }
  });
});

describe('browser applicability', () => {
  it.each([
    [modify('src/components/field/field.css'), 'field'],
    [modify('src/components/reading/Activity.astro'), 'activity'],
    [modify('src/components/LibraryPagination.astro'), 'discovery'],
    [modify('src/components/reading/LessonFigure.astro'), 'figure'],
    [modify('src/components/reading/ToolkitFigure.astro'), 'figure'],
    [modify(image), 'image'],
    [modify(prose), 'lesson'],
  ])('retains real desktop, mobile and WebKit journeys in case %#', (diff, scope) => {
    const result = classifyDiff(diff);
    expect(result.scope).toBe(scope);
    const plan = browserImpact(result.scope, result.targets.join(','));
    expect(plan.chromium).toContain('**/home.spec.ts');
    expect(plan.webkit).toContain('**/m6-integration-webkit.spec.ts');
    if (scope === 'field' || scope === 'activity') {
      const spec = scope === 'field' ? '**/field-demo.spec.ts' : '**/phone-discovery.spec.ts';
      expect(plan.chromium).toContain(spec);
      expect(plan.webkit).toContain(spec);
    } else {
      expect(plan.chromium).toEqual(expect.arrayContaining(['**/discovery.spec.ts', '**/reader-state-surfaces.spec.ts', '**/editorial-render-evidence.spec.ts']));
      expect(plan.webkit).toContain('**/weekly-visuals.spec.ts');
    }
    if (scope === 'lesson' || scope === 'figure' || scope === 'image') {
      expect(plan.chromium).toEqual(expect.arrayContaining(['**/figure-toolkit.spec.ts', '**/archive-catalogue.spec.ts', '**/reading-enhancements.spec.ts', '**/guided-figures.spec.ts']));
      expect(plan.webkit).toEqual(expect.arrayContaining(['**/source-citations.spec.ts', '**/guided-figures.spec.ts']));
    }
  });

  it('matches validated source directories independently of slugs, and every use of a changed asset', () => {
    const lesson = { ...validLesson(), adultHtml: '', teenHtml: '', sourceDirectory: directory };
    const selected = browserImpact('lesson', directory);
    expect(selected.affected(lesson)).toBe(true);
    expect(selected.affected({ ...lesson, sourceDirectory: directory + '-other' })).toBe(false);
    lesson.adult!.figure = { type: 'image', src: image.slice('public'.length), width: 800, height: 600, alt: 'Diagram', caption: 'Diagram' };
    expect(browserImpact('image', image).affected(lesson)).toBe(true);
    expect(browserImpact('full', image).affected({ ...lesson, sourceDirectory: directory + '-other' })).toBe(true);
  });

  it('runs the complete suite when no reliable scope is available', () => {
    expect(browserImpact('lesson', 'src/content/lessons/../../../etc').chromium).toEqual(['**/*.spec.ts']);
    expect(browserImpact('image', '').chromium).toEqual(['**/*.spec.ts']);
    expect(browserImpact('lesson', directory + ',bad').chromium).toEqual(['**/*.spec.ts']);
    expect(browserImpact('docs', directory).chromium).toEqual(['**/*.spec.ts']);
    for (const scope of [undefined, '', 'full', 'unknown', 'lesson']) {
      expect(browserImpact(scope).chromium).toEqual(['**/*.spec.ts']);
      expect(browserImpact(scope).webkit).toHaveLength(6);
      expect(browserImpact(scope).webkit).toContain('**/phone-discovery.spec.ts');
      expect(browserImpact(scope).webkit).toContain('**/field-demo.spec.ts');
      expect(browserImpact(scope).webkit).toContain('**/guided-figures.spec.ts');
    }
  });
});
