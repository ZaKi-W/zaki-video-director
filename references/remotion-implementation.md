# Remotion implementation

## Architecture

Keep these layers separate:

1. project configuration: input mode, optional video path, dimensions, fps, SRT-derived duration, captions, colors;
2. scene data: time ranges, mode-appropriate stage states, labels, content;
3. persistent stage chrome: source video, full-editorial rail/scrim, and captions whose lifecycle spans multiple effect scenes;
4. reusable primitives: scene viewport, typography, panels, paths, counters;
5. scene renderers: approved shot-specific visuals that replace only the content layer.

Store time in seconds in scene data and convert it through the composition fps. Use one authoritative scene table for the active stage and graphics. In `subtitle-only`, keep the render silent and set composition duration to the final SRT cue plus one second.

## Stage geometry

Resolve every staged, non-full-screen scene through a fixed card-native grid. Store grid tracks, gaps, envelope bounds, and media/content cell assignments in scene or layout configuration. Do not place media windows or information regions with unconstrained free-form coordinates. In `talking-head`, use `full-editorial`, its internal `full-editorial-rest`, and `full-clean` as the only non-grid speaker states and use them at the confirmed frequency. Inside `full-editorial`, keep readable groups in normal-flow flex/grid slots inside one fixed content viewport; reserve absolute positioning for the rail, masks, and non-colliding decoration. Preserve the opposite material-reserve region plus declared speaker and caption protection regions. Default `editorialSide` to `left`; never calculate it from `sourceSpeakerPosition`. In `subtitle-only`, use `graphic-grid`, `graphic-focus`, `graphic-split`, and `graphic-sequence` inside the grid; allow `graphic-full` only for chapter openings or high-value emphasis.

## Template use

Run:

```bash
python3 scripts/init_project.py /path/to/target --mode talking-head --video /path/to/video.mp4 --srt /path/to/captions.srt
python3 scripts/init_project.py /path/to/target --mode subtitle-only --srt /path/to/captions.srt
```

In an empty target, the script copies the complete starter and selects the requested default props. In an existing Remotion project, it adds `src/direct-talking-head/` and supplied media only when destinations do not already exist. Follow the printed integration note and register the exported composition with the selected `inputMode`.

The talking-head starter defaults to the approved `full-editorial` presentation. In `src/direct-talking-head/FullEditorialStage.tsx`, `FullEditorialStage` owns the persistent full-height side scrim and information-region geometry, while `FullEditorialScene` owns the replaceable header and clipped content viewport. Mount the stage once outside shot sequences and mount scene content inside them. Replace `ExampleFullEditorial` with the approved scene table and do not repeat its exact title/chips/result composition. Use `fullScreenMode: 'clean'` only when the director's plan explicitly calls for removal of the editorial rail.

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

Keep the existing public component and composition names for compatibility. Model props as a discriminated union: `talking-head` requires `videoSrc` and `sourceSpeakerPosition`, permits `fullScreenMode: 'editorial' | 'clean'` and `editorialSide: 'left' | 'right'`, and defaults to editorial on the left; `subtitle-only` forbids all four talking-head-only props. Render `<Video>` only inside the talking-head branch. Load SRT in `calculateMetadata`, reject empty captions, and return `durationInFrames = ceil((lastEndMs + 1000) / 1000 * 30)` together with the orientation dimensions.

## Deterministic animation

- Drive animation with `useCurrentFrame`, `interpolate`, and explicit easing.
- Clamp interpolation unless an intentional overshoot is required.
- Use stable keys and deterministic values; never call unseeded randomness during render.
- Prefer transforms and opacity. Animate masks or SVG paths for reveals.
- Centralize orientation-aware geometry rather than scattering magic coordinates.
- Keep captions above graphics and define a caption safe area per orientation.
- For `full-editorial`, make the side scrim explicitly full height (`height: '100%'` or full inset), mount it outside shot sequences, and never animate its opacity at ordinary effect boundaries.
- Give every hero line an explicit width and wrapping policy. Use `whiteSpace: 'nowrap'` only after verifying the phrase fits; never hide unexpected wrapping with overflow clipping.
- Lay out major readable elements with flex/grid tracks and `gap`; do not stack them with independent `top` values. Put connectors in a dedicated bounded slot so they cannot pass through copy or cards.
- Make dense old/new content groups mutually exclusive. Do not crossfade two complete readable groups; exit the old group before entering the new group, or replace content within one shared slot.

## Speaker-stage video crop (`talking-head` only)

`@remotion/media`'s `<Video>` defaults to `objectFit="contain"`. When a speaker video must fill a side, corner, or full-frame stage, set the component prop explicitly; CSS `style.objectFit` alone is not sufficient because the component can overwrite it with its default.

```tsx
<div style={{overflow: 'hidden', borderRadius: 42, width: 665, height: 750}}>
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

Centralize this pattern in a single speaker-video component. Before handing off a preview, inspect representative side and corner stages: the actual video must fill the stage bounds exactly, and any excess source background must be cropped rather than leaving top/bottom or side padding.

In `subtitle-only`, never mount a `<Video>`, audio component, missing-media placeholder, or empty speaker frame. Use a full graphics canvas and preserve the caption safe area above all scene graphics.

## Existing projects

Inspect package versions and conventions before integration. Preserve user code and dependencies. Add only missing Remotion packages required by the approved implementation. Never replace the existing root, package manifest, configuration, or public assets without explicit authorization.

## Preview and revision loop

After implementing the approved director's plan, start or reuse the project's Remotion preview server and give the user the preview URL. Stop there and wait for the user's next instruction.

When the user asks for revisions:

1. apply clear requested changes;
2. run lightweight validation when the change affects code correctness;
3. keep the preview server running or restart it if needed;
4. give the updated preview URL again;
5. wait for the next instruction.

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
