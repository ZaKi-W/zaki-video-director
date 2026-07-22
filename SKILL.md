---
name: zaki-video-director
description: Zaki's video director Skill for planning, implementing, previewing, revising, and rendering high-density videos from SRT subtitles, with either a talking-head source video or a silent subtitle-only graphics mode. Use when Codex needs to discover unspecified inputs, create or revise a timestamped director's plan, determine output composition, create full-frame editorial overlays, stage a speaker and graphics in a card-native layout, create a graphics-only stage, build the approved plan in Remotion, provide a preview URL, iterate from feedback, or render the final film. Require SRT, resolve the input mode, and ask only the intake questions that apply to that mode.
---

# Zaki Video Director

Turn SRT subtitles, with or without a talking-head recording, into an approved director's plan and deterministic Remotion implementation. Keep creative direction separate from implementation so either layer can be iterated safely.

## Authoritative creative requirements

Before creating or revising any director's plan, read the full source document at [references/Remotion口播视频特效编排需求.md](references/Remotion口播视频特效编排需求.md). Treat it as the authoritative creative, staging, rhythm, typography, HUD, Remotion-feasibility, failure-mode, output, acceptance, and self-check specification.

If that document conflicts with summarized guidance in this Skill or its other references, follow the source document, except that Gate 1 mandatory intake remains required every time unless the user has already answered those questions in the current conversation.

## Enforce the gates

Do not generate a director's plan or edit implementation code until Gate 1 is complete. Do not implement before Gate 3 is complete. Do not render the final film until Gate 4 is complete.

### Gate 1 — Mandatory intake

Resolve the required SRT and choose one input mode before asking creative questions:

1. Use any paths and mode already supplied by the user in the current conversation. Resolve relative paths from the current workspace and validate them. When the user explicitly requests subtitle-only, no-speaker, or no-video output, select `subtitle-only`, ignore video candidates, and do not ask for confirmation again.
2. For unspecified inputs, run `scripts/discover_inputs.py` from the current workspace root. Do not search parent directories or locations outside the workspace.
3. Always require exactly one SRT. If none exists, ask for one. If multiple SRT files exist, list their workspace-relative paths and ask the user to choose before resolving the mode.
4. Select `talking-head` when the user supplies a video, when one video remains, or when multiple video candidates contain one unambiguous same-stem match for the selected SRT.
5. When no video exists and the user did not explicitly request subtitle-only output, ask once whether to continue in silent subtitle-only mode. When video candidates remain ambiguous, list them and ask the user to choose a video or choose subtitle-only mode. Never guess.
6. Run `scripts/probe_media.py VIDEO --srt FILE` for `talking-head`, or `scripts/probe_media.py --srt FILE` for `subtitle-only`. Stop and ask for a replacement when the SRT has no valid cues or timestamps.

For `talking-head`, complete this intake in order:

1. Record the probed source orientation, dimensions, and rotation metadata. Ask only if the probe cannot determine a valid horizontal, vertical, or square orientation.
2. Ask whether the final video should be horizontal or vertical.
3. Ask whether the speaker is positioned on the left, right, or center in the source.
4. Ask whether the speaker is shy or prefers to appear less prominently before presenting the staging preference. Treat this as guidance for the staged speaker-cell size, not as a ban on full-screen shots.
5. Ask which speaker staging preference should guide the edit. Every staged, non-full-screen shot must use the mandatory card-native grid; this controls only the balance between full-screen and card-native staged shots. Full-screen information shots use the side-safe `full-editorial` presentation rather than bare source video; internal breaths use `full-editorial-rest`, while `full-clean` requires an explicit whole-rail removal:
   - 1: keep the speaker full-screen throughout; use one persistent `full-editorial` rail for ordinary information, `full-editorial-rest` for internal breathing beats, and `full-clean` only when the whole rail must intentionally disappear, with no card-native speaker stages;
   - 2: use `full-editorial` most of the time; use card-native staged shots only occasionally;
   - 3: balance `full-editorial` and card-native staged shots evenly;
   - 4: use card-native staged shots most of the time; use `full-editorial` only occasionally;
   - 5: always use card-native staged shots; never show the speaker full-screen;
   - 6: AI chooses the balance from the content while keeping every staged shot inside the card-native grid.
   If the speaker is shy, add a clear note beside every option that includes full-screen shots—especially option 1 and option 2—that it will show the speaker full-screen at the stated frequency. For option 1, explicitly state that the speaker remains full-screen for the entire film. Keep all options available and accept the user's choice without overriding it. For staged shots, use a smaller speaker media cell where the chosen preference allows.
6. If the selected staging preference includes full-screen shots, ask whether the `full-editorial` effects should occupy the left or right side. Recommend left because it leaves the right side available for future supplied material. If the user skips or gives no preference, select left. Never infer or change the side from source negative space, speaker position, or AI color direction. Record the opposite side as the material-reserve region and do not place ordinary editorial copy there. For option 5, record both fields as not applicable and do not ask.
7. Ask in the user's language: “整体色系希望是浅色、暗色、你自己的想法，还是由 AI 自主决定？”
8. End with: “还有其他需要补充的信息吗？也可以选择不回答或跳过。”

For `subtitle-only`, record that source orientation, speaker position, speaker visibility, speaker staging preference, source audio, and cross-orientation composition are not applicable. Ask only:

1. Should the final video be horizontal or vertical?
2. “整体色系希望是浅色、暗色、你自己的想法，还是由 AI 自主决定？”
3. “还有其他需要补充的信息吗？也可以选择不回答或跳过。”

Record all applicable probe facts and intake answers in the director's plan. In `talking-head`, preserve the selected full-screen/card-stage balance and confirmed editorial side, record the opposite material-reserve side, and use a smaller speaker media cell when the visibility preference allows. In `subtitle-only`, record that the film is silent, use the SRT timeline through its last cue plus a one-second ending pad, and do not generate or search for TTS, music, sound effects, or extra imagery unless the user supplies them.

Follow [卡片原生舞台编排](references/Remotion口播视频特效编排需求.md#卡片原生舞台编排mandatory-card-native-stage-layout). In `talking-head`, use it for every staged, non-full-screen shot. For every planned full-screen shot, read [references/full-editorial-overlay.md](references/full-editorial-overlay.md) and choose `full-editorial`, its internal rail-preserving `full-editorial-rest`, or an explicitly justified `full-clean`; do not use an undefined generic `full` state. In `subtitle-only`, use `graphic-grid`, `graphic-focus`, `graphic-split`, and `graphic-sequence` as card-native states; allow `graphic-full` only for chapter openings or high-value emphasis. Never create a free-form staged-layout branch. Permit AI-selected colors only after explicit user authorization and record the final palette before implementation.

Do not ask for the intended publishing platform. Use platform information only when the user volunteers it in the optional supplemental answer. Do not repeat questions already answered in the current conversation.

### Gate 2 — Cross-orientation composition (`talking-head` only)

Skip Gate 2 entirely for `subtitle-only`. When a talking-head source and output orientation differ, inspect the material and propose a concrete composition before writing the full plan. Include:

- crop and retained speaker area;
- information safe area;
- recommended strategy: crop-to-fill, extended background, split layout, or picture-in-picture;
- the visible tradeoff of that strategy.

Wait for explicit approval. Never silently crop to fill.

### Gate 3 — Director's plan approval

Write the plan to a Markdown file in the target project. Always include input mode, SRT facts, applicable intake answers, color direction/palette, supplemental information, composition policy, stage states, chapters, timestamped shots, transitions, and implementation constraints. For `talking-head`, also include video facts and speaker constraints. For `subtitle-only`, include the silent-audio policy, SRT-based duration, graphics-only stage vocabulary, and the non-applicable speaker fields.

Stop after presenting the saved plan. Implement only after the user explicitly approves it or asks to implement an already approved plan. If the user requests revisions, update the plan first and wait again.

### Gate 4 — Preview and render approval

After Remotion code implementation, start or reuse the Remotion preview server and provide the preview URL to the user. Stop and wait for the user's next instruction.

If the user requests changes, apply the revision, run lightweight validation as needed, provide the updated preview URL again, and wait for the next instruction. If the requested change is ambiguous, propose a concrete revision plan and ask whether it is acceptable before editing.

Render the final film only when the user explicitly asks to render/export the final video. If the user did not specify a resolution, default to 2K and ask whether 2K is acceptable before rendering. If the user specifies the resolution, render directly at that resolution. Use Remotion's own render command for final output.

## Run the workflow

1. Resolve the required SRT and the `talking-head` or `subtitle-only` mode. Run `scripts/probe_media.py` with the mode-appropriate arguments.
2. Complete the matching Gate 1 branch. Never ask speaker questions in `subtitle-only`. Do not ask for a card-layout decision or publishing platform.
3. Read the authoritative requirements document: [references/Remotion口播视频特效编排需求.md](references/Remotion口播视频特效编排需求.md).
4. Read [references/directing-workflow.md](references/directing-workflow.md) and create the semantic beat map. If the talking-head map contains full-screen shots, also read [references/full-editorial-overlay.md](references/full-editorial-overlay.md).
5. Complete Gate 2 only for a cross-orientation talking-head source; skip it for `subtitle-only`.
6. Read [references/visual-system.md](references/visual-system.md) only as secondary support. Use editorial HUD as the baseline only when no stronger content metaphor exists and when it still satisfies the authoritative requirements document.
7. Produce the director's plan and complete Gate 3.
8. Read [references/remotion-implementation.md](references/remotion-implementation.md).
9. Run `scripts/init_project.py` with the resolved input mode. Initialize an empty target from `assets/remotion-template`, or integrate the reusable module into an existing Remotion project without overwriting unrelated files.
10. Implement the approved plan. Keep media names, timings, keywords, shot content, and coordinates in project-level configuration rather than the reusable template.
11. Perform lightweight validation only: validate the Skill, typecheck the project, and optionally render a few representative frames if needed to diagnose a concrete issue.
12. Start or reuse the Remotion preview server, provide the preview URL, and wait for user instructions.
13. Iterate on user revisions by updating the implementation and returning a new preview URL. Ask for approval first when feedback is unclear.
14. Render only after explicit user instruction. If no resolution is specified, ask whether the default 2K render is acceptable. If a resolution is specified, use Remotion's render command directly at that resolution.

Do not render the entire film, run deep tests, or create visual comparisons unless the user explicitly asks. A request to preview is not a request to render the final film.

## Preserve the core rules

- In `talking-head`, let the speaker remain the primary image and let graphics explain or amplify the spoken idea. Use `full-editorial` as the default full-screen presentation, use `full-editorial-rest` for rail-preserving internal breaths, reserve `full-clean` for explicit whole-rail removal, use chapter-level speaker moves, preserve face safety, and follow the confirmed full-screen/card-stage balance.
- When the user selects staging preference 1, keep the source speaker full-screen for the entire film. Do not introduce card-native speaker stages. Keep one persistent `full-editorial` rail across ordinary effect changes, use `full-editorial-rest` for internal breathing beats, and remove the rail with `full-clean` only when the approved plan explicitly requires it.
- Keep every `full-editorial` effect inside the user-confirmed left or right information side. Default and recommend left when the user does not choose. Reserve the opposite side for future user-supplied material; do not auto-switch sides or reuse the reserve for ordinary editorial text because it looks emptier.
- In `subtitle-only`, never create a speaker placeholder or request a video/audio asset. Fill the canvas with semantic graphics, large Chinese information, data, diagrams, supplied media, and card-native state changes; reserve `graphic-full` for chapter-level emphasis.
- Use the card-native grid for every staged shot in either mode, with only `full-editorial`, `full-editorial-rest`, `full-clean`, or the subtitle-only `graphic-full` state outside it. `full-editorial` readable content must use reserved flex/grid slots inside its declared information region; absolute positioning is limited to the persistent rail, masks, and non-colliding decoration, and is not permission to create a free-form staged-layout branch.
- For `@remotion/media`'s `<Video>`, set `objectFit="cover"` as a component prop whenever a video must fill a stage. Do not rely on `style={{objectFit: 'cover'}}`: the component defaults to `contain` and can overwrite the CSS value. Keep `width: '100%'`, `height: '100%'`, `display: 'block'`, and the desired `objectPosition` in the style, inside an overflow-hidden stage container.
- In `talking-head`, centralize speaker-video rendering in one reusable crop component and verify representative staged frames have no letterboxing. Never cover the face, mouth, or upper body with sustained important information.
- Advance information every 1–2 seconds and create a clear visual change every 2–4 seconds without repeating one UI pattern. A `full-editorial` container may persist for one developing argument while individual elements continue to enter, transform, resolve, and hand off.
- Mount the `full-editorial` rail and scrim once outside shot-level `Sequence` components for each continuous editorial run. Effect boundaries replace only `FullEditorialScene` content. Do not place the rail inside every shot, leave empty timeline gaps that unmount it, or animate its opacity at ordinary effect changes.
- Give every `full-editorial` scene a fixed header slot and one clipped content viewport. Arrange major readable groups with normal-flow flex/grid layout and explicit gaps; keep connectors in dedicated bounded slots. Do not stack readable groups with independent `top` coordinates.
- Make dense old/new effect groups mutually exclusive at scene boundaries. Do not crossfade two complete readable groups; use a shared-slot replacement, mask handoff, or exit-then-entry sequence.
- Prefer transforms, opacity, masks, SVG path progress, and deterministic frame interpolation.
- Default to no accent lines. Do not use blue/orange strokes, diagonal slashes, underlines, or progress bars as visual padding or generic emphasis. The one short vertical header marker defined by `full-editorial` is the only recurring brand-grammar exception. Use any other line only when it depicts a specific relationship or measured value in the current shot; give it explicit endpoints, keep it inside its composition, and keep it clear of text.
- In `talking-head` full-frame shots, preserve the source image and avoid bilateral black side bands, heavy edge vignettes, or broad dark gradients merely for readability. `full-editorial` may use one full-height local side scrim that fades before the speaker; it must cover the canvas to the bottom edge, remain limited to the declared information side, and retain source detail.
- Use Chinese for primary information when the source is Chinese; reserve English for supporting labels, names, and abbreviations.
- Preserve user changes in existing projects. Do not overwrite files unless the user has authorized the exact replacement.

## Use the bundled resources

- `scripts/discover_inputs.py [WORKSPACE]`: list candidate videos, SRT files, same-stem pairs, and a suggested input mode without choosing ambiguous inputs.
- `scripts/probe_media.py [VIDEO] --srt FILE`: validate the required SRT and print mode-specific media facts as JSON.
- `scripts/init_project.py TARGET [--video FILE] --srt FILE [--mode talking-head|subtitle-only]`: initialize or integrate the template for the selected mode.
- `scripts/install_skill.py`: create the global `~/.codex/skills/zaki-video-director` symlink.
- `references/Remotion口播视频特效编排需求.md`: authoritative full creative requirements document. Replace this file wholesale when the creative standard changes.
- `references/full-editorial-overlay.md`: authoritative presentation and implementation rules for talking-head full-screen shots.
- `assets/remotion-template/`: horizontal/vertical starter with one persistent `FullEditorialStage` and replaceable `FullEditorialScene`; its example copy and timing are placeholders, not a shot formula.
