---
name: zaki-video-director
description: Zaki's video director Skill for planning, implementing, previewing, versioning, revising, and rendering high-density videos from SRT subtitles, with either a talking-head source video or a silent subtitle-only graphics mode. Use when Codex needs to discover unspecified inputs, translate spoken meaning into non-literal semantic visuals, create or revise a timestamped director's plan, let the user choose whether that plan needs confirmation, optionally apply the built-in light-only Liquid Glass surface system to mandatory card-native layouts, manage creative-direction variety and immutable scene versions, determine output composition, create full-frame editorial overlays, stage a speaker and graphics in a card-native layout, create a graphics-only stage, build the recorded plan in Remotion, provide a preview URL, iterate from feedback, or render the final film. Require SRT, resolve the input mode, default color selection to AI autonomy, and keep every applicable intake answerable by a number, yes/no, or skip.
---

# Zaki Video Director

Turn SRT subtitles, with or without a talking-head recording, into a recorded director's plan and deterministic Remotion implementation. Keep creative direction separate from implementation so either layer can be iterated safely.

## Authoritative creative requirements

Before creating or revising any director's plan, read the full source document at [references/Remotion口播视频特效编排需求.md](references/Remotion口播视频特效编排需求.md). Treat it as the authoritative creative, staging, rhythm, typography, HUD, Remotion-feasibility, failure-mode, output, acceptance, and self-check specification.

If that document conflicts with summarized guidance in this Skill or its other references, follow the source document, except that Gate 1 mandatory intake remains required every time unless the user has already answered those questions in the current conversation.

Use [references/semantic-visual-direction.md](references/semantic-visual-direction.md) to translate each selected semantic beat into a visual idea instead of restaging the subtitle as copy. Treat its creative-direction blocks, novelty ledger, and optional visual presets as secondary methods: they never override the authoritative requirements, the final recorded palette, the selected stage balance, or mode-specific restrictions.

Use [references/scene-versioning.md](references/scene-versioning.md) whenever a planned or implemented scene is revised. Preserve prior versions, advance from the active version, and keep only the selected active version on the main timeline. Do not create a visual comparison unless the user explicitly asks for one.

## Enforce the gates

Do not generate a director's plan or edit implementation code until Gate 1 is complete. Do not implement before Gate 3 is complete. Gate 3 completes after explicit approval when plan confirmation is required, or immediately after the plan is saved when plan confirmation is not required. Do not render the final film until Gate 4 is complete.

### Gate 1 — Mandatory intake

Keep every intake question answerable with the shortest possible input. Ask one question at a time. Number all mutually exclusive choices and end with “回复数字即可”; accept digits such as `1`, `2`, or `3` without requiring the option text. Phrase every binary choice so the user can answer only “是” or “否”. For optional free text, accept “跳过”. When listing ambiguous files, number them and accept the number. Never require a sentence when a number or yes/no resolves the question.

Resolve the required SRT and choose one input mode before asking creative questions:

1. Use any paths and mode already supplied by the user in the current conversation. Resolve relative paths from the current workspace and validate them. When the user explicitly requests subtitle-only, no-speaker, or no-video output, select `subtitle-only`, ignore video candidates, and do not ask for confirmation again.
2. For unspecified inputs, run `scripts/discover_inputs.py` from the current workspace root. Do not search parent directories or locations outside the workspace.
3. Always require exactly one SRT. If none exists, ask for one. If multiple SRT files exist, list their workspace-relative paths and ask the user to choose before resolving the mode.
4. Select `talking-head` when the user supplies a video, when one video remains, or when multiple video candidates contain one unambiguous same-stem match for the selected SRT.
5. When no video exists and the user did not explicitly request subtitle-only output, ask once whether to continue in silent subtitle-only mode. When video candidates remain ambiguous, list them and ask the user to choose a video or choose subtitle-only mode. Never guess.
6. Run `scripts/probe_media.py VIDEO --srt FILE` for `talking-head`, or `scripts/probe_media.py --srt FILE` for `subtitle-only`. Stop and ask for a replacement when the SRT has no valid cues or timestamps.

For `talking-head`, complete this intake in order:

1. Record the probed source orientation, dimensions, and rotation metadata. Ask only if the probe cannot determine a valid horizontal, vertical, or square orientation.
2. Ask “成片方向：1 横屏；2 竖屏。回复数字即可。”
3. Ask “人物在原视频中的位置：1 左侧；2 中间；3 右侧。回复数字即可。”
4. Ask “人物是否希望少露脸？回复是或否即可。” before presenting the staging preference. Record `speakerVisibilityPreference` as `shy` for yes or `normal` for no. This is a binding card-stage size profile, not vague guidance and not a ban on full-screen shots.
5. Ask which speaker staging preference should guide the edit. Every staged, non-full-screen shot must use the mandatory card-native grid; this controls only the balance between full-screen and card-native staged shots. Full-screen information shots use the side-safe `full-editorial` presentation rather than bare source video; internal breaths use `full-editorial-rest`, while `full-clean` requires an explicit whole-rail removal:
   - 1: keep the speaker full-screen throughout; use one persistent `full-editorial` rail for ordinary information, `full-editorial-rest` for internal breathing beats, and `full-clean` only when the whole rail must intentionally disappear, with no card-native speaker stages;
   - 2: use `full-editorial` most of the time; use card-native staged shots only occasionally;
   - 3: balance `full-editorial` and card-native staged shots evenly;
   - 4: use card-native staged shots most of the time; use `full-editorial` only occasionally;
   - 5: always use card-native staged shots; never show the speaker full-screen;
   - 6: AI chooses the balance from the content while keeping every staged shot inside the card-native grid.
   End the option list with “回复 1–6 即可。” If the speaker is shy, add a clear note beside every option that includes full-screen shots—especially option 1 and option 2—that it will show the speaker full-screen at the stated frequency. For option 1, explicitly state that the speaker remains full-screen for the entire film. Keep all options available and accept the user's choice without overriding it. In every card-native shot, default `speakerMediaSize` to `compact` and enforce the reduced-prominence bounds from the authoritative requirements. A `standard` speaker cell requires a shot-specific `speakerSizeException` with a concrete reason.
6. If the selected staging preference includes full-screen shots, ask “全屏信息区位置：1 左侧（推荐）；2 右侧。回复数字即可。” If the user skips or gives no preference, select left. Never infer or change the side from source negative space, speaker position, or AI color direction. Record the opposite side as the material-reserve region and do not place ordinary editorial copy there. For option 5, record both fields as not applicable and do not ask.
7. Ask “卡片使用 Liquid Glass 风格吗？默认否。回复是或否即可。”
8. Ask “方案完成后需要你确认再执行吗？默认否。回复是或否即可。”
9. End with: “还有补充吗？没有可回复‘跳过’。”

For `subtitle-only`, record that source orientation, speaker position, speaker visibility, speaker staging preference, source audio, and cross-orientation composition are not applicable. Ask only:

1. “成片方向：1 横屏；2 竖屏。回复数字即可。”
2. “卡片使用 Liquid Glass 风格吗？默认否。回复是或否即可。”
3. “方案完成后需要你确认再执行吗？默认否。回复是或否即可。”
4. “还有补充吗？没有可回复‘跳过’。”

Do not ask a color-direction question. Treat AI-autonomous color selection as the default policy and authorization, then choose and record a concrete final palette in the director's plan before implementation. If the user voluntarily supplies a palette, brand color, style reference, or color restriction in the original request or supplemental information, honor it instead of the autonomous default.

Record `planReviewMode` as `confirm-before-implementation` or `auto-continue`. Treat explicit instructions such as “先出方案”“方案确认后再实现” or “不要直接实现” as `confirm-before-implementation`; treat “直接做”“不用确认” or equivalent language as `auto-continue`. Do not repeat the question when the current conversation already resolves it. If the user skips the question or gives no answer, select `auto-continue`.

Record `cardSurfaceStyle` as `liquid-glass` or `standard`. Treat an explicit request for Liquid Glass as `liquid-glass`; treat an explicit rejection as `standard`. Ask once when unresolved and default to `standard` when the user skips or gives no answer. Liquid Glass is light-only: if selected, read [references/liquid-glass-style.md](references/liquid-glass-style.md), choose `aurora-light`, `ice-light`, or `titanium-light`, record `liquidGlassTone: light`, and record concrete text/accent tokens. Default to `ice-light` when no stronger semantic reason exists. Do not create or select a dark Liquid Glass variant; use the standard surface system for a dark visual direction. Apply the surface only to card-native states; do not change the fixed grid, speaker size profile, content structure, or the full-screen-state rules.

Record all applicable probe facts and intake answers in the director's plan, including `cardSurfaceStyle` and the Liquid Glass background fields when applicable. In `talking-head`, preserve the selected full-screen/card-stage balance and confirmed editorial side, record the opposite material-reserve side, and persist `speakerVisibilityPreference`. For every card-native shot, record `speakerMediaSize`, final-canvas-relative `speakerBoundsPct`, `speakerAreaPct`, crop focus, and any exception. Also record the main-card responsibility, every support-card responsibility or `none`, the final card-envelope bottom, and the pixel gap before the caption region. Under `shy`, width, height, and area caps must all pass; shrinking only one dimension is insufficient. Reassign the released grid tracks to semantic content instead of leaving a large dead region or empty placeholder card. In `subtitle-only`, record that the film is silent, use the SRT timeline through its last cue plus a one-second ending pad, and do not generate or search for TTS, music, sound effects, or extra imagery unless the user supplies them.

Follow [卡片原生舞台编排](references/Remotion口播视频特效编排需求.md#卡片原生舞台编排mandatory-card-native-stage-layout). In `talking-head`, use it for every staged, non-full-screen shot. For every planned full-screen shot, read [references/full-editorial-overlay.md](references/full-editorial-overlay.md) and choose `full-editorial`, its internal rail-preserving `full-editorial-rest`, or an explicitly justified `full-clean`; do not use an undefined generic `full` state. In `subtitle-only`, use `graphic-grid`, `graphic-focus`, `graphic-split`, and `graphic-sequence` as card-native states; allow `graphic-full` only for chapter openings or high-value emphasis. Never create a free-form staged-layout branch. Select colors autonomously by default and record the concrete final palette before implementation. Liquid Glass is an optional card-surface treatment, never permission to replace or loosen the grid.

Do not ask for the intended publishing platform. Use platform information only when the user volunteers it in the optional supplemental answer. Do not repeat questions already answered in the current conversation.

### Gate 2 — Cross-orientation composition (`talking-head` only)

Skip Gate 2 entirely for `subtitle-only`. When a talking-head source and output orientation differ, inspect the material and propose a concrete composition before writing the full plan. Include:

- crop and retained speaker area;
- information safe area;
- recommended strategy: crop-to-fill, extended background, split layout, or picture-in-picture;
- the visible tradeoff of that strategy.

Wait for explicit approval. Never silently crop to fill.

### Gate 3 — Director's plan handoff

Write the plan to a Markdown file in the target project. Always include input mode, SRT facts, applicable intake answers, `planReviewMode`, `cardSurfaceStyle`, AI-autonomous color policy or any user-supplied color constraint, the concrete final palette, supplemental information, composition policy, stage states, chapters, creative-direction blocks, a novelty ledger, timestamped shots, transitions, and implementation constraints. When Liquid Glass is selected, also include one of the three light-only background IDs, `liquidGlassTone: light`, text/accent tokens, and any chapter-level background change with a semantic reason. For every shot, record its spoken meaning, intended viewer feeling, visual metaphor, minimum necessary copy, motion intent, asset needs, creative-direction ID, novelty note, card responsibilities, final card-envelope bottom, and caption gap. For `talking-head`, also include video facts and speaker constraints. For `subtitle-only`, include the silent-audio policy, SRT-based duration, graphics-only stage vocabulary, and the non-applicable speaker fields.

If `planReviewMode` is `confirm-before-implementation`, present the saved plan and stop. Implement only after the user explicitly approves it. If the user requests plan revisions, update the plan and wait again. If `planReviewMode` is `auto-continue`, save the plan, briefly report its path and direction, complete Gate 3 immediately, and continue into implementation in the same workflow without asking for approval. The preference does not override unresolved blockers, missing required inputs, Gate 2 approval, preview handoff, or final-render authorization.

### Gate 4 — Preview and render approval

After Remotion code implementation, start or reuse the Remotion preview server and provide the preview URL to the user. Stop and wait for the user's next instruction.

If the user requests changes, create a new immutable scene version from the active version and update the affected plan fields. Under `confirm-before-implementation`, present the revised plan and wait before editing or activating that version; after approval, implement it, make it active, run lightweight validation as needed, provide the updated preview URL, and wait again. Under `auto-continue`, save the revised plan, implement and activate the new version directly, run lightweight validation as needed, then provide the updated preview URL and wait. Preserve earlier scene versions but do not render or compare them by default. If the requested change is ambiguous, propose a concrete revision plan and ask whether it is acceptable before editing regardless of mode.

Render the final film only when the user explicitly asks to render/export the final video. If the user did not specify a resolution, default to 2K and ask whether 2K is acceptable before rendering. If the user specifies the resolution, render directly at that resolution. Use Remotion's own render command for final output.

## Run the workflow

1. Resolve the required SRT and the `talking-head` or `subtitle-only` mode. Run `scripts/probe_media.py` with the mode-appropriate arguments.
2. Complete the matching Gate 1 branch. Never ask speaker questions in `subtitle-only`. Do not ask for a card-layout decision or publishing platform.
3. Read the authoritative requirements document: [references/Remotion口播视频特效编排需求.md](references/Remotion口播视频特效编排需求.md).
4. Read [references/directing-workflow.md](references/directing-workflow.md) and [references/semantic-visual-direction.md](references/semantic-visual-direction.md), then create the semantic beat map, creative-direction blocks, and novelty ledger. If the talking-head map contains full-screen shots, also read [references/full-editorial-overlay.md](references/full-editorial-overlay.md).
5. Complete Gate 2 only for a cross-orientation talking-head source; skip it for `subtitle-only`.
6. If `cardSurfaceStyle` is `liquid-glass`, read [references/liquid-glass-style.md](references/liquid-glass-style.md) and select one built-in project background before implementation. Then read [references/visual-system.md](references/visual-system.md) only as secondary support. Use editorial HUD as the baseline only when no stronger content metaphor exists and when it still satisfies the authoritative requirements document.
7. Produce the director's plan. Complete Gate 3 immediately for `auto-continue`, or stop until explicit approval for `confirm-before-implementation`.
8. Read [references/remotion-implementation.md](references/remotion-implementation.md).
9. Run `scripts/init_project.py` with the resolved input mode. For an existing project, run `--dry-run` first and review the complete manifest and conflict report. Initialize an empty target from `assets/remotion-template`, or integrate the reusable module into an existing Remotion project without overwriting unrelated files.
10. Implement the recorded Gate 3 plan. Keep media names, timings, keywords, shot content, active scene versions, creative-direction IDs, and coordinates in project-level configuration rather than the reusable template.
11. Perform lightweight validation only: validate the Skill, typecheck the project, and optionally render a few representative frames if needed to diagnose a concrete issue.
12. Start or reuse the Remotion preview server, provide the preview URL, and wait for user instructions.
13. Read [references/scene-versioning.md](references/scene-versioning.md) for user revisions, create the next version from the active scene version, follow the saved `planReviewMode`, then update the implementation and active-version pointer and return a new preview URL. Ask for approval first when feedback is unclear.
14. Render only after explicit user instruction. If no resolution is specified, ask whether the default 2K render is acceptable. If a resolution is specified, use Remotion's render command directly at that resolution.

Do not render the entire film, run deep tests, or create visual comparisons unless the user explicitly asks. A request to preview is not a request to render the final film.

## Preserve the core rules

- In `talking-head`, let the speaker remain the primary image and let graphics explain or amplify the spoken idea. Use `full-editorial` as the default full-screen presentation, use `full-editorial-rest` for rail-preserving internal breaths, reserve `full-clean` for explicit whole-rail removal, use chapter-level speaker moves, preserve face safety, and follow the confirmed full-screen/card-stage balance.
- When the user selects staging preference 1, keep the source speaker full-screen for the entire film. Do not introduce card-native speaker stages. Keep one persistent `full-editorial` rail across ordinary effect changes, use `full-editorial-rest` for internal breathing beats, and remove the rail with `full-clean` only when the recorded Gate 3 plan explicitly requires it.
- Keep every `full-editorial` effect inside the user-confirmed left or right information side. Default and recommend left when the user does not choose. Reserve the opposite side for future user-supplied material; do not auto-switch sides or reuse the reserve for ordinary editorial text because it looks emptier.
- In `subtitle-only`, never create a speaker placeholder or request a video/audio asset. Fill the canvas with semantic graphics, large Chinese information, data, diagrams, supplied media, and card-native state changes; reserve `graphic-full` for chapter-level emphasis.
- Use the card-native grid for every staged shot in either mode, with only `full-editorial`, `full-editorial-rest`, `full-clean`, or the subtitle-only `graphic-full` state outside it. `full-editorial` readable content must use reserved flex/grid slots inside its declared information region; absolute positioning is limited to the persistent rail, masks, and non-colliding decoration, and is not permission to create a free-form staged-layout branch.
- Apply Liquid Glass only when `cardSurfaceStyle: liquid-glass` is recorded. It is a light-only system: use `aurora-light`, `ice-light`, or `titanium-light`, default to `ice-light`, and never generate dark Liquid Glass. Make the environment visibly participate in the glass through restrained light fields, transparency, refraction, edge highlights, and depth. Prefer one dominant pane plus only semantically necessary support panes. Never create an oversized low-content card, arbitrary one-card highlight, repeated admin-dashboard tiles, or a card edge tangent to the caption plate. Reclaim the space released by a shy speaker, keep glass inside card bounds, keep text opaque and high contrast, never blur the speaker, and preserve the fixed grid and shy-speaker caps. Default to `standard` when the answer is absent or skipped.
- For `@remotion/media`'s `<Video>`, set `objectFit="cover"` as a component prop whenever a video must fill a stage. Do not rely on `style={{objectFit: 'cover'}}`: the component defaults to `contain` and can overwrite the CSS value. Keep `width: '100%'`, `height: '100%'`, `display: 'block'`, and the desired `objectPosition` in the style, inside an overflow-hidden stage container.
- In `talking-head`, centralize speaker-video rendering in one reusable crop component and verify representative staged frames have no letterboxing. Never cover the face, mouth, or upper body with sustained important information.
- Treat `speakerVisibilityPreference: shy` as a hard reduced-prominence profile for card-native shots. At 1920 × 1080, keep side speaker cells at or below 18% canvas width, 52% canvas height, and 9% canvas area; keep corner cells at or below 15% width, 42% height, and 6% area. At 1080 × 1920, keep compact cells at or below 32% width, 34% height, and 9% area. Measure against the final canvas, require all three caps simultaneously, and never let a tall narrow portrait bypass the rule. Full-screen states remain governed by the user's staging preference. Any larger card requires a shot-specific `speakerSizeException`.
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
- `scripts/init_project.py TARGET [--video FILE] --srt FILE [--mode talking-head|subtitle-only] [--dry-run]`: preflight a per-file manifest, initialize an empty target, or safely integrate the template for the selected mode without overwriting conflicts.
- `scripts/install_skill.py`: create the global `~/.codex/skills/zaki-video-director` symlink.
- `references/Remotion口播视频特效编排需求.md`: authoritative full creative requirements document. Replace this file wholesale when the creative standard changes.
- `references/semantic-visual-direction.md`: semantic-to-visual translation, creative-direction blocks, novelty ledger, and optional visual-preset rules.
- `references/scene-versioning.md`: immutable scene lineage, active-version selection, composition IDs, and output naming.
- `references/full-editorial-overlay.md`: authoritative presentation and implementation rules for talking-head full-screen shots.
- `references/liquid-glass-style.md`: opt-in light-only Liquid Glass scope, three background presets, material tokens, safety rules, and Remotion implementation contract.
- `assets/remotion-template/`: horizontal/vertical starter with one persistent `FullEditorialStage` and replaceable `FullEditorialScene`; its example copy and timing are placeholders, not a shot formula.
