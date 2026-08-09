# Remotion implementation

## Architecture

Keep these layers separate:

1. project configuration: input mode, optional video path, dimensions, fps, SRT-derived duration, captions, colors, `cardSurfaceStyle`, applicable `liquidGlassBackground`, and `speakerVisibilityPreference` for talking-head work;
2. scene registry: immutable scene versions plus explicit `activeVersions` pointers for the main timeline;
3. scene data: time ranges, mode-appropriate stage states, semantic intent, labels, content, creative-direction IDs, talking-head speaker media size/bounds, and revision metadata;
4. persistent stage chrome: source video, full-editorial rail/scrim, and captions whose lifecycle spans multiple effect scenes;
5. reusable primitives: scene viewport, typography, panels, paths, counters, and one speaker-crop component;
6. scene renderers: recorded Gate 3 shot-specific visuals that replace only the content layer.

Store recorded plan time in seconds and convert it through the composition fps when creating the project-level scene table. Use one authoritative table containing every immutable version and an explicit active-version pointer for every `sceneId`; never select the newest version implicitly. Resolve only active versions onto the main timeline. Keep `sceneId`, `version`, `parentVersion`, `revisionType`, `revisionNote`, `compositionId`, and `outputPath` consistent with [scene-versioning.md](scene-versioning.md), and keep the semantic fields from [semantic-visual-direction.md](semantic-visual-direction.md) beside each version. In `subtitle-only`, keep the render silent and set composition duration to the final SRT cue plus one second.

## Stage geometry

Resolve every staged, non-full-screen scene through a fixed card-native grid. Store grid tracks, gaps, envelope bounds, media/content cell assignments, the responsibility of every rendered card, the final card-envelope bottom, and the pixel gap before the caption region in scene or layout configuration. Do not place media windows or information regions with unconstrained free-form coordinates. Render a support card only when its content justifies its area; merge, shrink, or omit a pane that would contain only one short label or metric. Keep the card envelope at least `max(28px, 2.5% of canvas height)` above the caption plate. In `talking-head`, carry the Gate 1 answer into `speakerVisibilityPreference`. Default each card scene to `speakerMediaSize: compact` when the preference is `shy`, and allow a per-scene `standard` override only with a non-empty `speakerSizeException`. Store or derive `speakerBoundsPct` and `speakerAreaPct` against the final canvas, not the local grid. Enforce the authoritative orientation-specific width, height, and area caps together; do not use CSS `scale()` inside a standard-size cell because it leaves the large grid footprint in place. Release the removed speaker columns and rows to semantic content, a compact evidence cell, or visible environment; never leave a dead speaker footprint.

Carry the Gate 1 surface answer into `cardSurfaceStyle`. Default it to `standard`. When it is `liquid-glass`, set `liquidGlassBackground` to `aurora-light`, `ice-light`, or `titanium-light`, default to `ice-light`, import `styles/liquid-glass.ts`, and apply the resolved light environment and surfaces only inside card-native stage renderers. Remove dark Liquid Glass from project types and defaults; use `standard` for dark directions. Do not rebuild the grid, blur the speaker video, or apply the card surface automatically to full-screen states. Follow [liquid-glass-style.md](liquid-glass-style.md).

Use `full-editorial`, its internal `full-editorial-rest`, and `full-clean` as the only non-grid speaker states and use them at the confirmed frequency. Inside `full-editorial`, keep readable groups in normal-flow flex/grid slots inside one fixed content viewport; reserve absolute positioning for the rail, masks, and non-colliding decoration. Preserve the opposite material-reserve region plus declared speaker and caption protection regions. Default `editorialSide` to `left`; never calculate it from `sourceSpeakerPosition`. In `subtitle-only`, use `graphic-grid`, `graphic-focus`, `graphic-split`, and `graphic-sequence` inside the grid; allow `graphic-full` only for chapter openings or high-value emphasis.

## Template use

Run:

```bash
python3 scripts/init_project.py /path/to/target --mode talking-head --video /path/to/video.mp4 --srt /path/to/captions.srt
python3 scripts/init_project.py /path/to/target --mode subtitle-only --srt /path/to/captions.srt
python3 scripts/init_project.py /path/to/existing-project --mode talking-head --video /path/to/video.mp4 --srt /path/to/captions.srt --dry-run
```

In an empty target, the script copies the complete starter and selects the requested default props. Before touching an existing Remotion project, run `--dry-run` and review the complete per-file manifest, dependency hints, and conflict report. A dry run must create nothing. A real integration adds `src/direct-talking-head/` and supplied media only when every planned destination is free; any conflict stops the operation before copying. Follow the printed integration note and register the exported composition with the selected `inputMode`. Never replace the existing root, package manifest, Remotion configuration, or public assets.

The reusable module is organized as follows:

- `core/scene-types.ts`: mode-specific stage vocabulary, required semantic intent, immutable revision metadata, and project scene-table types;
- `core/scene-registry.ts`: invariant checks and active-version resolution;
- `media/SpeakerCrop.tsx`: the only reusable speaker-video crop primitive;
- `stages/CardNativeStage.tsx`: fixed-grid talking-head card states;
- `stages/GraphicStage.tsx`: fixed-grid subtitle-only states plus the restricted `graphic-full` emphasis state;
- `styles/liquid-glass.ts`: three deterministic light Liquid Glass backgrounds and reusable light card-surface tokens;
- `scenes/SceneRenderer.tsx`: active-version timeline dispatch and persistent editorial-run grouping.

Treat the bundled generic scene content as a compatibility fallback, not a recorded shot formula. Replace or extend shot renderers from the Gate 3 semantic plan; do not repeat the starter's headline/items/metric structure across the film merely because it typechecks.

The talking-head starter defaults to the recorded `full-editorial` presentation. In `src/direct-talking-head/FullEditorialStage.tsx`, `FullEditorialStage` owns the persistent full-height side scrim and information-region geometry, while `FullEditorialScene` owns the replaceable header and clipped content viewport. Mount the stage once outside shot sequences and mount scene content inside them. Replace `ExampleFullEditorial` with the recorded Gate 3 scene table and do not repeat its exact title/chips/result composition. Use `fullScreenMode: 'clean'` only when the director's plan explicitly calls for removal of the editorial rail.

Use this sequencing shape for a continuous editorial chapter:

```tsx
<FullEditorialStage orientation={orientation} side={editorialSide}>
  <Sequence from={firstFrom} durationInFrames={firstDuration} premountFor={fps}>
    <FullEditorialScene {...firstSceneProps} />
  </Sequence>
  <Sequence from={secondFrom} durationInFrames={secondDuration} premountFor={fps}>
    <FullEditorialScene {...secondSceneProps} />
  </Sequence>
</FullEditorialStage>
```

Do not wrap each shot in its own `FullEditorialStage`. Keep adjacent effect intervals contiguous, preferably from one authoritative scene table or `<Series>`. When a planned internal breath is necessary, schedule a `full-editorial-rest` child that preserves the mounted stage instead of leaving a gap or switching to `full-clean`.

Keep the existing public component and composition names for compatibility. Both input modes accept `cardSurfaceStyle: 'standard' | 'liquid-glass'` and a bundled `liquidGlassBackground`; the starter defaults to `standard`. Model remaining props as a discriminated union: `talking-head` requires `videoSrc`, `sourceSpeakerPosition`, and `speakerVisibilityPreference: 'normal' | 'shy'`, permits `fullScreenMode: 'editorial' | 'clean'` and `editorialSide: 'left' | 'right'`, and uses normal visibility with editorial on the left in the bundled default props; `subtitle-only` forbids all five talking-head-only props. Render `<Video>` only inside the talking-head branch. Load SRT in `calculateMetadata`, reject empty captions, and return `durationInFrames = ceil((lastEndMs + 1000) / 1000 * 30)` together with the orientation dimensions.

## Deterministic animation

- Drive animation with `useCurrentFrame`, `interpolate`, and explicit easing.
- Clamp interpolation unless an intentional overshoot is required.
- Use stable keys and deterministic values; never call unseeded randomness during render.
- Prefer transforms and opacity. Animate masks or SVG paths for reveals.
- Centralize orientation-aware geometry rather than scattering magic coordinates.
- Keep captions above graphics, define a caption safe area per orientation, and reserve a visible gap of at least `max(28px, 2.5% of canvas height)` between the card envelope and caption plate.
- For `full-editorial`, make the side scrim explicitly full height (`height: '100%'` or full inset), mount it outside shot sequences, and never animate its opacity at ordinary effect boundaries.
- Give every hero line an explicit width and wrapping policy. Use `whiteSpace: 'nowrap'` only after verifying the phrase fits; never hide unexpected wrapping with overflow clipping.
- Lay out major readable elements with flex/grid tracks and `gap`; do not stack them with independent `top` values. Put connectors in a dedicated bounded slot so they cannot pass through copy or cards.
- Do not mount a generic support panel unconditionally. Render it only when it has a recorded semantic responsibility and enough content for its span; otherwise merge the content into the main pane or expose the environment.
- Drive per-card accent from the semantic focus or a recorded state, not from a hard-coded tile index.
- Make dense old/new content groups mutually exclusive. Do not crossfade two complete readable groups; exit the old group before entering the new group, or replace content within one shared slot.

## Speaker-stage video crop (`talking-head` only)

`@remotion/media`'s `<Video>` defaults to `objectFit="contain"`. When a speaker video must fill a side, corner, or full-frame stage, set the component prop explicitly; CSS `style.objectFit` alone is not sufficient because the component can overwrite it with its default.

```tsx
const compactSpeakerBounds =
  outputOrientation === 'horizontal'
    ? {width: Math.round(canvasWidth * 0.16), height: Math.round(canvasHeight * 0.46)}
    : {width: Math.round(canvasWidth * 0.28), height: Math.round(canvasHeight * 0.28)};

<div style={{overflow: 'hidden', borderRadius: 42, ...compactSpeakerBounds}}>
  <Video
    src={staticFile(videoSrc)}
    objectFit="cover"
    style={{
      display: 'block',
      width: '100%',
      height: '100%',
      objectPosition: '50% 50%',
    }}
  />
</div>
```

Centralize this pattern in a single speaker-video component. `SpeakerCrop` should fill the bounds supplied by `CardNativeStage`; it must not decide whether the speaker is shy or shrink itself with a transform. Before handing off a preview, inspect representative side and corner stages: the actual video must fill the stage bounds exactly, any excess source background must be cropped rather than leaving top/bottom or side padding, and a shy card must match the recorded final-canvas-relative bounds. A development-time standard-size override in shy mode must throw unless its scene provides `speakerSizeException`.

In `subtitle-only`, never mount a `<Video>`, audio component, missing-media placeholder, or empty speaker frame. Use a full graphics canvas and preserve the caption safe area above all scene graphics.

## Existing projects

Inspect package versions and conventions before integration. Preserve user code and dependencies. Add only missing Remotion packages required by the recorded Gate 3 implementation. Never replace the existing root, package manifest, configuration, or public assets without explicit authorization.

## Preview and revision loop

After implementing the Gate 3 director's plan, start or reuse the project's Remotion preview server and give the user the preview URL. Stop there and wait for the user's next instruction.

When the user asks for revisions:

1. resolve the scene's current active version and preserve it unchanged;
2. create the next immutable version with a valid parent, unique composition ID, version-specific output path, classified revision type, and concise revision note;
3. revise the affected semantic fields and novelty ledger when meaning, metaphor, motion intent, or nearby-shot variety changes;
4. follow the saved `planReviewMode`: wait for explicit plan approval before implementation in `confirm-before-implementation`, or proceed after saving the revised plan in `auto-continue`;
5. implement the new version and run lightweight validation when the change affects code correctness;
6. update the active-version pointer only after the new implementation is ready;
7. keep the preview server running or restart it if needed;
8. give the updated active-version preview URL again and wait for the next instruction.

Do not mount inactive versions on the main timeline or generate a visual comparison by default. Create a comparison only when the user explicitly requests it.

If the revision request is unclear, do not guess silently. Propose a concrete implementation plan, such as timing, layout, animation, copy, or color changes, and ask whether that plan is acceptable before editing.

Do not treat preview approval, silence, or general praise as permission to render the final film. Rendering requires an explicit user instruction such as "渲染成片", "export", or "render final".

## Final render

Use Remotion's own command-line render flow for final output, for example the project's `npm` script that calls Remotion or `npx remotion render`.

Before rendering:

- If the user specified a resolution, render directly at that resolution.
- If the user did not specify a resolution, default to 2K and ask whether 2K is acceptable before rendering.
- Use the composition and output path that match the implemented project. Do not invent a separate export pipeline.
- Do not render the full film as validation or preview.

## Lightweight validation

Run only:

1. Skill `quick_validate.py`;
2. `npm install` only when dependencies are absent and installation is authorized by the task;
3. the project's TypeScript typecheck;
4. for `talking-head`, a representative full-frame still only when needed to confirm contrast on a light or mixed source;
5. a short additional representative-frame render only to investigate a concrete rendering issue.

Do not render the full video, run deep tests, or create before/after visual comparisons by default.
