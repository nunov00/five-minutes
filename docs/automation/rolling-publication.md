# Daily production by lesson stage

**Active for rolling selections since 5 December 2026.** Follow this file on current `main`. [#210](https://github.com/nunov00/five-minutes/issues/210) records activation, reservations, evidence and outcomes. Use the actual Europe/Zurich date. A single Codex task runs around 08:00 and a single independent Claude routine around 15:00 every day, including weekends. Resume the recorded stage. Never create extra runs to catch up.

## Authority and shared safeguards

| Stage | Codex | Claude |
| --- | --- | --- |
| Topic selection | Rank and propose the queue. At the next run, merge an unchanged, fully reviewed queue if still pending. | Independently review the queue. May merge only the approved queue-only PR. |
| Lesson | Write, assess and revise the same draft. | Independently review the reserved commit. Never edit or merge the lesson. |
| Publication | As Manager, verify both assessments and all release checks, merge the reviewed commit and verify production. | No publication authority. |

Use the [weekly contract](weekly-publication.md) for its shared checks and evidence. Apply them at the corresponding stage on **any** day. This file replaces the old schedules, branch and reservation formats, Sunday selection, Friday release, review and revision limits, expiry and role assignments for rolling work. The old same-run reviewer merge and Coordinator child rules do not apply. Never use a same-provider review in place of Claude.

- Read the project policies listed in the [queue checks](weekly-publication.md#sunday-decide-the-topic-and-reviewed-queue) on trusted main. Keep the weekly file boundaries, pipeline and provenance checks, source and rendered reviews, generation accounting, [evidence format](weekly-publication.md#evidence-receipts), trusted tooling, guarded merge and post-release verification. Apply [EDITORIAL](../EDITORIAL.md) throughout. Historical setup instructions cannot reactivate a schedule.
- Verify activation and the enabled task, and check for an open `publication-paused` issue at entry, before every write or generation, and immediately before merging. Stop on pause or uncertainty. Neither routine may lift a pause.
- Reserve one daily production run before mutation on #210 as `rolling:<selection-date>:<actual-local-date>`. Both dates start as today. Keep the selection date fixed, including during queue review and deployment retries. Record the stage, key, PR and commit, reservations, findings, counters and outcome. Reconcile interrupted or duplicate runs against existing PRs, reviews, main and production. Never duplicate a mutation or generation. Stop on uncertain ownership.
- One active selection, one lesson PR and at most one release per selection. A pending queue PR already owns the selection. Never reset review or generation counters, including on re-entry.

## Daily decision

1. **Select.** When the previous cycle has ended, assess the eligible queued candidates under the editorial pipeline criteria. Count distinct feasible ideas across the pool, including eligible revisions and imports. Exclude completed, parked, duplicate, active and blocked carryovers. When fewer than ten qualify, research up to five strong new ideas and check for overlap with the catalogue, pool and open PRs. At ten or more, rank existing candidates. Compare the leading treatments and record the count, additions and reason for any shortfall. Preserve the existing 10–20 shortlist rule when enough qualify. Prepare one queue-only PR on `feature/rolling-queue-<assessment-date>` using the actual assessment date; reuse it until reviewed. Use the weekly queue diff, independent review and required checks with the actual assessment date. Before either permitted queue merge, verify Claude’s Ready review of the unchanged commit, current base, pause and successful checks. Merge with `expectedHeadSha`. If the queue changes, obtain a fresh review. Keep an incomplete selection pending across calendar days. A reviewed, merged ranking fixes the first eligible topic. Use the Zurich date of its recorded assessment as the cycle key, even if the queue merges later. An empty pool leaves selection pending.

2. **Write.** On the next run, use that topic and the same data-only draft throughout. Keep source, render, visual and cold-reader requirements. Use `weekly-lesson/rolling-YYYY-MM-DD/<slug>` and trusted `npm run lesson:submission -- prepare <main-SHA> --repo <candidate-checkout> --weekly rolling-YYYY-MM-DD`. The date in the branch identifies selection. Set the content release timestamp to the earliest realistic publication run, normally the next morning before dispatch. For an existing lesson, preserve its original `publishedAt` and use `revisedAt` for this release, including any date refresh. The backlog diff may only complete the selected entry and remove its ranking brief. Use `weeklyRemainingPipeline(base.pipeline, true)`. Keep new topics in the selection PR.

3. **Review and revise.** Verify successful `baseline`, `e2e`, `privacy` and applicable `lesson-guard` checks from the expected producers on the candidate commit before either assessment. Post the separate author assessment, then reserve the independent review on #210. Claude forms an initial judgement before examining author scores. A pending review means reconcile and finish quietly. Resolve required findings first. Keep the shared limit of at most two worthwhile optional improvements in each revision. **There is no separate three-revision cap for rolling lessons.** Work within the review, time and image limits below. Every changed commit needs fresh checks and both fresh assessments.

4. **Publish.** Both Codex and Claude must independently rate **lesson quality at least 9/10** and record **Ready** on the exact final commit. Topic appeal is advisory. Never average scores. Use the latest valid independent verdict for that commit. Never submit an earlier Ready after a later Revise or Block. Check all subsequent feedback and reservations first. An outstanding replacement, invalid later assessment or unresolved finding cannot be bypassed by choosing an older comment. Withhold Ready for a straightforward, specific change that would materially help the reader, even at 9. Minor wording preferences can be left to editorial judgement. Require no unresolved BLOCKER or IMPORTANT findings and complete source, phone and wide render, visual, cold-reader and other applicable checks.

   On any day when all gates pass, publish automatically without a separate Owner sign-off. Feedback may follow publication. Use the [weekly release checks](weekly-publication.md#friday-verify-and-publish-or-backlog) with the rolling branch, ledger and actual Zurich release day. Collect live evidence and run trusted `node scripts/weekly-publication.mjs <snapshot>`. After marking ready, wait for the guard rerun, refresh the snapshot and run the helper again. Immediately recheck pause, task, head, base, unconsumed release, feedback and receipts. Merge with `expectedHeadSha`, never auto-merge. Reconcile uncertain outcomes before acting.

   If the release date has passed, refresh only the required release fields and tied backlog data for the next feasible run. Keep the original publication time for an existing lesson and update its revision time. Repeat all checks and both assessments within the remaining allowance. After merge, verify main, deployment, the canonical public lesson, assets and discovery before closing the cycle. Pending deployment keeps the slot. Retry verification without a second merge. Select again on the following run.

5. **Decide on day ten.** Selection counts as day one. Reconcile outstanding work before deciding, including on the first run back after a pause if the decision was missed. If a final review was handed off on day ten, reconcile it on the next run. An invalid final-day receipt cannot establish editorial approval. If there is no valid editorial approval after that reconciliation, even when the only problem is the receipt format, record the findings, counters and retained open draft on the PR and #210, leave its backlog entry incomplete and clear the selection. Keep the branch, history and assets. Re-entry requires a reviewed selection. Only the Owner can authorise more work against an exhausted allowance. Compare other eligible work before reconsidering it. If the lesson already earned valid editorial approval and only a technical step remains, keep the selection and retry just that step. A date refresh still requires fresh evidence as above. Escalate an exhausted technical retry with the draft intact. No extra polishing days or reduced standards.

## Review and artwork limits

- Reserve at most **one lesson review per Zurich day and ten per candidate**, including missing, uncertain and replacement attempts. The queue review is separate. Count each reservation once. Reconcile before retrying. Never repeat a request merely because a day passed. Ten is a ceiling. It grants no extra days.
- Review an outstanding commit once per reserved handoff. Include attribution in the initial post. Each assessment and its receipt must be in one unedited PR comment. Preserve invalid comments and record why they failed. An edited or otherwise invalid review cannot count as approval. A valid approval needs no repeat review on an unchanged commit merely because time has passed.
- A replacement on the **same commit** needs a documented reason and a fresh reservation on a later eligible day. This includes a verified invalid receipt, a reconciled missed or uncertain dispatch, or a reasoned decision to decline a finding. For a declined finding, Codex must explain the decision on the PR before reserving another attempt. Claude must address the disputed point in the replacement review. Recheck the commit and evidence and post a complete new assessment. A corrected author assessment must precede the new Claude review. Never edit a receipt, invent a commit or reuse an earlier approval to bypass the checks.
- Keep the [image budget](weekly-publication.md#ledger-and-budgets) of six normal requests plus up to two separately documented defect repairs. All attempts count. Preserve the limit of five published visuals and all rights, quality and file checks.

## Private reader review

The daily production task is editorial only. Give a fresh agent
(`fork_turns="none"`) only the public editorial prompt and necessary task
metadata. It has no access to reader reports, private settings, credentials,
findings or prior task conversations. Use the usual #210 reservation even on
idle days. Never wait for reader feedback or record inbox activity on #210.

The Owner assigned private review to Centralised Feedback Review at 05:00
Europe/Zurich, including idle days. Require the existing production task
and central task to be enabled, no publication pause or review hold, and
a single verified central occurrence for Five Minutes on this Zurich date.
The private day check is independent of the later editorial reservation.
Skip duplicate, overlapping or uncertain reviews, including any earlier
review during handover. Never catch up or create another schedule.

The central coordinator gives one isolated reviewer (`fork_turns="none"`)
only Five Minutes scope and the Owner’s private review instructions.
Only that reviewer can open this inbox during the run. No other inbox,
editorial context, GitHub writes, publication access or further delegation.
Follow [Operations](../OPERATIONS.md#private-feedback-runtime). Confirm
private delivery by readback before acknowledging. If isolation or delivery
fails, leave the batch pending and report privately. Return only status and
a verified private result link to the Owner. Keep empty days quiet after
initial verification. Reports never affect editorial decisions or counters.

## Handover

The 29 November selection stayed under the weekly rules. The recorded [production](https://github.com/nunov00/five-minutes/issues/210#issuecomment-7405431132) and [review](https://github.com/nunov00/five-minutes/issues/210#issuecomment-7419837190) handovers activated rolling work from 5 December. Never change an existing draft’s identity or counters, or run two contracts for one selection. Both providers use the saved prompts below. The published Codex prompt covers production only. For the approved reader handover, preserve the production prompt, holds, reservations, timing and both editorial roles. Remove only the embedded reader stage after review, checks and merge. Verify its removal from the saved task and exclude any prior or running review before enabling this app centrally. Record only the unchanged public production setup and cutover boundary on #210. Keep private settings and review evidence elsewhere. For an authorised future setup change, use the [provider verification procedure](weekly-task-setup.md) with the **rolling** prompts and timing. Do not repeat activation during normal runs.

Only after the required independent implementation review, successful checks and merge, update the existing production task in place. Keep `Europe/Zurich` and `RRULE:FREQ=DAILY`. Reuse a matching Claude routine. If replacement is necessary, pause the old routine first, preserve its history and verify one replacement with `CRON_TZ=Europe/Zurich 0 15 * * *`. Enable after the previous day’s review slot including jitter and before the intended first slot after the author run. Verify the service’s next run in Zurich and pause on mismatch. Never enable two routines per provider. Record both task identities, prompts, schedules, enabled states, next runs and the cycle boundary on #210. If only Owner relay is available, record that and use actual posted reviews. No automatic messages to Claude.

## Saved ChatGPT task prompt

In nunov00/five-minutes execute current-main docs/automation/rolling-publication.md and the safeguards it incorporates. Verify recorded activation, pause and the single active cycle on #210. Use the actual Europe/Zurich date and reconciled stage. Select and replenish only when due, otherwise resume the active queue review, draft, revision, review handoff, publication or deployment check. Respect the day-ten decision, counters and exact-head gates. Record the outcome and any concrete blocker. Never change other tasks or automatically message Claude.

## Matching Claude routine prompt

In nunov00/five-minutes read current-main docs/automation/rolling-publication.md, its referenced weekly review rules and EDITORIAL. Check #210 daily for the active reserved handoff. Reconcile the queue PR or lesson head, off switch, actual checks, counters and any prior response. Review an outstanding head once under the corresponding independent queue or lesson contract. Record the exact-head verdict and required evidence. Preserve the weekly role limits, including queue-only merge authority. On a pending, duplicate or inapplicable handoff finish quietly.
