# Five Minutes

Five Minutes is a daily learning publication with one clear, complete version of every lesson.

The accepted architecture lives in `docs/ARCHITECTURE.md` and `docs/adr/`. Governance and contribution rules live in `docs/GOVERNANCE.md` and `AGENTS.md`.

## Requirements

- Node.js 22 LTS, version 22.12 or later (Astro 7 requirement; see `.nvmrc`)
- npm (use the committed `package-lock.json` via `npm ci`)

## Local development

```sh
npm ci
npm run dev
```

## Quality checks and production build

Start with the [focused checks](CONTRIBUTING.md#commands) for your change. `npm test` runs the Vitest suite. For a production build and local preview, run `npm run build` then `npm run preview`.

On PRs and `main`, `baseline` validates the code, content, static site and delivery files. In parallel, `e2e` [selects browser checks](docs/OPERATIONS.md#testing) from the actual changes. Both jobs always run.

## Browser (E2E) tests

Install the headless Chromium shell and WebKit once per Playwright version with `npx playwright install --only-shell chromium webkit`. Add `--with-deps` on Linux if needed. Keep ports 4321 and 4322 free.

Use `npm run test:changed` for Vitest and the applicable browser checks. To run all browser tests locally, use a fixture build for the full collection and let the test command rebuild the public collection separately.

```sh
export SITE_URL=https://example.test
FIVE_MINUTES_TEST_LIBRARY_PAGE_SIZE=5 npm run build
npm run test:e2e
```

Run `npm run test:release` with the same `SITE_URL` to check just the public collection. Playwright starts its own preview servers. Never deploy `dist-fixtures/`.

To diagnose a mobile Home failure after the fixture build, run `PW_TRACE=1 npx playwright test tests/e2e/home.spec.ts --project=mobile-iphone`. This keeps traces on failure.

## Reading experience and visual foundation

- `/` is **Home**, with the featured lesson title as its page heading: the newest eligible release by `revisedAt` when present, otherwise `publishedAt` (ties broken by lesson ID), presented as one lesson (ADR-0013). Dates display in the Europe/Zurich editorial timezone. Selection and formatting live in `src/lib/today.ts`.
- `/adult/<slug>` remains the single static lesson URL. Former Teen links redirect to it; the site has no edition selector (ADR-0013). Takeaway and Test Yourself follow the lesson body; the answer uses `<details>`, so it works without JavaScript.
- The reading page owns the only `<h1>` (the presentation title from front matter). Lesson bodies therefore start headings at `##`; the content pipeline rejects `#` in a presentation body, and the sanitized body HTML is rendered unchanged.
- `src/styles/global.css` holds the shared, mobile-first design tokens (colour, type, spacing, shape) and a few components (`container`, `card`, `button`, `eyebrow`, `lede`, `edition-switch`). Light/dark follows the operating-system setting. Reuse these tokens rather than adding new values.
- The site is an installable PWA without a service worker: a web app manifest, locally owned icons and Apple touch-icon metadata, with nothing cached offline. See "Installable app (PWA)" in `docs/OPERATIONS.md` for cache/update behaviour and how to change icons safely.
- Core reading, navigation, Takeaway and Test Yourself work without JavaScript. M5 adds small client scripts for metadata search and Surprise Me; their discovery data is fetched only on interaction. Styles remain external (`build.inlineStylesheets: 'never'`). A future Content Security Policy must externalise or authorise the generated scripts without weakening the policy for lesson content.

## Deployment

Cloudflare is the initial host. Its configuration lives only in `deploy/cloudflare/`. That directory deploys the unchanged `dist/` as Workers Static Assets plus ADR-0010's narrow private-feedback adapter, with production from `main` (`npm run cf:deploy`) and Worker Previews for pull requests (`npm run cf:preview`) through Cloudflare Workers Builds. See [`deploy/cloudflare/README.md`](deploy/cloudflare/README.md) for the setup, limits, secrets and commands. Wrangler is a pinned dev dependency. Any other static host can serve the same `dist/`; feedback requires an equivalent two-path adapter.

## Repository areas

- `src/` — production application code
- `docs/` — architecture, governance, ADRs and operations
- `deploy/` — hosting-provider adapters (currently `deploy/cloudflare/`); not application code
- `scripts/` — build/deployment tooling such as `count-dist-files.mjs`, plus the manual icon generator `generate-icons.mjs`
- `benchmark/` and `.github/workflows/benchmark-*.yml` — retained architecture-spike evidence; not production application code. These tools were written for the spike's Astro 5 package setup and are not runnable against the current production `package.json`. To reproduce the published benchmark results, check out commit `c098907` (the merged architecture spike) and follow `docs/spikes/10k-architecture-benchmark.md`.

Implementation work is tracked from GitHub issue #4.
