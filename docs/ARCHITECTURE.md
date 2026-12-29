# Five Minutes Architecture

**Active publication rules.** Follow the [rolling contract](automation/rolling-publication.md) on current main. It governs selection, review, revision, release and recovery. Earlier schedules, review limits and merge roles apply only to their original workflows. Legacy tasks stay disabled.

Visual foundation: [ADR-0014](adr/0014-positioned-lesson-visuals.md) defines positioned collections, bounded sources and trusted static card/share derivatives. It does not activate weekly scheduling or re-enable the Publisher.

22 October 2026 single-version direction: [ADR-0013](adr/0013-single-lesson-version.md) supersedes all earlier Adult/Teen requirements. Publish and review one lesson from `lesson.yaml` and `adult.md`; retired `teen.md` sources are inert archive material. All non-edition safeguards remain.

Reader-facing naming (updated 31 October 2026): `/` is labelled **Home** in navigation. The featured lesson title is the page heading. The home masthead shows the serif wordmark with the tagline “One worthwhile idea, in five minutes”; the featured lesson shows only its date, with no "Today" or "Latest" label, because the newest release may be several days old under weekly publication. Lesson fallback links say **Back to home**; the 404 link says **Go to the home page**. References to Today below describe the existing internal homepage surface or historical decisions; selection, routes, dates and automation are unchanged.

18 October 2026 ranked-pipeline amendment: `docs/editorial-pipeline.md` supersedes backlog-first selection and permits the bounded data-only next-shortlist refresh only in the legacy daily lesson PR; new ideas and revisions compete on merit and changing relevance. All other pre-existing pool records remain intact. Editorial renewal amendment: ADR-0012 and the shared ranked-pipeline contract in docs/automation/publication-task-contracts.md supersede earlier new-only/import-exclusion/correction-exclusion wording for selected daily backlog candidates. Reader date labels and Today/Earlier eligibility apply globally as ADR-0012 defines. Existing review, source, off-switch, exact-head, same-day and guarded-merge safeguards remain. Direction is Owner-approved; activation waits for the implementation PR's mandatory different-provider review and checks.

Status: accepted target architecture, based on architecture discovery, reproducible 10,000-lesson benchmarks and Owner-approved ADRs. Significant changes require Owner approval under docs/GOVERNANCE.md.

## Product architecture goal

Five Minutes is a content-oriented learning publication. The architecture should make one worthwhile idea exceptionally easy to publish, discover, read, understand, test and explore, while remaining simple to operate and inexpensive to change.

Core journey:

Open -> Featured lesson -> Read -> Understand -> Test yourself -> Explore another idea

## Architectural principles

1. **Git is authoritative.** Product code, lesson sources, architecture decisions and publication changes are reviewable repository changes.
2. **Content first, application second.** Do not introduce application infrastructure unless the product requires it.
3. **Static where practical; dynamic where it buys concrete scale or UX value.**
4. **Individual authoring, independent deployment representation.** Lessons remain individually addressable in Git even when build/runtime representations are bundled or indexed differently.
5. **One lesson identity, one version.** The existing Adult source supplies the single complete lesson; ADR-0013 preserves legacy routes and reader data.
6. **Local-first reader state.** Saved/read/recent/appearance state stays in the browser initially. No account or application database is introduced merely for these features.
7. **Provider and technology portability.** Core application/content logic must not directly depend on hosting-provider APIs. Provider-specific integrations belong at adapters/configuration boundaries. Search and AI-provider integrations likewise sit behind replaceable interfaces.
8. **Evidence before complexity.** Scale decisions should be benchmarked. A hypothetical future problem is not sufficient reason to add infrastructure today.
9. **Production through review.** AI workers create reviewable repository changes; they do not directly publish production.
10. **Accessible, mobile-first, progressively enhanced reading.** The lesson itself must not depend on a heavy client application.
11. **Installable web app.** Five Minutes must be installable and usable with standalone app-like presentation on iOS/iPadOS via Add to Home Screen and in Chrome on supported platforms, while remaining a normal standards-based website.

## Target system

### Source and content

[Fresh start](adr/0012-editorial-renewal.md) · Validate the entire Git collection and permanent route registry first. Then `src/lib/content/release.ts` selects the public lessons, relationships and routes once for the build. All public pages, search, redirects, shares, navigation and sitemap use that selection. Prune unused lesson media from the output only. Reserve old URLs and return 404 with working links. Show only available recommendations and respect exclusions. The complete corpus for browser fixtures builds into `dist-fixtures/` separately from deployable `dist/`.

Canonical lessons are individual structured files in Git, validated against a schema.

Shared lesson metadata includes the immutable ID, mutable slug/aliases, publication time, topic/subtopic/concepts, relationships, provenance/sources and generation/review metadata defined by ADR-0006.

Publication requires one complete Markdown lesson (`adult.md`) and shared metadata (`lesson.yaml`). Retired Teen sources are preserved but not consumed. See ADR-0013.

### Web framework

Astro is the target web framework. The initial production model is a normal static build. Sharding is a measured scale-up mechanism, not a day-one requirement.

The GitHub Actions 20,000-page monolithic benchmark exhausted the smaller CI runner at ~4.29 GiB RSS, while four 5,000-page shards completed at ~1.77-1.78 GiB each. A second independent review reproduced the monolithic build on a larger 15-GB machine and completed all 20,000 pages in ~260 seconds at ~5.9 GiB peak memory. The evidence therefore identifies CI-resource pressure rather than an Astro/static-generation limit.

ADR-0002 defines the sharding-ready contract: catalogue/URL manifest first, one shared URL generator, global pages built once, lesson pages dependent only on their own body plus compact global metadata, and exact manifest/link validation.

### Search

Search is discovery-oriented initially, not full-body text search.

Discovery delivery is tiered rather than forcing one large browser payload onto every screen:

- Today, Library and Topics are statically rendered and progressively enhanced; catalogue browsing does not require the search index.
- A compact browser catalogue contains only the identity/URL/taxonomy/date/title fields needed for Saved/Read joins and lightweight discovery such as Surprise Me.
- Edition-specific search indexes contain the richer discovery fields (title, description/deck, taxonomy/concepts, curated search terms and takeaway) and load only when search is used.
- Generated discovery artifacts use content-hashed names where practical so cached clients do not retain stale indexes.

MiniSearch is the initial candidate behind an application-owned interface. Browser/mobile validation remains a production-hardening gate.

### Reader state

A small storage abstraction owns Saved, Read/Unread, recent lessons, appearance preferences and legacy compatibility fields. The first implementation uses browser-local storage. Components must not access storage directly where doing so would make future sync unnecessarily invasive.

ADR-0013 defines the single-version experience. Reader-state v1/v2 remains readable and exportable without a destructive migration. Legacy edition fields are retained for compatibility and ignored by navigation. Saved and Recent are presented once per immutable lesson identity; saving/unsaving applies across legacy edition keys. Read remains keyed by identity. Missing catalogue entries are retained and reported rather than deleted; Recent stays bounded to 50 stored visits. Unknown extension fields survive edits and imports.

### Production experience

The publication has one complete version of every lesson. Home, Earlier, Library, Topics, Search, Related and Surprise Me all use it. `/adult/<slug>` remains the canonical reading address for link stability, with no audience labels or edition controls. Former Teen links for released lessons and both old discovery families redirect to the current reading or neutral discovery page. ADR-0013 records the complete compatibility contract.

The reading experience defaults to a recall-before-summary ending: after the explanatory body, readers consider the central idea before revealing the answer and takeaway. The validated opt-in `opening: answer-first` mode (ADR-0006) instead shows the existing takeaway once after the opening lead and retains later recall with an answer-only reveal. Reviewed explanatory figures and optional lightweight prediction/choice activities use safe structured contracts; raw executable lesson content remains prohibited. The isolated prototype remains reference evidence only.

### Hosting and runtime

Cloudflare is the initial deployment target, not an application dependency.

The site remains a static deployment artifact for all publication and discovery content: generated lesson HTML, stable application assets and compact discovery data. No lesson-rendering runtime or application database is required. Provider-specific build/deployment configuration remains at the boundary so another static host can replace Cloudflare.

ADR-0010 adds one narrow exception at that boundary: a Cloudflare Worker handles `/api/feedback/config` and `/api/feedback` for private anonymous reader feedback. ADR-0011 adds a public aggregate-analytics API backed by one SQLite Durable Object. The static application owns both small same-origin client contracts; the adapter owns provider integrations and storage. It neither reads nor renders lesson content, and every non-API route remains a static asset.

### Installable app / PWA

Five Minutes is a Progressive Web App as well as a website. The production app must provide a web app manifest, appropriate icons and metadata, standalone display behaviour, secure HTTPS delivery and installability on supported Chrome platforms and iOS/iPadOS Add to Home Screen.

PWA support must remain standards-based and provider-neutral. Core reading must continue to work in an ordinary browser without installation.

Installability does not require a service worker on the target platforms, and the current implementation deliberately has none: the app caches nothing, and reading is network-dependent exactly like the website. A service worker (for example a bounded offline fallback) is optional future work that requires a deliberate decision. Any such caching must stay bounded, must never pre-cache or download the complete lesson catalogue, and must not make newly published or corrected lessons unexpectedly stale. Operational details and cache/update behaviour are in `docs/OPERATIONS.md`.

### Analytics

ADR-0011 records the Owner-approved product-event boundary. `/analytics` is public without a login and reports only bounded daily aggregates. The browser creates no visitor identifier; the Worker does not forward IP, user-agent, referrer or history metadata; storage contains no individual event records. Page/lesson views, edition switches, save actions, Surprise Me, related clicks and outbound clicks are directional product signals rather than unique-reader measurements. The provider-specific store remains inside `deploy/cloudflare/`.

### Reader feedback

The reader previews a screened message and explicitly confirms delivery. After server-side abuse checks the Worker passes only the category, previewed text and a random retry reference to the shared Feedback service. It uses a submission-only credential scoped to Five Minutes. The Owner can request a private review. Centralised Feedback Review checks Five Minutes separately from production under the [operating rules](OPERATIONS.md#private-feedback-runtime). The service clears reviewed text and expires unread messages after 30 days independently of review activity. Existing private issues remain separate. See [ADR-0010](adr/0010-private-anonymous-feedback.md).

### Publication pipeline

The [rolling workflow](automation/rolling-publication.md) uses a reviewed queue PR, one lesson draft and separate author and independent reviewer assessments. Verify provider attribution and checks for the exact revision before a guarded merge. Both providers use the same repository identity, so a username, label or comment alone cannot establish approval. Auto-merge stays disabled. [ADR-0007](adr/0007-publication-lifecycle.md) retains the original daily design.

Published production state derives from the repository. Draft/reviewed/published lifecycle state remains Git/PR state rather than canonical lesson metadata. Hold publication on a stale Zurich release date, unverified sources or technical or budget uncertainty. Use rolling recovery for a missed release date. Today continues to show the latest published lesson.

### Testing and quality gates

The target quality pipeline includes, as appropriate:

- schema/content validation;
- build/static analysis;
- unit tests for pure logic;
- integration tests;
- Playwright critical journeys;
- mobile viewport checks;
- accessibility checks;
- broken-link/content-reference checks;
- architecture-scale benchmark when relevant;
- deployment preview before production.

## Scale evidence

Representative-vocabulary GitHub Actions benchmarks with Node 22 and Astro 5.14.1 measured:

- 1,000 lesson identities / 2,000 pages: 25.27s, ~0.94 GiB peak RSS.
- 5,000 identities / 10,000 pages: 1m45s, ~2.93 GiB peak RSS.
- 10,000 identities / 20,000 pages on the smaller CI runner: heap/resource failure at ~4.29 GiB RSS.
- Four 5,000-page shards: ~54-58s and ~1.77-1.78 GiB peak RSS each.
- Independent second-review machine (4 vCPU/15 GB, Node 22 larger default heap): monolithic 20,000-page build completed in ~260s at ~5.9 GiB peak memory.
- Compact discovery-search benchmark: 20,000 edition documents; 12.49 MiB serialized / 1.86 MiB gzip; build-side feasibility only, not mobile-browser evidence.

The correct conclusion is that static generation is viable and build memory grows materially with catalogue size. Sharding is a demonstrated mitigation for per-process memory, but the synthetic assembly benchmark did not model a complete production site and therefore does not justify mandatory sharding now.

## Repository and operations

The proposed repository structure, build/deployment flow, dependency/secrets strategy, backup/recovery model, AI-worker context and implementation milestones are defined in `docs/OPERATIONS.md`.

The architecture is designed so a clean checkout with pinned dependencies can reproduce the deployable artifact; hosting is replaceable output rather than canonical state.

## Cloudflare deployment boundary

As verified against Cloudflare documentation on 2 October 2026, the Free plan supports 20,000 static files per Pages site or Worker version and paid plans support 100,000. The synthetic 20,001-file artifact omitted real global pages, assets, PWA files and redirects, so it must not be described as a realistic near-fit for the Free limit.

The Owner has decided not to pre-commit to a paid plan or provider migration. Actual production file count is monitored. Before the active hosting limit becomes constraining, the project will compare then-current Cloudflare plans, other portable static hosts and deployment representations. Any material recurring-cost choice remains an Owner decision.

## Deliberately deferred decisions

The following remain design work rather than accidental commitments:

- search-index sharding threshold;
- realistic mobile search performance thresholds;
- any expansion beyond ADR-0011's aggregate analytics contract;
- future cross-device state synchronization;
- final Cloudflare production/custom-domain activation and cutover configuration.

These decisions should be recorded in ADRs when they become significant.

The initial controlled topic/subtopic vocabulary and related-content priority rules are defined by ADR-0008. Concept vocabulary remains editorially extensible and is not a public hierarchy.

## M6.1 implementation boundary

The production reader-state envelope, storage abstraction, edition discovery routing, neutral chooser/forwarding SEO policy and session Return validation are documented in [M6.1 implementation](implementation/m6.1-reader-foundation.md). [M6.3 implementation](implementation/m6.3-reader-state-surfaces.md) documents Saved/Read/recent/appearance and local data portability. They implement ADR-0005/0009 without introducing accounts, server code or prototype dependencies.

## M6.2 implementation boundary

The optional figure and prediction activity contracts, safe asset validation, progressive enhancement and shared recall-first ending are documented in [M6.2 reading enhancements](implementation/m6.2-reading-enhancements.md). The schema-v2 corpus migration must land before authored extensions. No persistent activity state or new service is introduced. Independent code and editorial review are required before publication.
