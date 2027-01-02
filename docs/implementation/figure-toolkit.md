# Reusable explanatory figures

Owner approved the direction on 17 October 2026; implementation/review evidence is tracked in #149. This adds optional schema-v2 figure variants without migrating existing content, adding dependencies/services or changing the two publication schedules.

## Choose the representation

Start with the explanatory relationship, not a decorative picture. Existing seasons, filter/reclaim, feedback/heat-transfer cycles and doubling-growth styles remain compatible. New reusable choices are:

| Type/style | Relationship and bounds |
| --- | --- |
| `concept-flow`, `pattern: sequence` | An ordered path of 2–4 illustrated stages. |
| `concept-flow`, `pattern: cycle` | 3–4 illustrated stages connected in a loop; the final stage returns to the first. |
| `concept-flow`, `pattern: branch` | Exactly one source and two outcomes; not a causal chain between outcomes. |
| `comparison-bars`, `style: proportional` | 2–6 non-negative values, at least one positive, all measured from zero on the same scale. Values up to 1 billion; no artificial minimum length. |
| `limit-chain`, `style: lowest-wins` | 2–4 limits in a chain (for example charger, cable, device) and the result they allow. Each link has a label, an approved symbol, a positive value and a display value on one shared scale from zero. The application finds the lowest link, highlights it and draws the result from it, so the lesson cannot supply a result that contradicts its own links. Use it when the point is "the smallest limit decides". |
| `orbital-motion`, `style: shared-free-fall` | A specific station/astronaut/pencil scene for orbital free fall, with tangent motion and inward gravity. Its fixed artwork and wording are unsuitable for other mechanisms or cabin examples; use another toolkit type or the raster fallback. Not a general orbit simulator. |
| `image` | A local, reviewed, non-animated PNG/WebP when the structured toolkit is insufficient. |

Concept nodes contain only `{label, symbol}`. Labels are unique, bounded plain text (28 characters). The application owns all geometry and a closed symbol set: `source`, `filter`, `container`, `output`, `energy`, `clock`, `sensor`, `adjustment`, `person`, `object`, `document`, `decision`, `cable`, `device`. Choose symbols that convey the mechanism; a chain of arbitrary icons or generic text labels is not an adequate diagram. Layout coordinates, CSS, SVG paths, arbitrary icons, links and executable drawing instructions are rejected. The visible legend is part of the figure, not its collapsed full description.

```yaml
figure:
  type: concept-flow
  data:
    pattern: cycle
    nodes:
      - {label: Sense the result, symbol: sensor}
      - {label: Compare with the goal, symbol: decision}
      - {label: Adjust the system, symbol: adjustment}
  alt: A sensor measures the result, a decision compares it with the goal, and an adjustment feeds into the next measurement.
  caption: Feedback closes the loop between action and its measured result.
  description: The sensor measures the result. Comparison identifies a difference from the goal. Adjustment changes the system, and the sensor measures the new result.
```

```yaml
figure:
  type: limit-chain
  data:
    style: lowest-wins
    unit: Power at 20 volts
    links:
      - {label: Charger offers, symbol: energy, value: 100, display: 100 W}
      - {label: Cable carries, symbol: cable, value: 60, display: 60 W}
      - {label: Laptop accepts, symbol: device, value: 100, display: 100 W}
    result: {label: Laptop gets}
  alt: The charger offers 100 watts and the laptop accepts 100, but the cable carries only 60, so the laptop gets 60 watts.
  caption: The lowest limit in the chain sets the power.
```

Limit-chain labels (links and result together) are unique, up to 24 characters; display text up to 16; the optional unit up to 40. The result has only a label: its value is computed. Editorial review checks that the displayed values and units agree with the numbers and the sources, and that the chain is a real chain of limits rather than unrelated quantities.

Proportional items retain the existing `{label, value, display}` fields, with labels up to 24, display text up to 16 and an optional unit up to 40 characters. Editorial review must verify that displayed values and units agree with the numeric values; schema checks cannot establish factual accuracy. All types retain required alt text and captions, optional descriptions and validated paragraph placement.

## Let the reader try one change

Use these optional schema-v2 fields only when changing one input or pausing between steps helps explain the mechanism. Keep the essential explanation in the core. Readers can skip the controls. Without JavaScript, the app shows every outcome in order as ordinary text. Keep the caption and alt text accurate in every state.

**Adjustable comparison.** Add `explore` to proportional bars. Name the reference and result bars in the alt text or caption. Only the last bar changes. The scale stays fixed from zero to the largest value across all items and choices. In this example a train covers 60 km each way. Changing its return speed shows why it can never average 60 km/h once the outward trip has taken two hours.

```yaml
type: comparison-bars
alt: Target time for a 60 km/h average is 120 minutes. Round trip time always exceeds it because the first 60 km at 30 km/h take all 120 minutes.
caption: A train travels 60 km at 30 km/h, then returns along the same route. Can it cover all 120 km in 120 minutes to average 60 km/h?
data:
  style: proportional
  unit: 60 km out at 30 km/h, then 60 km back
  items:
    - {label: Target time, value: 120, display: 120 min}
    - {label: Round trip time, value: 180, display: 180 min}
  explore:
    label: Choose a return speed
    choices:
      - label: 60 km/h
        value: 180
        display: 180 min
        note: At 30 km/h the first 60 km take all 120 minutes. The return trip adds another 60 minutes.
      - label: 120 km/h
        value: 150
        display: 150 min
        note: At twice the target speed, the train gets home in 30 minutes. The outward trip still takes 120 minutes.
      - label: 240 km/h
        value: 135
        display: 135 min
        note: Even at 240 km/h the train needs 15 minutes to get back. Any return trip pushes the total past 120 minutes.
```

Give the control a label of up to 40 characters. Supply 2–5 distinct choices with labels up to 24 characters, notes up to 120 characters and the usual bar value and display limits. The first choice must match the last bar's value and display exactly. At least one choice must change the value. Each radio button selects one supplied case. Button spacing carries no information about the distance between values. The app never interpolates between them.

**Reader-paced sequence.** Add `stepNotes` to a `concept-flow` sequence only when pausing at each step helps the reader see why the next step can happen. Write one note per node in order, up to 120 characters each. In a canal lock the lower gate holds the water in, so the boat can rise until the pressure across the upper gate balances. All nodes stay visible as the reader moves between steps with Previous, Next and Replay.

```yaml
type: concept-flow
alt: The lower gate closes behind the boat. Water fills the lock and lifts the boat until the levels match across the upper gate. The gate then opens.
caption: How does a canal lock lift a boat from the lower canal to the upper canal?
data:
  pattern: sequence
  nodes:
    - {label: Close the lower gate, symbol: source}
    - {label: Raise the boat, symbol: container}
    - {label: Open the upper gate, symbol: output}
  stepNotes:
    - The boat enters from the lower canal. Closing the gate behind it keeps water from draining out as the lock fills.
    - With both gates shut, water flows in through valves from the upper canal. The boat floats up with the water.
    - Once the water levels match, pressure balances on both sides of the upper gate. The gate opens and the boat leaves.
```

Check every choice, number, label, note and step against the sources in the usual figure assessment. Verify touch, keyboard, replay, motion preferences and the complete no-script reading. Keep a fixed reference visible. Reject changes that hide the cause, require a second explanation to operate or imply unsupported precision. Authoring examples here are illustrative and confer no approval to publish.

## Five ways to test an idea

The four figures below fit the existing explanation or evidence positions. Give them the usual caption, alt text and paragraph position. Use the regular activity slot for a prediction. These examples are alternatives. Keep every claim and the reason for it understandable if the reader skips the interaction.

**Slide two shapes together.** Measure diameters of discs or sides of squares in one unit. The striped shape moves horizontally without changing size. Try the arrow keys, Home and End or the Overlap and Reset buttons. With scripts off the labelled comparison stays side by side. Check lengths against the source. Comparing areas requires a separate calculation.

```yaml
type: scale-compare
alt: Two round pizzas with diameters of 30 and 20 centimetres at the same scale.
caption: The diameter grows by a factor of 1.5. The area grows by 1.5 × 1.5, or 2.25.
afterParagraph: 1
data:
  shape: disc
  unit: cm
  fixed: {label: Large pizza, value: 30}
  moving: {label: Small pizza, value: 20}
```

Use `disc` or `square`, distinct labels up to 26 characters, a unit up to 12 and lengths from 0.001 to 1,000,000 with a ratio no greater than four.

**Change one number.** The app calculates each count and draws one cell per unit at a fixed scale. State assumptions, verify the endpoints by hand and try reversing the change. Without scripts the first grid and all results remain available.

```yaml
type: number-model
alt: Each square represents one layer of folded paper.
caption: Imagine the paper can keep folding whatever its thickness.
afterParagraph: 1
data:
  rule: doubling
  input: Folds
  output: Layers
  stops:
    - {value: 3, note: Eight layers. How many after three more folds?}
    - {value: 6, note: Three more folds multiplied the stack by eight.}
```

Use `doubling` for two raised to a power from 0 to 10 or `square` for a side length from 1 to 32 multiplied by itself. Supply two distinct labels up to 30 characters each and 2–6 increasing integer inputs with notes up to 160. There is no formula field.

**Reply to a guess.** Add one distinct plain-text response per option in the same order, up to 180 characters each. Address the intuition behind each guess. Describe the idea without assuming the reader chose it. Keep the shared explanation complete. The answer index starts at zero. Opening the explanation before choosing or without scripts shows every reply. Choices are temporary.

```yaml
activity:
  prompt: A fair coin landed heads five times. What is most likely on the next independent toss?
  options: [Tails, Heads, Both are equally likely]
  answer: 2
  responses:
    - A streak can be unusual without making tails due.
    - The coin has no memory to help the streak continue.
    - Treating this toss as a fresh start is what independence means.
  explanation: Each side still has a one in two chance. The earlier tosses cannot change the sixth.
```

**Try an observation.** Choose a safe, optional action with everyday objects. Avoid hazards, personal information, sensors and device permissions. State what someone might notice and why, even if the effect is hard to see. The result opens with or without scripts.

```yaml
type: observation
alt: Look at the same object from two viewpoints.
caption: Two views give a clue to distance.
afterParagraph: 1
data:
  prompt: Can your thumb jump without moving?
  steps:
    - While seated, hold your thumb out in front of a distant object.
    - Keep it still. Close one eye, then switch eyes. Watch the thumb against the background.
    - Try again with your thumb a little nearer.
  result: Your thumb may seem to shift against the background. The nearer it is, the bigger the jump.
  why: Your eyes see the thumb from different places. The closer the thumb is, the more the viewing angle changes.
```

Use a prompt up to 120 characters, 1–4 distinct steps of up to 140 each, a result up to 180 and a reason up to 240. The browser examples at `/figure-fixtures/discover/phone` exist only in the test build.

**Trace a path.** Let readers try a route before explaining what makes it possible. The [house puzzle](../../src/components/field/HouseTrace.astro) adds a roof to the crossed square. Future lessons can use the same control directly in a structured figure.

```yaml
type: path-tracing
alt: A triangle with a dot at each corner.
caption: Can you finish where you started?
afterParagraph: 1
data:
  drawings:
    - label: Triangle
      dots:
        - {id: A, x: 54, y: 246}
        - {id: B, x: 246, y: 246}
        - {id: C, x: 150, y: 54}
      lines: [[A, B], [B, C], [C, A]]
```

Use 1–4 distinct drawing names (up to 40 characters each), 2–12 connected dots per drawing and 1–30 unique undirected lines. Dot IDs are 1–3 letters or digits (ASCII). Use whole numbers from 30 to 270 on a 300-unit square. Separate dots by at least 60 units and keep each line at least 35 units from unrelated dots. Only dots are junctions. Split a line at every intended junction. Under `data`, set `degreeHint: true` to offer line counts or `allowRepeat: true` to permit retracing. Both default to false.

The built-in puzzle uses the Notebook theme. Only House offers **Show me**, following the published eight moves. The crossed square has no one-stroke solution. Keep routes and theme settings in application code, outside lesson data. Check Pause, Resume, Replay, reduced motion and the return to an unfinished path. A demonstration never earns a personal completion.

Try dragging from a dot, tapping in order, Tab with Enter or Space, Undo, Reset and any drawing switch. Switching clears the stroke. Compare the connection lists and paper version without scripts. Check the reasoning and the route independently. One failed attempt cannot establish impossibility.

## Multiple positioned visuals (ADR-0014)

Keep the singular `figure` for unchanged lessons. A presentation may instead supply `figures`, one to five `{id, role, figure}` records; never both fields. IDs are unique, at most 20 characters. Roles are `lead`, `explanation` or `evidence`; a single optional lead must be a raster. Each inner figure uses the same closed representation and requires `afterParagraph`. Lead artwork displays its caption and alt text. A supplied description appears as a disclosure for explanation and evidence roles and for legacy singular figures. Placement follows actual top-level prose paragraphs; ties retain array order. Raster originals can hold purpose-drawn diagrams when app-owned types are unsuitable. Do not force the topic into generic icons.

New sources may also use `<slug>[-rYYYYMMDD]-v<token>.png|webp` with a bounded token. Preserve existing bytes and use a fresh revision-safe name for a replacement. The five-source ceiling and aggregate count include retained sources. Rights records cover distinct sources exactly. Lead thumbnails and share images are created by the trusted build; see ADR-0014 for their separate output bounds.

## Static fallback and trust boundary

The Writer may add at most five images to an automated lesson PR, for the single active lesson. Backward-compatible paths are `public/lesson-media/<slug>.png|webp`, `<slug>-adult.png|webp` and `<slug>-teen.png|webp`. Each new asset must be referenced by the active presentation. For a new lesson every source must be newly added; a revision may also retain sources already referenced by that same lesson. Existing assets cannot be overwritten, extra non-image files cannot be added, and unrelated filenames are rejected. Check existing filenames before authoring: a slug ending in `-adult` or `-teen` may collide with another lesson's edition asset. Such a collision fails closed; choose another permitted unused filename for this slug or use the structured toolkit. The daily slot and immutable identity checks still apply.

Limits remain 500 KiB per asset, 2400 pixels per dimension and 4 million pixels; a candidate has a separate aggregate 1500 KiB image budget. The two lesson files and applicable registry/backlog delta retain their existing text and preservation bounds. Derivatives are trusted-build outputs, not extra candidate files. See ADR-0014 for collection ordering and source naming.

The guard runs trusted current-main code only. It reads pinned GitHub content responses as strict bounded base64, checks regular-file mode/type, signatures/containers, non-animation and intrinsic versus declared dimensions using the same parser as the normal loader. PNG permits only IHDR, PLTE, IDAT, IEND, tRNS and bounded rendering parameters gAMA, cHRM, sRGB, pHYs, sBIT. WebP permits only VP8, VP8L, VP8X and ALPH; VP8X permits only the alpha flag. Text/EXIF/XMP, unknown/private chunks, animation and opaque ICC profiles are rejected. Convert artwork to sRGB and strip metadata before submitting it. Existing archive PNGs have had their text chunks removed without changing decoded pixels. Repeated rendering chunks (except PNG IDAT) are rejected. These checks restrict container metadata; they cannot detect information encoded in the pixels or codec stream.

The guard never runs a candidate script, follows a remote image URL or checks out the candidate. Parsing does not verify PNG CRCs or decode pixels; exact-head browser decoding plus human/AI rendered editorial inspection are required, including actual load success and natural dimensions. Those are complementary checks, not replaced by the container parser.

Every automated and non-archive raster requires a persistent `imageRights` record in `lesson.yaml`, exactly one per distinct referenced asset, shared when several slots reuse one image. The canonical loader and guard share validation: 1–5 records; no duplicates, unused records or unknown keys; local `src`; `origin` from `original-code`, `generated`, `licensed`; plain `creator` (120 characters), `licence` or reuse basis (160), `evidence` (600); and an absolute HTTPS `sourceUrl` without credentials (512) required for licensed artwork, optional otherwise. These strings record reviewable evidence, not machine proof of ownership: the Reviewer must verify the actual origin and rights, and reject unverifiable claims. Factual support still belongs in the lesson's sources. Legacy archive lessons retain their existing reviewed provenance without a metadata migration; any provided rights records must match their assets too.

```yaml
imageRights:
  - src: /lesson-media/example-slug.png
    origin: original-code
    creator: Publication illustrator
    licence: Original artwork owned by the publication
    evidence: Drawn from the lesson sources without third-party artwork; creation method and ownership verified by the Reviewer.
```

Also state in the PR why a toolkit figure was unsuitable. Prefer original code-drawn scientific artwork when appropriate. No paid image API or new subscription is introduced. If generation, rights verification or exact-head rendered inspection cannot be completed, no unsupported image is published.

## Visual gaps and review

Record a useful missing diagram, interaction or piece of evidence as a `VISUAL GAP` on the lesson PR. The reviewer checks for an existing follow-up and links or updates it, opening one ordinary issue only if needed. Include the proposed reader action, expected insight and precise limitation. Keep teaching with supported tools.

At the next authorised product backlog update, the lead checks new gaps against the shared tools and existing work after reconciling owner decisions. For a genuinely reusable missing capability, add one public-safe line under **Proposed** in [BACKLOG.md](../../BACKLOG.md) with the teaching need, likely reuse and a simple way to test it. Link related examples to the existing follow-up. Keep one-off evidence problems with the lesson. Respect rejected and completed decisions. Only the owner can approve, prioritise or reopen work. This changes neither lesson ranking nor publication. Editorial workers never edit the product backlog or implement new controls.

Review every included figure at 320/393/1440 px in the active presentation: source support, meaningful symbols/relationships, readable text, no overlap/clipping/overflow, captions/alt/full-text equivalence and correct placement. Check light/dark and no-JavaScript behaviour. For a raster, verify successful decoding and exact natural dimensions. A confused, inaccurate or decorative diagram is an IMPORTANT finding, even when every geometry test passes. Apply EDITORIAL's **Explanatory figure rules** too: a figure brief naming the reader's takeaway, what should catch the eye, the visual treatment and specific finishing choices, recognisable objects rather than labelled boxes, about eight words of labels at most as guidance, and no legend needed to say what a drawing's parts are (a short key for chart series is fine). Judge each figure in its role at phone width in the article: clear focal point, immediate understanding, deliberate styling. A correct but unattractive or hard-to-read explanatory figure is `FIGURE: REWORK` and ARTWORK: REWORK. The existing `FIGURE: PASS/OMIT/REWORK` record remains required.

## Verification

Canonical validation and the trusted guard share toolkit-data and raster-container checks. Hostile tests cover unknown fields/styles/symbols, markup/layout instructions, invalid counts/numbers, missing or unreferenced assets, unrelated slugs, executable/symlink modes, disguised SVG, wrong dimensions/sizes and noncanonical/oversized base64. The adapter test exercises pinned binary reads without candidate execution.

`/figure-fixtures/toolkit` is emitted only in the existing browser-fixture build (`FIVE_MINUTES_TEST_LIBRARY_PAGE_SIZE` set), never the normal production build. It exercises every new treatment and a reviewed PNG through the actual reading component. Browser tests capture exact-head phone/wide light/dark screenshots and verify proportional lengths, accessibility, label geometry, no-script reading and WebKit rendering. Daily raster lessons are also discovered through the canonical loader and checked individually. Production build/static integrity still rejects unexpected outputs; the fixture is not added to discovery or any lesson catalogue.

## First-screen experiments

The [activity component](../../src/components/field/FieldDemo.astro) accompanies two published explanations. A tap on the towel brings the question into view. Only a prediction or an explicit skip releases the drop. Readers can then draw wet patches and compare two possible light paths. The map accepts a drag, a prediction or a named move button. Count the outlines on equal-area projections with a common scale. The fourteen islands illustrate a rounded ratio, not a packing claim. The drawings are illustrative, not measurements of brightness or area.

The shared controls bind predictions to responses and switch between the question, observation and explanation. Use buttons for every essential operation. Provide reset, reduced motion, visible focus and complete reading without JavaScript. Read the published lesson and its sources for the physical and geographical claims. The artwork and model are local. No interaction is recorded.

- The dry cotton illustration is an OpenAI-generated original for this design, without people or third-party marks. The app uses the approved WebP unchanged (SHA-256 `7cb129b31a3efea8cb39814799559d9b943446bc2754f7316a808f8f4290c478`). The wet patch is drawn locally.
- The coastline outlines derive from [Natural Earth 1:110m](https://github.com/nvkelso/natural-earth-vector/tree/1e6ab74c7042f97013be69ceec798be8e1aff27d/110m_cultural), public domain. The bundled coordinates support rotation on a sphere and a Mercator redraw. The centres have travel limits so they stay usable near the edges.

When editing either explanation, check the predictions, wording, geometry and answer together against the sources. Any change to an app-owned activity goes through a separate product review. A lesson cannot supply scripts, custom markup, asset URLs or projection data to this component. Use existing structured figures for new lessons. If a new interaction would genuinely improve understanding, describe it separately and teach the idea fully with supported tools meanwhile.

## Updating the static activities

[Activity.astro](../../src/components/reading/Activity.astro) supplies checked data and a unique page ID to the [pinned modules](../../src/lib/activities/release.json). These produce escaped HTML during the static build. Loaders and the trusted lesson guard share the same figure and reply checks. The surrounding lesson rules, editorial checks, captions, placement and theme belong here. Lesson files cannot supply HTML, scripts, formulas or style settings.

Test reusable controls, data rules and calculations in the shared distribution. Here, check the five activities in the lesson layout, including the theme, keyboard and touch access, no-script reading, answer reset and the trusted content boundary. Keep the towel and map journeys here because they use app-specific code.

Update all four files and the release manifest together from a reviewed distribution in a product PR. Verify the version and hashes against the source before copying. The local test detects drift. Keep customisations in the host. Run the normal guard, clean builds and browser checks, including the older prediction format and the phone examples with scripts disabled. Compare the old and new renders before release. Restore the last reviewed set as a unit if necessary. No remote package, credentials or runtime fetch are involved.
