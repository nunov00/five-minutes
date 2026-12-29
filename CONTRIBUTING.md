# Five Minutes contributor guide

Apply under [project instructions](AGENTS.md) on the same revision.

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

Run focused local checks and record what you verified. For a prose-only edit, inspect the diff for links and correctness. For code, exercise the changed behaviour and a likely failure. Preview visual or deployment changes. CI runs the [applicable checks](docs/OPERATIONS.md#testing) on each revision. Keep all separate editorial preflight, rendered review and publication requirements.

For local tests, use Node.js 22 (`.nvmrc`) and install dependencies with `npm ci`.

- `npm test -- tests/unit/ci-impact.test.ts` runs one test file. `npm test` runs all unit and integration tests. Use `npm run check` for Astro and TypeScript diagnostics.
- `npm run test:changed` optionally runs Vitest and the selected [browser tests](README.md#browser-e2e-tests). Refresh `origin/main` first and stage new files. The comparison includes tracked edits, even unstaged ones. Untracked files, a missing or diverged base, an empty diff or uncertain scope select the full suite.
- `npm run test:lesson-guard` exercises hostile inputs. Before initial remote lesson submission run `npm run lesson:submission -- prepare <main-SHA> --repo <candidate-checkout>` from trusted current-main tooling. Follow the publication contract for branch naming, live checks and evidence.
- `npm run dev` starts the development server. Use `export SITE_URL=https://example.test`, `npm run build` and `npm run verify:static` for production output. `npm run dist:count` counts deployable files and `npm run preview` serves the build.
- Workers Builds uses `npm run cf:preview` for Worker Previews and `npm run cf:deploy` for production with pinned Wrangler. Keep credentials there. Never commit them, deploy from CI or substitute Version URLs for Worker Previews. See [deployment](deploy/cloudflare/README.md).

Prefer Vitest for validation, transformations and failure handling. Use Playwright for browser behaviour such as layout, focus, gestures and script-free reading. Import `test` and `expect` from `tests/e2e/support/fixtures.ts` to fail on uncaught page errors. Prefer accessible names and visible results.

`.github/workflows/lesson-guard.yml` is a separate read-only `pull_request_target` check named `lesson-guard`. It checks out and executes only the current trusted default branch, never the PR head, and fetches candidate lesson blobs only as untrusted data through read-only GitHub APIs. It receives no repository secrets. Verify applicability for every rolling lesson.

`.github/workflows/branch-cleanup.yml` automatically deletes `lesson/` and `capability/` branches when their PR closes (merged or not), using the same trusted-base `pull_request_target` pattern; do not leave disposable-branch deletion as a manual step. See OPERATIONS.md.

Canonical content validation is part of `npm test` and `npm run build`. On PRs and pushes to `main`, CI supplies the base commit to the tests so `src/content/route-ownership.json` is proven append-only. Do not bypass `src/lib/content/loader.ts` when consuming canonical lessons.
