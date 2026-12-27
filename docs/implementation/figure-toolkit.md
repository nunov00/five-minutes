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

Both options are optional schema-v2 data. The app renders every outcome in ordinary text first. The reader can skip the controls. Add one only if the comparison or the timing explains something the static version misses. Keep the caption and alt text true across states. Keep the essential explanation in the core.

**Adjustable comparison.** Add `explore` to proportional bars. The first items are fixed references. Only the last bar moves. The app sets the scale once from zero to the largest value across all items and choices. Here the route stays the same length.

```yaml
type: comparison-bars
alt: Journey times for the same sixty kilometres at different speeds.
caption: Compare each trip with an hour at 60 km/h.
data:
  style: proportional
  unit: Minutes
  items:
    - {label: At 60 km/h, value: 60, display: 60 min}
    - {label: Your time, value: 48, display: 48 min}
  explore:
    label: Choose a speed for the same 60 km
    choices:
      - {label: 75 km/h, value: 48, display: 48 min, note: You save twelve minutes.}
      - {label: 90 km/h, value: 40, display: 40 min, note: The next increase saves only eight more minutes.}
```

Give the control a label of up to 40 characters. Use 2–5 distinct choice labels (24 characters each), the same bounds as bar values and displays (16 characters per display), and short notes (120 characters). Match the initial choice to the last bar exactly. At least one choice must change the value. Each stop selects a supplied case. There is no interpolation or formula language.

**Reader-paced sequence.** Add `stepNotes` to the data of a `concept-flow` sequence. Write one short explanation per node in order, up to 120 characters each. All nodes stay visible. Previous, Next and Replay move the emphasis only when requested. Respect reduced motion.

```yaml
type: concept-flow
alt: A parcel arrives after the van has gone.
caption: Spare time cannot be set aside for later.
data:
  pattern: sequence
  nodes:
    - {label: The van waits, symbol: clock}
    - {label: The van leaves, symbol: output}
    - {label: A late parcel, symbol: object}
  stepNotes:
    - At 8.55 am the van is ready. Five minutes to spare.
    - At nine the driver leaves on time.
    - The parcel arrives a minute later. The spare minutes came too early.
```

Check every choice, number, label, note and step against the sources in the usual figure assessment. Verify touch, keyboard, replay, motion preferences and the complete no-script reading. Keep a fixed reference visible. Reject changes that hide the cause, require a second explanation to operate or imply unsupported precision. Authoring examples here are illustrative and confer no approval to publish.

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

When a useful diagram remains unavailable after assessing both structured and image options, record `VISUAL GAP` in the PR with the relationship to explain, a proposed diagram and the precise missing capability or evidence. The Reviewer searches for an existing matching follow-up and creates/updates one ordinary issue rather than generating duplicates. This is a record of missing capability, not authority to expand the renderer/schema/guard in the scheduled task. Normal technical review is still required for such changes.

Review every included figure at 320/393/1440 px in the active presentation: source support, meaningful symbols/relationships, readable text, no overlap/clipping/overflow, captions/alt/full-text equivalence and correct placement. Check light/dark and no-JavaScript behaviour. For a raster, verify successful decoding and exact natural dimensions. A confused, inaccurate or decorative diagram is an IMPORTANT finding, even when every geometry test passes. Apply EDITORIAL's **Explanatory figure rules** too: a figure brief naming the reader's takeaway, what should catch the eye, the visual treatment and specific finishing choices, recognisable objects rather than labelled boxes, about eight words of labels at most as guidance, and no legend needed to say what a drawing's parts are (a short key for chart series is fine). Judge each figure in its role at phone width in the article: clear focal point, immediate understanding, deliberate styling. A correct but unattractive or hard-to-read explanatory figure is `FIGURE: REWORK` and ARTWORK: REWORK. The existing `FIGURE: PASS/OMIT/REWORK` record remains required.

## Verification

Canonical validation and the trusted guard share toolkit-data and raster-container checks. Hostile tests cover unknown fields/styles/symbols, markup/layout instructions, invalid counts/numbers, missing or unreferenced assets, unrelated slugs, executable/symlink modes, disguised SVG, wrong dimensions/sizes and noncanonical/oversized base64. The adapter test exercises pinned binary reads without candidate execution.

`/figure-fixtures/toolkit` is emitted only in the existing browser-fixture build (`FIVE_MINUTES_TEST_LIBRARY_PAGE_SIZE` set), never the normal production build. It exercises every new treatment and a reviewed PNG through the actual reading component. Browser tests capture exact-head phone/wide light/dark screenshots and verify proportional lengths, accessibility, label geometry, no-script reading and WebKit rendering. Daily raster lessons are also discovered through the canonical loader and checked individually. Production build/static integrity still rejects unexpected outputs; the fixture is not added to discovery or any lesson catalogue.
