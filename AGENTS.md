# Five Minutes

## Governance

Before substantive work, the lead or coordinator reads current approved guidance once through trusted private instructions. Record its short revision privately and pin it for the run except for urgent safety changes. Reject public redirects. If unavailable, use previously verified private guidance where safe or hold affected work. Keep private policy, settings, communications and reader information out of public work.

## Purpose

Publish carefully checked, accessible lessons with one identity and presentation per lesson.

## Responsibilities

- **Lead** — Codex

Claude reviews independently. Independent editorial workers receive only the public brief, necessary task facts and public sources. Report significant results and blockers once through the authorised channel.

## Development

### Where to start

Develop on request using the [product backlog](BACKLOG.md), including direct requests. Reconcile authorised owner decisions privately before selecting or updating work. Preserve order and history. Only the owner approves or reopens work. Never publish private reasons.

### Engineering boundaries

Follow [local safeguards](docs/GOVERNANCE.md), [architecture](docs/ARCHITECTURE.md), [operations](docs/OPERATIONS.md), applicable decisions in `docs/adr/` and the [contributor guide](CONTRIBUTING.md#engineering-boundaries), including its figure requirements.

## Integrations

Keep the lesson pool separate. For publication follow the [rolling contract on current main](docs/automation/rolling-publication.md), [editorial standards](docs/EDITORIAL.md), [ranked pipeline](docs/editorial-pipeline.md) and active contract on [#210](https://github.com/nunov00/five-minutes/issues/210). Never restart historical jobs.

## Verification

### Commands

Run [focused checks locally](CONTRIBUTING.md#commands) and verify the [applicable CI results](docs/OPERATIONS.md#testing) on the current revision. Keep every publication preflight and review.

Before requesting review of each handed-off lesson, post the complete author assessment and receipt together in one separate, unedited PR comment for that exact commit. Keep numerical ratings out of the brief. Claude judges before viewing author scores, records prior exposure and compares afterwards.

## Release

Use reviewed PRs. Never push directly to `main`. Verify deployment. Codex and Claude must each independently say Ready and score at least 9/10 on the exact final lesson revision. No same-provider substitute for rolling lessons. Use `lesson.yaml` and `adult.md`. [Archived Teen files remain inert](docs/adr/0013-single-lesson-version.md).

## Exceptions

Only the independent private service handles reader reports. Never open an inbox or use reports, credentials, retired storage or private findings in development, review or production. Never commit or publish secrets or personal data. Use a noreply commit address.
