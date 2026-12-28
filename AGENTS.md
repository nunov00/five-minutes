# Five Minutes

Codex leads this public learning publication. Claude reviews independently. Before substantive work the lead or coordinator reads current approved guidance from its trusted private instructions once, records the short revision privately and pins it for the run except for urgent safety changes. Reject public redirects. Use a previously verified private revision where safe or hold affected work. Keep private policy, settings, communications and reader information out of public work. Independent editorial workers receive only the public brief, necessary task facts and public sources.

## Where to start

- For product changes follow [local safeguards](docs/GOVERNANCE.md), [architecture](docs/ARCHITECTURE.md), [operations](docs/OPERATIONS.md) and relevant decisions in `docs/adr/`. Use the [product backlog](BACKLOG.md), including direct requests. Reconcile authorised owner decisions privately before selecting or changing work. Preserve order and history. Only the owner approves or reopens work. Never publish private reasons. Development is on request.
- For publication follow the [rolling contract on current main](docs/automation/rolling-publication.md), [editorial standards](docs/EDITORIAL.md) and [ranked pipeline](docs/editorial-pipeline.md). The lesson pool is separate. Follow the active contract on [#210](https://github.com/nunov00/five-minutes/issues/210). Never restart historical jobs. One lesson identity and presentation, `lesson.yaml` and `adult.md`. Archived Teen files remain inert. See [ADR-0013](docs/adr/0013-single-lesson-version.md).
- For each handed-off lesson post a separate complete author assessment and receipt on the exact commit before requesting review. Keep numerical ratings out of the brief. Claude judges before opening author scores, records any prior exposure and compares afterwards. Both must independently say Ready and score at least 9/10 on the final revision. No same-provider substitute on rolling lessons.
- Only the independent private service handles reader reports. Never open an inbox or use reports, credentials, retired storage or private findings in development, review or production.

## Engineering boundaries

- Canonical content is validated plain Markdown plus structured metadata; do not introduce MDX/raw executable lesson content.
- Keep core logic provider-neutral. Cloudflare, search engines and AI providers are adapters/configuration choices. Cloudflare configuration lives only in `deploy/cloudflare/`; nothing in `src/` may import Cloudflare APIs.
- Do not add a database, SSR lesson runtime, account system or new service without evidence and the required Owner approval.
- Lesson pages are static. Use a normal static build initially; build sharding is a measured scale-up mechanism, not a day-one requirement. If activated, shard boundaries must never affect public identity/URLs.
- Generate the compact catalogue/URL manifest before rendering; all routes and discovery artifacts use the shared URL generator rather than reconstructing lesson URLs.
- Search is discovery-oriented initially and uses compact metadata, not full lesson bodies.
- Reader state is local-first behind a storage abstraction.
- AI workers may author changes but do not push directly to `main`.
- Never commit or publish secrets or personal data: no personal emails, phone numbers, addresses, location, devices or real financial details in files, PRs, issues, logs or deployed sites. Refer to the Owner by GitHub handle, use `name@example.com` placeholders, and commit with a noreply address. `.github/workflows/privacy.yml` checks every PR commit for non-noreply commit emails, real email addresses and secrets. Configure a noreply address before the first commit: ADR-0007 lesson branches must not be rewritten to fix it. Since 19 October 2026 it is one of ADR-0007's named publication checks, with `baseline`, `e2e` and `lesson-guard`, and a required check in the `main` ruleset.
- Prefer small, testable changes and update documentation/ADRs when architectural behaviour changes.
- Read ADR-0014 and `docs/implementation/figure-toolkit.md` before authoring/reviewing figures. The guard may accept zero to five new, referenced, slug-owned PNG/WebP assets in addition to the active lesson and applicable registry/backlog files. Images keep strict size/dimension, regular-file, metadata stripping, persistent imageRights and rendered-review gates; useful missing visuals produce a concrete `VISUAL GAP` record. No raw SVG/HTML, remote media or candidate code execution is allowed.
- Keep commits atomic at the logical-change level where practical: prepare related code/configuration and documentation together before pushing. Avoid unnecessary sequential commits on CI/CD-connected branches because each push may trigger a full test, preview build or deployment.

## Commands

Use Node.js 22 (see `.nvmrc`) and the committed lockfile:

- `npm ci` — reproducible install;
- `npm run check` — Astro/TypeScript diagnostics;
- `npm test` — unit/integration tests (Vitest, `tests/**/*.test.ts`);
- `npm run test:lesson-guard` — focused hostile-input tests for the M7 automated lesson boundary;
- `npm run lesson:submission -- prepare <main-SHA> --repo <candidate-checkout>` — run from trusted current-main tooling before initial remote submission; derives the branch and reuses the guard. See the task contract for live-state checks and `checks` mode.
- `npm run build` — production static build into `dist/`;
- `npm run test:e2e` — Playwright browser journeys (`tests/e2e/**/*.spec.ts`) against the built site via `astro preview`; build the browser fixture with `FIVE_MINUTES_TEST_LIBRARY_PAGE_SIZE=5 npm run build` first (the pagination journeys require a second Library page), and install Chromium plus WebKit once with `npx playwright install chromium webkit`. Agents: Astro backgrounds `astro preview` for AI agents, so start `npm run preview` first (Playwright reuses it) and stop it afterwards with `npx astro preview stop`;
- `npm run dist:count` — number of deployable files in `dist/` (run after `npm run build`);
- `npm run dev` / `npm run preview` — local development server / preview of the built site;
- `npm run cf:preview` / `npm run cf:deploy` — Cloudflare commands for Workers Builds, which holds the credentials: `cf:preview` creates a Worker Preview (`wrangler preview`) for branch/PR testing, and `cf:deploy` deploys production (`wrangler deploy`). Both use the pinned project Wrangler. See `deploy/cloudflare/README.md`. Do not run them from CI or with committed credentials, and do not use `wrangler versions upload` (Version URLs) for branch/PR testing.

CI (`.github/workflows/ci.yml`) runs on every pull request and on `main`. Use `export SITE_URL=https://example.test` locally. The `baseline` check runs `npm ci`, `npm run check` and `npm test`. It also runs `SITE_URL="" npm run build && SITE_URL="" npm run verify:static` unless a PR is confirmed to change only documentation. It always runs `npm run build`, `npm run verify:static`, `npm run cf:prepare`, `node deploy/cloudflare/verify-redirects.mjs`, `npm run cf:verify-capacity` and `node scripts/count-dist-files.mjs --warn-at 16000` in that order. The `e2e` check then runs `FIVE_MINUTES_TEST_LIBRARY_PAGE_SIZE=5 npm run build` and `npm run test:e2e` (desktop Chromium, iPhone-class Chromium and focused mobile WebKit projects). Run the same sequence locally before opening a PR. The `benchmark-*.yml` workflows are manual-only architecture evidence and are not part of CI.

The [browser test selection](docs/OPERATIONS.md#testing) uses the trusted PR base. Only a narrow, recognised diff can reduce Playwright coverage. Main, manual runs, broad or uncertain changes and local runs without CI inputs use the full suite. Every PR still runs browser tests.

`.github/workflows/lesson-guard.yml` is a separate read-only `pull_request_target` check named `lesson-guard`. It checks out and executes only the current trusted default branch, never the PR head, and fetches candidate lesson blobs only as untrusted data through read-only GitHub APIs. It receives no repository secrets. Verify applicability for every rolling lesson.

`.github/workflows/branch-cleanup.yml` automatically deletes `lesson/` and `capability/` branches when their PR closes (merged or not), using the same trusted-base `pull_request_target` pattern; do not leave disposable-branch deletion as a manual step. See OPERATIONS.md.

Canonical content validation is part of `npm test` and `npm run build`. Pull-request CI additionally supplies the base commit to the tests so `src/content/route-ownership.json` is proven append-only. Do not bypass `src/lib/content/loader.ts` when consuming canonical lessons.
