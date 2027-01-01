# Five Minutes · local safeguards

The project follows its shared operating principles. GitHub records product changes, approvals, evidence and public editorial work. Keep credentials, private policy, reader information and personal data out of files, history, discussions, logs and deployments. Newer verified owner decisions take precedence. Update affected instructions. Hold conflicting work until resolved.

## 4. Authority boundaries

Codex is the Manager and accountable lead. Claude is the independent editorial reviewer. Workers implement only assigned work. Within an approved goal, the Manager handles routine technical choices, fixes, checks, review, guarded merge and deployment verification. The owner decides new features, product direction, priorities, monetisation, material UX or architecture changes, new subsystems, significant refactors or dependencies, material infrastructure or schema changes, new services, permissions, spending, security or privacy changes, additional data collection, destructive or hard-to-reverse work, governance and exceptions. Routine work must be reversible without weakening safety, reliability or future options. No approval comes from a PR comment, label or agent message alone.

### Standing merge authorisation (Owner instruction, 2026-10-03)

The Owner authorises the Manager to merge qualifying Pull Requests without a separate final approval request and to inform the Owner afterwards. This delegation also covers bounded technical clarifications to an existing ADR, such as PR #52's canonical URL amendment, when they remain within the agreed project direction.

Before merging, the Manager must verify that:
- every required job ran and passed on the exact current PR head, including all applicable tests. The `e2e` job must run even when no browser applies. Only the [trusted selector](OPERATIONS.md#testing) can establish that result, for verified documentation alone or queue data alone with no browser targets. Reject missing or skipped jobs. Uncertain changes require the full suite.
- any preview/deployment verification required by the change's scope and risk has succeeded for that head;
- the review required by section 9 for the PR's recorded classification is complete, with no unresolved BLOCKER or IMPORTANT findings; in particular, a `review:integration` activating PR cannot merge before its cumulative qualifying independent review under section 9;
- remaining MINOR findings are explicitly non-blocking and are resolved or recorded as follow-up work;
- the change stays within the Owner-authorised scope and does not introduce an unapproved product, major architecture, cost, privacy, security or destructive decision.

Record the readiness evidence and use an expected-head SHA guard when merging. A changed head always requires fresh checks. Section 9 determines whether independent re-review is also required. Verify each merged commit’s own main checks and any applicable production deployment. A later successful run cannot resolve a missing, failed or cancelled result on an earlier commit. Report the outcome, failures and remaining follow-ups to the Owner.

This is standing authorisation for the final merge gate, not permission to bypass quality checks or expand project scope. Decisions reserved to the Owner still require approval before implementation unless already explicitly delegated. Once that decision or scope is authorised and the gates above pass, do not ask for the same approval again.

## Product work

Use a focused task, branch and PR. Record scope, risk, changed behaviour, tests, preview where needed, review findings, remaining risks and follow-ups. No direct pushes to main. Changes to accepted architecture require a reviewed decision. Keep relevant documentation and regression tests current. Follow the [build and CI checks](../AGENTS.md#commands). Preview changes that affect users or deployment. Use repository deployments, verify production and reconcile emergency actions in Git. For ongoing incidents follow [Operations](OPERATIONS.md).

Every Pull Request also records its implementing provider. Normally it carries exactly one label: `impl:openai` or `impl:anthropic`. If both providers contributed material changes, it carries both labels; each provider reviews the other provider's material changes, or the work is split into separate Pull Requests. Wording drafted by the reviewing provider and adopted by the implementer counts as a contribution and is disclosed on the Pull Request.

## 9. Reviews

### Review classification

Every Pull Request records exactly one classification in its description or as a repository label, together with a short reason:

#### `review:routine`

Independent different-provider review is not required when all of the following are true:

- the change stays within approved architecture and product behaviour;
- it is narrow, reversible and does not alter a public or stored-data contract;
- it does not change a security/privacy boundary, content trust boundary or schema, canonical routing, publication/deployment behaviour, significant dependency/service/cost, material factual content, or the safeguards listed under `review:mandatory`;
- it does not remove, skip or weaken relevant tests, required checks, verification scripts or workflow permissions;
- focused tests and normal CI provide proportionate evidence.

Typical examples are new tests, documentation corrections, mechanical documentation or fixture updates with verified identical production output, small regression fixes, internal refactors with unchanged behaviour, and styling/accessibility corrections within an approved design. A pure typo correction in published content may be routine only when it changes no fact, meaning, source, answer, takeaway or figure. Schema migrations are never routine merely because current rendered output is identical. The Manager performs a focused diff review, records the evidence and may merge under the standing authorisation without a second AI reviewer.

#### `review:integration`

Related work inside an Owner-approved feature or ADR may be implemented in stages and receive one qualifying independent review at the integration gate rather than one review per staging PR. An intermediate PR may use `review:routine` only when it is independently production-safe, reversible, crosses no mandatory-review boundary and is inactive in the strict deployment sense: compared with its base, the production build contains no new or changed deployed page, script or data asset; no sitemap, catalogue or search change; and no new reader-data read or write. Source-only scaffolding that the production build does not expose may qualify. A publicly reachable generated page is active even when navigation does not link to it.

A PR that activates material user-facing behaviour is the integration gate and must not merge until its qualifying independent review is complete. The integration Reviewer evaluates the cumulative feature range and resulting system, not merely the final small diff. This classification is useful for approved feature work whose genuinely inactive scaffolding would otherwise create repetitive review ceremony.

#### `review:mandatory`

A qualifying independent review is required before merge for:

- governance changes and new or materially amended architecture/ADRs;
- security, privacy, authentication, authorisation or executable-content boundaries;
- stored-data formats, schema migrations, or migrations that could lose or reinterpret reader data;
- canonical content schemas, parsing/validation, canonical URLs, redirects, publication automation or material deployment/infrastructure behaviour;
- CI workflows, required-check configuration, verification scripts, workflow permissions, or test changes that remove, skip or weaken a quality gate (adding tests or tightening a gate may remain routine when it changes no other mandatory boundary);
- significant dependencies, external services, recurring costs, destructive operations or difficult-to-reverse changes;
- published lesson facts, sources, answers, takeaways or figures, and material factual/editorial content or batches requiring review under `docs/EDITORIAL.md` (pure typo fixes that do not change meaning may be routine);
- any change the Owner or Manager explicitly elevates because uncertainty or impact warrants another perspective.

Classification is based on the highest-risk part of the change. Splitting a high-risk change into small PRs does not turn it into routine work. When uncertain, elevate the classification or ask the Owner to resolve the boundary.

### Independent AI review and exceptions

For `review:integration` and `review:mandatory`, require a different provider or model family from the implementer, subject only to the explicit exceptions below. Separate sessions, models and subagents within one provider do not establish independence. Treat ChatGPT and Codex as one family, Claude and Claude Code as another. For ordinary mandatory changes and integration gates, GitHub Copilot's automatic PR review may instead count as an independent review *execution* when it did not author the change, reviews the actual diff and relevant context, reports actionable findings or an explicit no-findings outcome, and reviews the final head (or the Manager verifies narrowly scoped MINOR-only remediation under the rule below). Its model provider may overlap with the implementer's; never claim provider independence merely because the review is delivered by Copilot. Copilot's `COMMENTED` review is evidence of a review, not GitHub approval.

**High-risk exception to Copilot eligibility:** changes to governance or reviewer eligibility, security/privacy/authentication/authorisation, secrets, CI/required-check protections or permissions, executable-content trust boundaries, or changes to publication safeguards still require a different-provider review or explicit Owner approval of the exact change after the review evidence is presented. A Copilot review alone cannot authorise changes to the rules that govern Copilot's own eligibility. The Owner approved this eligibility policy direction on 2026-10-14; the implementing PR still requires review and its exact changes to be reported before merge.

For an eligible Copilot review, the Manager must independently check the review's applicability to the current head, resolve or explicitly disposition every finding, verify the required checks and record the review evidence on the PR before merging. A missing, pending, inconclusive or stale Copilot review does not count as independent review for these changes; use a different provider or hold the merge. This rule does not modify the separate scheduled reviewer and fail-closed publication checks for automated lesson candidates under ADR-0007.

Exceptions to the independent-review requirement are allowed only when another AI reviewer genuinely cannot perform the required review, the Owner explicitly requests an alternative, or the lesson-content exception below applies. Record the implementer, reviewer, rationale and any applicable Owner instruction on the PR. Needing an Owner-relayed prompt does not by itself make review impossible.

The independent Reviewer evaluates the relevant exact head or cumulative integration range, records actionable findings on the PR and distinguishes their own checks from implementer evidence.

For [rolling selections](#publication), Claude reviews independently. The [queue PR](editorial-pipeline.md#reviewer-checklist-and-record) ranks topics. The lesson PR completes the selection without the legacy ADR-0007 shortlist refresh.

#### Lesson content: separate-pass review (Owner instruction, 2026-10-09)

Pull Requests that change only lesson content — new lessons, lesson batches and corrections to published lessons under `src/content/lessons/`, plus their required route-ownership entries — may receive a separate-pass review by the same provider as the implementer instead of an independent review. The separate-pass review must be a separate pass from the authoring work, preferably in a fresh session, must re-check the material claims against their sources and complete the `docs/EDITORIAL.md` review for the single published lesson under ADR-0013, and is recorded on the Pull Request like any other review. Record on the PR that this exception was used.

This exception covers lesson content only. Any code, schema, validation, taxonomy, tooling, CI, documentation or governance change in the same Pull Request still requires qualifying independent review under the rules above, so keep lesson content in its own Pull Request. ADR-0007 automated lesson candidates, including only the bounded data-only completion/next-shortlist refresh defined in docs/editorial-pipeline.md, are governed by ADR-0007, which likewise permits a same-provider separate-pass review of both lesson and pipeline in a separate reviewer run, and are never merged through the section 4 standing merge authorisation.

### Review remediation

Every changed head must pass the required automated checks. Independent re-review is required when remediation:

- resolves a BLOCKER or IMPORTANT finding;
- changes security, privacy, factual/editorial, architecture, stored-data, content-validation, routing, publication or deployment behaviour; or
- materially broadens or redesigns the implementation.

The Manager may verify and merge a narrow MINOR-only remediation without returning it to the independent Reviewer when the fix is straightforward, covered by focused tests, introduces no new risk boundary and the PR records the verification. Independent re-review should not be requested solely to confirm MINOR remediation. MINOR findings may instead be recorded and carried into a later Pull Request that already touches the affected files. If a fix grows beyond these limits, reclassify it and obtain re-review on the final head.

### Periodic integration audit

At each milestone integration gate, list every `review:routine` PR merged since the previous milestone. The independent Reviewer examines the combined system and closely samples at least two of those PRs, or all of them when fewer than two exist. Record the list, sampled PRs and any findings on the integration PR or milestone issue. This checks classification drift and accumulated interactions without replaying every already-green routine review. Any actual defect or misclassification discovered is handled normally and may block milestone closure.

Record evidence, findings, decisions and relevant follow-up on the PR. Test failure modes independently for high-risk changes. Technical reviewers must distinguish their own checks from implementer evidence. Do not copy private conversations into the repository.

## Publication

Only the [rolling contract](automation/rolling-publication.md) governs current lesson automation, including who may merge the queue. Codex alone publishes the reviewed lesson. Keep every stronger source, artwork, privacy, check, recovery and release requirement. Section 4 cannot substitute for a publication gate. Older weekday and daily tasks remain disabled. Governance and publication changes still require section 9 review.
