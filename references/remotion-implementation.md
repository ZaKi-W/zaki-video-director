# Remotion implementation

## Architecture

Keep these layers separate:

1. project configuration: media paths, dimensions, fps, duration, captions, colors;
2. scene data: time ranges, speaker layouts, labels, content;
3. reusable primitives: stage, typography, panels, paths, counters, captions;
4. scene renderers: approved shot-specific visuals.

Store time in seconds in scene data and convert it through the composition fps. Use one authoritative scene table for both the speaker stage and graphics.

## Template use

Run:

```bash
python3 scripts/init_project.py /path/to/target --video /path/to/video.mp4 --srt /path/to/captions.srt
```

In an empty target, the script copies the complete starter. In an existing Remotion project, it adds `src/direct-talking-head/` and optional media only when destinations do not already exist. Follow the printed integration note and register the exported composition in the existing root.

The starter is intentionally neutral. Replace example scenes with the approved plan; do not turn the example title and counter into a repeated visual formula.

## Deterministic animation

- Drive animation with `useCurrentFrame`, `interpolate`, and explicit easing.
- Clamp interpolation unless an intentional overshoot is required.
- Use stable keys and deterministic values; never call unseeded randomness during render.
- Prefer transforms and opacity. Animate masks or SVG paths for reveals.
- Centralize orientation-aware geometry rather than scattering magic coordinates.
- Keep captions above graphics and define a caption safe area per orientation.

## Speaker-stage video crop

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
4. a short representative-frame render only to investigate a concrete rendering issue.

Do not render the full video, run deep tests, or create before/after visual comparisons by default.
