# Ranked lesson pipeline

Use [rolling publication](automation/rolling-publication.md) on trusted main and the active record on [#210](https://github.com/nunov00/five-minutes/issues/210). The **queue PR** ranks candidates. The **lesson PR** completes the chosen entry. Never refresh the queue inside a rolling lesson. [Earlier procedures](https://github.com/nunov00/five-minutes/blob/2453c624553a6facbeb2e008fee5eb0ed2b506c3/docs/editorial-pipeline.md) are historical and cannot activate a job.

## Pool and shortlist

Keep the complete editorial pool in `editorial/backlog.json`. It includes revisions, original-catalogue transfers, new ideas, parked entries and past dispositions. Keep the product backlog separate. Only a scheduled start can select. Reconcile open work first.

Count distinct feasible queued ideas across the pool. Exclude completed, parked, duplicate, active and blocked carryovers. Run [continuous discovery](#continuous-discovery) at every new rolling selection, even with a full shortlist. Never add filler. If none qualify, keep selection pending for reviewed replenishment. No unqueued draft or empty completion.

Change only the ranking and append permitted new ideas in the queue PR. Preserve every prior entry, its criteria and history. No automatic rewriting, retirement, parking or approval. Keep displaced ideas in the pool. Under version 1 the pool is bounded to 250 entries and 256 KiB. Historical data without a pipeline remains readable. Never drop a live pipeline.

- Rank 10–20 queued keys when available, starting with ten. Explain any shortfall. Each brief has an honest headline, short description, hook, ranking reason, relevance note and up to five evidence URLs. Use `summary` for material changes. Use the actual RFC 3339 assessment instant with an explicit timezone for `assessedAt`. Its Zurich date identifies the selection, even if merge and publication come later.
- For `kind: new`, supply a stable key, proposed slug, priority of at least 1 and actual `queuedAt` when admitted during this selection, with explicit timezone. Check all registry routes, destination and original pool slugs and legacy aliases. No invented identity, creation date, publication timestamp or import history. Assign real identity and dates only when selected.
- Check concepts against all published lessons, historical entries and open PRs. Compare transfers substantively with existing coverage before assigning a new identity. Record missing access honestly.

## Continuous discovery

For new rolling selections after the fresh start recorded on [#210](https://github.com/nunov00/five-minutes/issues/210), use the existing queue PR and first review pair. Earlier selections finish under their opening rules. One search per selection, including across retries and calendar days.

1. **Codex proposes three.** Research three distinct fresh questions beyond the pool. Look for a surprise in ordinary life, a prediction a reader can test, or an unexpected connection. Vary subjects and ways to teach. For each give an unused `idea-<slug>` key, the question, a concrete first 30 seconds on a phone, the insight worth retelling and a checked public source. Check ideas against the full Git catalogue, pool, aliases and open work. Rank them with all eligible existing choices. Keep the three proposals and dispositions in the separate [treatment comment](EDITORIAL.md#challenge-the-topic-before-drafting), including any that miss the shortlist.
2. **Claude proposes three independently.** In the first queue review, use the trusted base and public evidence to devise three fresh pitches in the same format before opening the candidate ranking, sketches or scores. Record these and any prior exposure in the one review response. Then compare all six with the strongest eligible pool choices, including revisions and transfers. Keep the independent treatment challenge and review the actual diff. Reuse both sets by comment ID on subsequent rounds. Never invent a missing set, silently replace one or rerun discovery to get a different result.
3. **Choose on merit.** Deduplicate genuine independent overlap, preserving both proposals. Verify the sources and test what the reader could actually do or notice. Compare the best three and explain the winner against the best alternative from each origin. Codex checks the combined field independently before accepting a verdict. Record the comparison and disposition in the normal decision. A clear challenger or other material shortlist change requires Revise, a correction on this queue PR and fresh independent review of the exact new commit. A Ready response covers only its unchanged ranking. Resolve disagreement under the ordinary review rules. Never skip the winner, bypass a missing review or send a separate brainstorming request.

Append zero to five new ideas, only from these pitches and only when they earn a shortlist place. The six are proposals, with no quota for admission or for who wins. Keep the original assessment instant through revisions. A later addition gets its actual timestamp. Preserve the original identities, queue limits and ten-day window. If the pool is full, keep the proposals in the review record and flag any blocked change. Never evict history to make space.

**Before queue merge**, verify both unedited, attributed trios and their evidence against the current base and final head. From trusted main run the following on the two exact `editorial/backlog.json` blobs with the reserved Zurich date and six recorded keys in provider order.

```sh
node scripts/queue-discovery.mjs BASE.json HEAD.json YYYY-MM-DD CODEX_1 CODEX_2 CODEX_3 CLAUDE_1 CLAUDE_2 CLAUDE_3
```

Require success and the same winning key as the reviewed first eligible entry. This checks structure and chronology. The reviewers must still check independence, distinct ideas, truthful dates, source quality and judgement. Hold on missing evidence or an invalid diff.

## Recording lessons marked for review

Use one revision entry per published lesson. Through reviewed queue administration, preserve the identity, outstanding criteria and feedback. In `reason` record the safe feedback source, reviewed commit when known, severity and reason. Put specific required changes and verification limits in `criteria`. Never include private reader material. Return completed transfers and new lessons as revisions of their published destination using the existing owner-return path.

Queuing preserves current visibility. A [withdrawn lesson](adr/0012-editorial-renewal.md) needs a substantial rewrite under its existing identity and the full current review before returning. A new headline or date alone never qualifies. Record the shortlist position or reason for deferral. Close a superseded tracking issue only after merge, linking the entry and distinguishing tracking from correction. No new issue per flag. Keep required recovery records. Priority zero is reserved for owner returns and conveys no permanent ranking advantage. Honour explicit urgent direction from the owner. Handle factual errors promptly through the correction path regardless of rank.

## Ranking judgement

Judge treatments in order of reader appeal, learning value, distinctiveness, teaching potential and evidence/readiness. Compare the full eligible pool without age or origin bias. Reassess coverage, seasonality and actual developments. Avoid unsupported popularity claims. Stay within [ADR-0007](adr/0007-publication-lifecycle.md) evergreen scope. Exclude unstable news, current politics, medical advice and active controversies.

Apply the [topic challenge](EDITORIAL.md#challenge-the-topic-before-drafting). In the same independent sketches, follow [Design the discovery](EDITORIAL.md#design-the-discovery) from its stated boundary. Compare how quickly each treatment makes the mechanism understandable and which works on a phone with the tools available. Clarity informs teaching potential in the existing ranking order. Give no bonus for adding controls and no penalty for a missing control when a complete supported treatment works. Keep creative advice out of the neutral request. Would a curious non-expert with no prior interest open each of the leading three? Explain the benefit and why the first beats both alternatives. Record the previous and proposed top three, eligible count, additions, movements and removals from the shortlist, shortfall and overlap checks. Separate editorial prediction from evidence. Use focused searches as warranted. Verify material trends against current primary sources and record URLs, dates and findings. An explicitly editorial evergreen judgement may have no URLs. Use only permitted aggregates with source, date and sample limits. No new analytics, polling, panel or automation.

## Reviewer checklist and record

Independently check the full diff and history on the specific queue commit against trusted main. Verify record preservation, allowed additions, uniqueness, eligibility, scope, dates and every brief. Check available public feedback and challenge the top three against recent and competing treatments. Verify supporting sources for the chosen angle and material claims affecting rank. Explain unresolved limitations and each finding's disposition.

Record `PIPELINE: PASS`, `PIPELINE: REVISE` or `PIPELINE: BLOCK`, full commit, count, top three, first-place reasoning, overlap checks and source limitations alongside the required queue verdict. Never score an unwritten lesson's quality or attach a lesson receipt. A defensible adjacent preference is at most MINOR. A genuine shortfall alone does not block Ready. Unsupported premises, duplication, lost work and ineligible choices require actionable findings. Block forbidden history or scope changes. Require preceding material findings, a permitted reservation and fresh review for queue repairs.

## Technical and review boundaries

Only a reviewed, merged ranking fixes the first eligible entry from main. Do not select from a proposed blob, silently skip, substitute or resample. Stop on invalidating changes. Preserve the selected brief and provenance. The data-only lesson PR completes exactly that entry at its release timestamp, removes the first ranked brief using `weeklyRemainingPipeline(base.pipeline, true)` and keeps the remaining order, assessment and records intact. A temporary shortfall can result. Recheck that delta with trusted tools and in review, including any permitted release-date refresh. Never execute candidate code. An unmerged lesson leaves main unchanged.
