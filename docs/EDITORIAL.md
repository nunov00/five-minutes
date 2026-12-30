# Five Minutes editorial standard

Teach one worthwhile idea to a curious reader on a phone. Make the question irresistible, give the answer early and explain why it works. A reader who stops after the core should be able to explain it to a friend.

This guide governs the single published lesson. Use the [ranked pipeline](editorial-pipeline.md) for selection and the [rolling publication guide](automation/rolling-publication.md) on trusted main for authority, checks, timing, evidence, limits and recovery. No review, score or technical pass alone authorises publication.

## Publication standard

Accuracy, usefulness and attention each have to stand up independently. A lively story with an unsupported claim, an accurate list of facts and a useful answer buried under qualifications all need work. Respect the reader's time, language and trust. Five minutes is a promise of focus. There is no reading-time quota.

Apply this standard to new lessons and substantial revisions, including imports. Review a single version for the general reader. Leave historical versions inert. Apply these rules when the first draft commit is created after this standard merges. If it predates the merge, all later revisions, reviews and publication checks keep the rules the candidate started under. The [earlier standard and transition terms](https://github.com/nunov00/five-minutes/blob/2453c624553a6facbeb2e008fee5eb0ed2b506c3/docs/EDITORIAL.md) apply to older work. Nothing here orders a bulk retrofit or changes the current cycle.

## Challenge the topic before drafting

The discovery practices in this section, **Teach quickly, then go deeper** and **Cold-reader test** apply only to rolling selections whose first daily reservation on [#210](https://github.com/nunov00/five-minutes/issues/210) follows [this amendment](https://github.com/nunov00/five-minutes/pull/259). Use the amendment’s merge time. For these practices the reservation time takes precedence over the first-draft time. Earlier selections keep their original approach through every revision.

Start with [continuous discovery](editorial-pipeline.md#continuous-discovery) for new selections under that procedure. Compare the three strongest eligible treatments, or explain a genuine shortfall. For each, consider the question, proposed headline, short description, expected reward and visual concept. Check scope, access to evidence, distinctiveness and feasibility before judging appeal. Compare the central idea, reasoning, takeaway and examples against the catalogue and outstanding work. A different title alone does not make a new lesson.

In the existing queue assessment, explain why a curious non-expert might pick each story, what matters to them and what they would discover. Could the opening picture honestly show the subject and puzzle? What limits the angle? Suggest at most two worthwhile improvements per pitch and decide whether a competitor is stronger. Record a comparative recommendation and any unresolved limitations. Defer an unsuitable angle.

Author and reviewer form their own initial topic judgements, giving brief reasons and whole-number appeal ratings from 1 to 10. Keep author scores separate from the handoff. Disclose earlier exposure. Treat appeal as a prediction, never measured demand, an eligibility threshold or a ranking formula. Do not assign lesson quality to an unwritten lesson. The reviewed, merged queue fixes the choice.

**Choose independently.** For each of the leading three eligible topics, or all if fewer, the author sketches what the reader expects, what they could notice on a phone in thirty seconds and why it matters. Keep the openings, comparison and reasons together in one separate, unedited queue comment headed `Creative treatment sketches @ <full queue SHA>`. Keep sketches and ratings out of the reservation, title, PR description and request. Identify only the subjects or neutral questions there alongside required operational evidence. Before consulting the sketches, ranking briefs or scores, Claude records a possible treatment for each in working notes. In the same queue verdict, report those ideas, any prior exposure, the strongest alternative and why the selected treatment wins or needs revision. Advice stays at design level. Codex writes the lesson. Use the existing review pair and ranking rules.

### Design the discovery

Apply this exercise to selections first reserved after this guidance merges and only to articles that have not already been started. A parked or previously drafted article retains its existing obligations. In the independent sketches, imagine one phone screen for each leading idea **before writing the article**. What will the reader expect? What can they do or notice within thirty seconds? What explains the difference, or changes how they understand a clue? What might they show a friend? A proposer can reuse a complete pitch as their own sketch. The other person still sketches independently. Compare all leading candidates as usual.

For each new lesson, the author and reviewer independently consider [all five ways to test an idea](implementation/figure-toolkit.md#five-ways-to-test-an-idea) in their existing sketches. Could the reader drag objects together to compare them, change one input in a simulation, get a response to their own prediction, try a real-world experiment or trace a path to discover a constraint? Choose what makes the idea easiest to understand. Explain the winning choice in the usual comparison. A still or a few words may win. No quota or extra review round.

In the existing lesson review, try the activity and skip it too. Check scale and worked examples, model assumptions, and the feedback for each prediction. For an experiment, try the instructions unaided where feasible and explain what someone who sees no effect can learn. For tracing, try a tempting wrong turn, recovery and the claimed solution. Check that a finger can draw from a dot and still scroll elsewhere. State testing limits. Keep the explanation complete in prose and without scripts.

After both sets of ideas are on record and the merged queue fixes the choice, Codex picks the strongest approach, combines useful insights or explains why a direct opening works better. Write the copy independently. Try the crucial moment first. If the reader could tap through without understanding what changed, simplify it before drafting.

- **Predict.** A prose question can accompany a still. The optional text prediction panel comes before the article. If the headline says a wet patch is darker, asking which patch looks darker gives the reader nothing to work out. Ask which sends back more light. Let the reader make the patch and see where the light goes.
- **Change one thing.** Keep the reference still. Moving Greenland south makes the change in apparent size visible. Show what moving it back does. Explain why the map changes while the land stays the same.
- **Reinterpret a clue.** In a story, a detail that seems wrong can become the key to the explanation. Keep the facts in view and let the reader see what they missed.
- **Look closer.** Connect the visible effect to one hidden step. Follow one light path across the dry and wet views. Tell readers what to look for before explaining it. An example like wet jeans tests whether the explanation travels.

When a useful interaction is missing, either contributor can record a [`VISUAL GAP`](implementation/figure-toolkit.md#visual-gaps-and-review) on the lesson PR. Describe the action, the insight it could reveal, why existing tools fall short and another likely use if known. Continue with a complete supported explanation. Never add executable content or product backlog edits to a lesson PR.

### Read like someone about to scroll past

For rolling selections first reserved after this section merges, apply this test to articles starting from scratch. Keep existing drafts on their original terms. Use the existing sketches, assessments and [review limits](automation/event-reviews.md#bounded-conversation).

**Challenge the idea.** Once both sets of sketches are recorded independently, Claude challenges an assumption behind the leading idea. What might a curious newcomer actually want to try instead? Compare a genuinely different way in, even if it drops a favourite effect. Codex answers through the choice of treatment and explains it in the existing assessment.

**Try it first.** On every revision, start the phone review with the rendered opening. Claude checks the assessment heading and revision, tries the opening and records an independent first judgement before consulting author evidence. Attribute any later evidence to its source. If there is an activity, operate it wherever possible on the exact revision using trusted main and inert lesson data. Follow the first plausible impulse without instructions from the author, then try skipping it. For prose, notice the first detail that earns another swipe or fails to. Distinguish direct observation, emulation and prediction. If unable to interact, describe the limitation and cite any verified evidence. Stills cannot establish touch behaviour. Hold Ready if a material question remains. Preserve the required render and cold-reader checks.

For the author and returning reviewer this is a usability check. Disclose familiarity. When judging understanding, give a fresh reader’s unaided retelling and changed example more weight than a familiar reviewer’s enthusiasm. Keep the opening questions out of the cold read. An AI judgement cannot establish audience appeal.

For example, a reader taps through a queue animation and remembers which line won. Can they explain why the person who arrived first waited longer? If the key delay passed unnoticed, try pausing at the moment both lines look equally good and let the reader spot what will hold one up.

**Rework the opening when it matters.** For a material weakness, Claude identifies the moment, suggests a different approach within the existing suggestion limit and names an observable sign of improvement in the finding, before the rewrite. Codex can throw out the whole opening on the same draft, keeping the selected question, identity, history and budgets. Claude gives design advice only. Codex writes and tests the revision. In the next assessment, report what happened against that test when addressing the finding. Judge the complete lesson independently on the new commit, even when the idea was your own.

Use the ordinary findings and verdict. A generic opening without a reason to care warrants revision even at nine. Personal taste or a lack of novelty alone does not. Keep iterating while a specific change could materially help and the rules permit it. Stop when settled or progress stalls. Never seek another review just to use the allowance or publish with an unresolved issue that prevents Ready.

## Teach quickly, then go deeper

Before writing, put the answer in two plain sentences. Sketch the question, hook, causal steps, reader connection, memorable detail and additional understanding. If the idea cannot be explained and sourced that simply, refine it first. Vary voice and structure with the subject. [Editing examples](editorial/examples.md) show how.

1. **Title and description.** Promise a specific reward. Add information in the description. Use the search terms readers would use naturally. Check what the title and cover together suggest, including any misleading expectation.
2. **Hook.** Start in the reader's world when possible. A misted window or a queue that barely moves puts a puzzle in front of them. Otherwise use a concrete situation or direct question. Make the stakes clear in two or three sentences. Skip introductions, definitions and history unless the story itself calls for them.
3. **Quick answer.** By the end of paragraph two, answer the question in one or two plain sentences. Earn attention with the explanation that follows. Avoid suspense tricks, exaggerated stakes and clickbait.
4. **Core.** Use one concrete example to explain each link between cause and effect. Let each paragraph answer a question the previous one raised. Develop a worthwhile implication, limit, trade-off or step that goes beyond naming a concept. Test that the explanation still holds without its analogy. Hook, answer and core often fit in 150–350 words. Use that as a prompt to cut.
5. **Payoff.** Resolve the opening with a memorable image, consequence or connection. Stop there if the reader has what they need. Do not recap the article.
6. **Optional depth.** A single clearly optional section, normally under 200 words, can reward curiosity with one or two further ideas. Keep the essential explanation in the core. Put each necessary qualification beside the claim it limits. Aim for at most one caveat sentence here and end on a discovery.

**Write for the reader.** For selections covered by the [discovery boundary](#challenge-the-topic-before-drafting), thirty seconds is a prompt for the author. A direct explanation can win without an activity or surprise. Try a clue that changes the meaning of a story, a comparison with a fixed reference or a safe observation with a fallback. Static panels can let readers revisit a sequence. Use approved figures and record missing capabilities as a `VISUAL GAP`. Cut controls that add effort without insight. Give the answer by paragraph two even if the activity is skipped.

### Takeaway and retrieval

Write one durable sentence in the takeaway field, in different words from the quick answer. The page shows it once, normally after recall. Do not repeat it in the body. Ask the reader to apply or explain the insight. Check that the answer supplies the reasoning without introducing unsupported information. A number or word copied from the title makes a poor test.

### Topic-led opening and optional early answer

Only the [butterfly pilot](https://github.com/nunov00/five-minutes/pull/192), ID `a303d4bc-85eb-4bd8-b9af-03037b3f27ea`, may use `opening: answer-first`. Omit the field everywhere else, including revisions. Its use on any other automated candidate is a BLOCKER. Expansion requires an explicit recorded owner decision and review.

For the pilot, pose the colour puzzle in paragraph one without solving it. Its lead and single takeaway follow immediately. Avoid repeating that answer in the title, deck and opening. Test the next causal step in recall. End with a supported implication. Keep explanatory figures beside the relevant prose under [ADR-0006](adr/0006-lesson-schema-and-identity.md). Keep other lessons' order unless explicitly revised and reviewed.

## Clear English for non-native readers

A reader with intermediate English should be able to follow the lesson in one careful read, without repeated dictionary checks. Apply this to every field readers encounter, including labels, alternative text, activities and feedback.

- Use British spelling and grammar, familiar international words and direct verbs. Explain new terms, acronyms and necessary regional vocabulary at first use. Avoid idioms and cultural assumptions.
- Show the action. “The back half rolls to the left” lets the reader picture what changes. Name the object again if “this” or “it” could refer to two things.
- Usually give each sentence one main idea and each core paragraph one job, often in four sentences or fewer. Read aloud. Split stacked qualifications and replace abstractions with the actual movement or reasoning.
- Keep the precision and uncertainty the facts require. A simpler sentence that changes the meaning is a factual problem. Readability tools are optional diagnostics.

### Cold-reader test

Before either lesson-quality rating, give a fresh helper, where available, the title and description with the cover, opening, quick answer and core. Before the read, both assessors must check that the reader receives every figure, caption and alt text in reading order. Supply alt text separately alongside screenshots and check that controls obscure no text. If anything was omitted, repeat with a fresh reader and the complete material before rating. Use the rendered revision or its screenshots. If images cannot be shown, use the text with captions and alt text in place and record the limitation. This fallback does not replace visual inspection. Exclude sources, author notes, PR history, reviews and scores.

Ask a curious adult with no specialist knowledge to read once, retell the idea and mechanism in three plain sentences and list every sentence read twice and every unfamiliar word. Quote the retelling and both lists, including empty results. Identify the reader. Without a fresh helper, label the author's attempt **self-edit cold read** and a returning reviewer's attempt **repeat read**. This evidence belongs inside the review and grants no approval.

**Check understanding.** For selections covered by the [discovery boundary](#challenge-the-topic-before-drafting), each assessor independently writes down a changed example, its expected answer and the reason before asking. Cite the passage from the material the reader actually saw that makes the answer inferable. After the reader’s cold retelling, ask what happens and why. Reuse a retrieval question only when it changes a detail and its answer is unseen. Record the first unaided answer and reasoning, any repeat reading or hesitation, what held attention and what the reader would retell. Later help or replay cannot replace that first result. Record any unfair question, discard it and use a fair one. A gap in the explanation that prevents applying the idea is IMPORTANT with or without controls. Keep the cold-read disclosures and independent judgements.

Inability to explain the idea or mechanism after one pass is IMPORTANT. Identify the passage and propose clearer wording. A failure in the hook, quick answer or core rules out a lesson-quality score of 9 or 10. Investigate individual stumbling points, including figures. Record IMPORTANT for a real comprehension gap, otherwise explain a MINOR finding or why none is needed. Difficulty confined to optional depth is usually MINOR.

## Research and source practice

Use the strongest accessible evidence for each material claim. Prefer original research for experiments and authoritative reviews, textbooks or official accounts for established explanations. Trace repeated claims back to evidence. Verify quotations and attribution from the original. Check changing facts close to publication, seek independent support for consequential or contested claims and describe material uncertainty. Stay inside the approved topic boundary.

Record what you actually checked, including pages, versions and access limits. An abstract or preprint must be identified as such. Never treat a headline, source list, generated picture or attractive analogy as proof. Verify examples, calculations, units, denominators, comparisons and conditions. Distinguish an illustrative model from observed behaviour.

### Reader-facing source references

Connect the central explanation, important numbers, material historical and experimental claims and factual diagrams to their sources. Keep the hook free of markers when its premise is supported later. Normally put one marker at the paragraph end. Separate distinct claims or cite them individually. Explain why a single claim needs multiple sources when stacking markers. An unexplained departure from the default is MINOR. Missing necessary support requires revision.

Use the ordered `sources` array in `lesson.yaml`. Include known author or organisation, work title and publication year in `title`, plus `publisher`, direct HTTP(S) `url` and actual `accessedAt`. Never invent missing details. Use an optional plain-text `note` or PR evidence for research notes. Put reader-critical qualifications beside the claim.

In prose, `[^1]` points to the first source. Reuse markers as needed and recheck after reordering. Factual diagrams require a caption reference. Figure descriptions may also cite. Keep markers out of headings, link labels, alt text, diagram labels and other presentation fields. Code stays literal. No footnote definitions or second bibliography. Ordinary descriptive links remain available. Check the numbering, targets, compact Sources list and return via browser Back on phone and wide layouts, including keyboard and no-script navigation. Backfill only through reviewed substantive revision.

## Visual appeal and artwork quality

### Art direction before generation

Every new lesson needs a compelling lead image. Reassess the existing lead during a substantial revision and improve or replace it when it falls short. An exception requires author and reviewer agreement on why an image would not serve this particular reader. A poor attempt, unavailable tool or spent allowance never justifies omission.

Before generation record the question, scene or subject, curiosity, focal point, composition, mood, medium, colours, factual constraints and intended article, thumbnail and share uses. Keep the actual prompt and evidence of origin. For a retry, identify the defect and intended fix. Adapt the [style guide](visuals/style-kit.md) to the subject.

Follow the [image reservation rules](automation/rolling-publication.md#review-and-artwork-limits). Across the entire rolling candidate, count every attempt, edit, failure and uncertain dispatch. Six normal requests have no separate lead cap. At most two further repairs each need an assessed defect and a specific fix recorded and reserved before dispatch. Eight is absolute. Reuse good assets. If the standard cannot be met, retain the work and defer under the publication rules.

### Acceptance standard

Judge the actual optimised article on phone and wide screens, Home and Library thumbnails and generated share image. Inspect derivatives alone and with the title and description where available. Check focal point, colour, light, detail and honest topic fit. Does the composition invite a closer look? Look for malformed objects, impossible geometry, stray lettering, distracting clutter, compression damage, lost detail and cropping. Generic stock imagery, visual clichés and irrelevant spectacle fail. Label conceptual work honestly. Generated imagery can illustrate an idea but cannot establish a fact.

### Explanatory figure rules

For each new lesson, import and substantial pass, decide whether a spatial, sequential, comparative, quantitative or causal relationship becomes materially clearer when shown. Include a useful explanation beside its text. If prose works as well, record why. If selection, a brief or review proposed a figure, describe what a good version would show and why prose conveys it equally well. The reviewer must test that reasoning. A weak first attempt cannot settle the decision.

Before drawing, record “After three seconds, the reader sees that …”, what the eye finds first, the treatment and one or two choices of colour, composition or type that make it polished. Simplify or split overloaded diagrams. Show recognisable objects. Reserve abstract construction lines for geometry already explained. Prefer a few legible words, roughly eight as a guide, and three or four ordered panels for a sequence. Use a short series key when helpful. If a reader needs a legend to recognise an object, redraw it.

Check labels, scales, positions, relationships, stages, captions and final artwork against sources and any calculated sketch. Flag schematics and departures from scale. Supply meaningful alt text and a short caption. Add a description when information would otherwise be lost. Judge the basic relationship before expanding it. Check clipping, collisions, overflow, legibility, visual hierarchy and phone-width appeal. A technically correct but unattractive diagram needs work.

Use [ADR-0014](adr/0014-positioned-lesson-visuals.md) and the [figure toolkit](implementation/figure-toolkit.md) when working with figures. Allow up to five distinct, justified visuals, including at most one raster lead. Keep the older singular format valid. Choose vetted patterns and semantic symbols. Only path tracing accepts bounded dot positions. Never accept other layout coordinates, drawing commands, colours, HTML, SVG, remote media or executable embeds. Assess a safe static fallback. Record a blocked useful illustration as `VISUAL GAP` with the proposal and missing capability or evidence. Never substitute generic boxes or silently omit it.

Use local PNG/WebP within all file and dimension limits, 1500 KiB total. Preserve per-asset `imageRights` in `lesson.yaml` for every required source, including revised imports. Verify creation, origin and licence against evidence. Citations cannot replace permission. Strip private and text metadata, EXIF, XMP and ICC profiles. Verify actual browser decoding and natural dimensions.

### Separate visual judgement within the existing review

Both assessments record two prose decisions, with actual routes, files, viewports, limitations and reasons.

- **ARTWORK: PASS / REWORK / INCOMPLETE** covers the lead's attraction, topic fit, craft and actual outputs. For each explanatory figure, identify what the reader sees easily on a phone and what makes it visually strong. Use **ARTWORK: OMIT** only for an agreed justified omission.
- **FIGURE: PASS / OMIT / REWORK** covers additional explanatory figures. Explain omissions and inspect included figures on both layouts. An illustration that needs its expanded description merely to decode the drawing normally warrants an IMPORTANT finding.

A bland, misleading, cluttered or visibly flawed result that misses the standard is IMPORTANT. Missing inspection is INCOMPLETE. Both assessments must accept the visuals on the final revision. An unresolved disagreement, unjustified omission or failed inspection prevents release. No extra scores, fields or review rounds.

## Figures and prediction activities

Assess a prediction or choice on every new lesson, migration and substantial pass. Add it when predicting, ordering or choosing helps explain the mechanism. Record why it earns space or why it would distract or duplicate recall. Keep it under a minute, normally five or fewer short numbered steps. Name each object before use. Keep the prompt clear and any prediction short. Verify the answer and explanation without JavaScript.

For each wrong option, name a believable misconception the explanation resolves. Test the choices without the key. Remove wording clues, absurd alternatives and unsupported claims. Apply the same test to choice-based retrieval. Do not invent options for an open question.

## Drafting and critical self-edit

Before opening the PR, read the finished lesson at the reader's pace. Fix weak passages first. Incorporate the evidence below once in the existing assessment.

1. Complete “After this lesson the reader can explain ___ and why it happens.” Point to the passage that adds reasoning. Mentally remove it. Losing only terminology, length or arithmetic signals missing depth. Cut or move any other paragraph the reader does not need.
2. Test the central comparison. What changes, compared with what, and why does that matter? Identify the concrete anchor or resolved ambiguity. Remove decorative precision and self-congratulation. Do not make readers infer missing examples or reference points.
3. Check every answer, misconception, visual and source against the text. Run the cold read, check the actual rendered lesson and complete all applicable validation. Fix failures before handoff.

### Revising after review

Consider all findings together. Recheck changed claims directly against their sources. Repeat the relevant drafting checks, plain-English pass and full assessment on the new revision. Record the disposition of each finding with evidence, including reasoned disagreement. Replace weak text before adding more. Preserve what already works. Check for regressions.

Report body word counts before and after revision. If adding material, identify what was cut or simplified, or why the extra words help. Reviewers check the improvement independently. Growth with no clarity gain is at least MINOR. Resolve required findings first and limit optional improvements to two per revision.

## Review outcomes

- **BLOCKER** prevents safe or trustworthy publication. Examples include a material factual error, harmful advice, a missing or misrepresented source, plagiarism and an identity or route conflict.
- **IMPORTANT** requires revision. Examples include a missing causal step, unsupported central claim, failed comprehension, misleading title, substantial duplication, weak recall, patronising language or a generic treatment without a reason to care, memorable explanation or payoff.
- **MINOR** means local polish that leaves accuracy, comprehension and reader value intact. Record and explicitly accept any remaining minor findings before merge.

Only for a narrow correction to an already published lesson, pre-existing weaknesses in interest, memorability, payoff or depth may be deferred to a linked issue if the change neither introduces nor worsens them. Ratings must stay within the correction’s scope. Unpublished drafts, new lessons and substantial revisions must meet the full reader-value standard. Review the lesson and keep every other safeguard, including accuracy, sourcing, safety, essential reasoning and visual verification.

**Ready** requires all automated gates and no unresolved BLOCKER or IMPORTANT. Use **Revise** or **Block** on deficiencies or uncertainty. Withhold Ready for a straightforward, specific improvement that would materially help the reader. A minor wording preference can wait.

## Required review record

For each rolling lesson release **Codex and Claude must independently record Ready and each score lesson quality at least 9/10 on the identical final commit**. Topic appeal is advisory. Never average scores. A high rating cannot waive a finding. Technical success alone cannot establish quality.

After verified checks and before handoff, the author posts a separate top-level comment headed `Author quality assessment @ <full candidate SHA>`. Keep numerical self-ratings out of the PR body, introductory notes and request. The lead verifies the assessment before handoff. Claude checks its heading and revision first, forms and records initial judgements before deliberately opening author scores, then challenges the assessment. Both parties disclose earlier exposure and preserve initial judgements. Never skip required history checks to claim independence. The author records a brief comparison and resulting actions separately, without editing evidence.

Each party posts one unedited assessment with its required receipt in the same comment. Use the [active publication procedure](automation/rolling-publication.md) for the exact review header, JSON, chronology and limits. Include the following once, using concrete passages and outputs.

- **Decision.** Exact commit, identity, provider, time, Ready/Revise/Block and judgement on the complete lesson. For every finding state severity, criterion, passage or claim, reason and required action. Include all findings regardless of the suggestion limit.
- **Interest and structure.** State the promise of title and cover, the opening tension, quick answer, core, payoff and optional reward. Identify where curiosity starts, understanding clicks, attention could drop and the reader could stop. Does the core stand alone? Does the ending deliver? For [new selections](#design-the-discovery), point to the first thing worth trying or noticing, the precise moment of surprise or satisfaction and the one sentence a reader might pass on. For the [impatient reader test](#read-like-someone-about-to-scroll-past), use that same sentence to say what, if anything, you would show a friend and why. Would you keep reading? Include your first action or observation and what changed. Flag an impressive effect that obscures its cause. If an activity is offered, compare the phone result with the experience of skipping it. Can a reader see what to touch, scroll past it, understand the result and get the same explanation without the control? State what you actually saw and label predictions as judgements. Use the existing cold read to test retelling and transfer. Check repetition across prose, recall and takeaway.
- **Understanding, memory and depth.** Explain the mechanism, any missing step, what might stick tomorrow and the extra insight. Give a passage-specific intermediate-English judgement, any clearer wording and the full cold-reader result.
- **Evidence.** Include catalogue comparison, claim and citation checks, uncertainty, render evidence, both visual decisions, activity and distractor reasoning, body count and revision evidence. Answer “What would I cut?” with the least useful element and proposed cut or merge, or explain why nothing should go.
- **Ratings.** Give separate whole numbers from 1 to 10 for topic appeal and actual lesson quality. Explain what limits each and what could raise it roughly two points or towards ten. Identify at most two worthwhile suggestions overall, distinguishing angle from execution and required fixes from optional polish. Justify meeting or falling short of 9. Use only agreed, versioned benchmarks. These are judgements, not measured reader outcomes.

Reassess quality on every changed head. Carry forward topic appeal only with a cited earlier assessment and unchanged question and angle. State which ratings were reassessed. Never invent a score or pass. Missing, stale or incomplete author evidence is a MINOR process finding in itself. Assess underlying defects separately. It still prevents completed handoff or publication until resolved under the applicable limits. Never edit a receipt or claim extra attempts. Lesson ratings do not apply to product PRs.

## Ranked candidate pipeline

For eligible future selections, use the same ordinary assessments for the [original comparison and field notebook trial](implementation/discovery-pilot.md). Each stops after its own three qualifying releases. The existing selection, review and publication rules govern every lesson.

Keep the [queue assessment](editorial-pipeline.md#reviewer-checklist-and-record) on the queue PR. The lesson PR implements that one reviewed selection and verifies its completion. It does not choose the next shortlist.
