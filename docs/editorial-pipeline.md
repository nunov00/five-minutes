# Ranked lesson pipeline

Use [rolling publication](automation/rolling-publication.md) on trusted main and the active record on [#210](https://github.com/nunov00/five-minutes/issues/210). The **queue PR** ranks candidates. The **lesson PR** completes the chosen entry. Never refresh the queue inside a rolling lesson. [Earlier procedures](https://github.com/nunov00/five-minutes/blob/2453c624553a6facbeb2e008fee5eb0ed2b506c3/docs/editorial-pipeline.md) are historical and cannot activate a job.

## Pool and shortlist

Keep the complete editorial pool in `editorial/backlog.json`. It includes revisions, original-catalogue transfers, new ideas, parked entries and past dispositions. Keep the product backlog separate. Only a scheduled start can select. Reconcile open work first.

Count distinct feasible queued ideas across the pool. Exclude completed, parked, duplicate, active and blocked carryovers. Below ten, research up to five strong additions. At ten or more rank existing ideas. Never add filler. If none qualify, keep selection pending for reviewed replenishment. No unqueued draft or empty completion.

Change only the ranking and append permitted new ideas in the queue PR. Preserve every prior entry, its criteria and history. No automatic rewriting, retirement, parking or approval. Keep displaced ideas in the pool. Under version 1 the pool is bounded to 250 entries and 256 KiB. Historical data without a pipeline remains readable. Never drop a live pipeline.

- Rank 10–20 queued keys when available, starting with ten. Explain any shortfall. Each brief has an honest headline, short description, hook, ranking reason, relevance note and up to five evidence URLs. Use `summary` for material changes. Use the actual RFC 3339 assessment instant with an explicit timezone for `assessedAt`. Its Zurich date identifies the selection, even if merge and publication come later.
- For `kind: new`, supply a stable key, proposed slug, priority of at least 1 and actual `queuedAt` on the assessment day with explicit timezone. Check all registry routes, destination and original pool slugs and legacy aliases. No invented identity, creation date, publication timestamp or import history. Assign real identity and dates only when selected.
- Check concepts against all published lessons, historical entries and open PRs. Compare transfers substantively with existing coverage before assigning a new identity. Record missing access honestly.

## Recording lessons marked for review

Use one revision entry per published lesson. Through reviewed queue administration, preserve the identity, outstanding criteria and feedback. In `reason` record the safe feedback source, reviewed commit when known, severity and reason. Put specific required changes and verification limits in `criteria`. Never include private reader material. Return completed transfers and new lessons as revisions of their published destination using the existing owner-return path.

Keep the lesson published while queued. Record the shortlist position or reason for deferral. Close a superseded tracking issue only after merge, linking the entry and distinguishing tracking from correction. No new issue per flag. Keep required recovery records. Priority zero is reserved for owner returns and conveys no permanent ranking advantage. Honour explicit urgent direction from the owner. Handle factual errors promptly through the correction path regardless of rank.

## Ranking judgement

Judge treatments in order of reader appeal, learning value, distinctiveness, teaching potential and evidence/readiness. Compare the full eligible pool without age or origin bias. Reassess coverage, seasonality and actual developments. Avoid unsupported popularity claims. Stay within [ADR-0007](adr/0007-publication-lifecycle.md) evergreen scope. Exclude unstable news, current politics, medical advice and active controversies.

Apply the [topic challenge](EDITORIAL.md#challenge-the-topic-before-drafting). Would a curious non-expert with no prior interest open each of the leading three? Explain the benefit and why the first beats both alternatives. Record the previous and proposed top three, eligible count, additions, movements and removals from the shortlist, shortfall and overlap checks. Separate editorial prediction from evidence. Use focused searches as warranted. Verify material trends against current primary sources and record URLs, dates and findings. An explicitly editorial evergreen judgement may have no URLs. Use only permitted aggregates with source, date and sample limits. No new analytics, polling, panel or automation.

## Reviewer checklist and record

Independently check the full diff and history on the specific queue commit against trusted main. Verify record preservation, allowed additions, uniqueness, eligibility, scope, dates and every brief. Check available public feedback and challenge the top three against recent and competing treatments. Verify supporting sources for the chosen angle and material claims affecting rank. Explain unresolved limitations and each finding's disposition.

Record `PIPELINE: PASS`, `PIPELINE: REVISE` or `PIPELINE: BLOCK`, full commit, count, top three, first-place reasoning, overlap checks and source limitations alongside the required queue verdict. Never score an unwritten lesson's quality or attach a lesson receipt. A defensible adjacent preference is at most MINOR. A genuine shortfall alone does not block Ready. Unsupported premises, duplication, lost work and ineligible choices require actionable findings. Block forbidden history or scope changes. Require preceding material findings, a permitted reservation and fresh review for queue repairs.

## Technical and review boundaries

Only a reviewed, merged ranking fixes the first eligible entry from main. Do not select from a proposed blob, silently skip, substitute or resample. Stop on invalidating changes. Preserve the selected brief and provenance. The data-only lesson PR completes exactly that entry at its release timestamp, removes the first ranked brief using `weeklyRemainingPipeline(base.pipeline, true)` and keeps the remaining order, assessment and records intact. A temporary shortfall can result. Recheck that delta with trusted tools and in review, including any permitted release-date refresh. Never execute candidate code. An unmerged lesson leaves main unchanged.
