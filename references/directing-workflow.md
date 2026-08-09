# Directing workflow

## Contents

- Intake record
- Analysis
- Semantic visual direction
- Stage planning
- Director's plan contract
- Scene versioning
- Plan handoff behavior

## Intake record

Place this block near the top of every director's plan:

```md
## 已确认输入

- 输入模式：talking-head / subtitle-only
- 字幕：路径、cue 数、首个开始时间、最后结束时间
- 音频策略：源视频音轨 / 静音成片
- 片长依据：源视频与 SRT / SRT 最后结束时间 + 1 秒
- 最终成片方向：横屏 / 竖屏
- 舞台布局系统：全屏 Editorial + 卡片原生网格
- `cardSurfaceStyle`：`standard`（默认）/ `liquid-glass`
- Liquid Glass 配置：不适用 / `liquidGlassBackground`、`liquidGlassTone`、文字与强调色 token
- `planReviewMode`：`confirm-before-implementation` / `auto-continue`（默认）
- 配色决策来源：AI 自主（默认）/ 用户主动提供的品牌色、色板、明暗倾向或风格约束
- 最终明确色板：画布或舞台背景、主文字、辅助文字、主要语义强调色、必要状态色及具体值
- 补充信息：用户补充内容 / 无补充
- 输出规格：宽 × 高，fps

### talking-head 附加项

- 源视频方向：自动探测的横屏 / 竖屏 / 方形（记录显示尺寸与旋转元数据）
- 人物初始位置：左侧 / 右侧 / 中间
- `speakerVisibilityPreference`：`shy`（卡片镜头强制 reduced-prominence profile）/ `normal`
- 人物舞台倾向：1 始终全屏 / 2 多数 full-editorial / 3 full-editorial 与卡片舞台均衡 / 4 多数卡片舞台 / 5 始终卡片舞台 / 6 AI 决定比例
- 全屏 Editorial 特效侧：左侧（推荐与默认）/ 右侧 / 不适用
- 未来素材预留侧：与 Editorial 相反的一侧 / 不适用
- 源视频：路径
- 构图策略：同方向 / 已确认的跨方向方案

### subtitle-only 固定项

- 源视频、源方向、人物位置、出镜偏好、人物舞台倾向、跨方向构图：不适用
- 图形舞台状态：graphic-grid / graphic-focus / graphic-split / graphic-sequence / graphic-full
```

Require one valid SRT. Honor an explicit subtitle-only request without scanning videos. Otherwise use `scripts/discover_inputs.py`: confirm subtitle-only once when no video exists, or ask the user to choose a video or no-video mode when candidates remain ambiguous. Probe the resolved inputs with `scripts/probe_media.py`.

For `talking-head`, determine source orientation from the probe and ask the applicable speaker questions in the required order. For `subtitle-only`, ask only final orientation, Liquid Glass preference, plan-confirmation preference, and optional supplemental information; do not ask speaker questions or run cross-orientation composition. Ask one question at a time. Number mutually exclusive options and accept only the digit; phrase binary questions for “是/否”; accept “跳过” for optional supplemental information. Ask once in either mode whether card-native scenes should use Liquid Glass; default to `cardSurfaceStyle: standard` when skipped. Do not ask for color direction in either mode: choose it autonomously unless the user volunteered palette, brand, style, light/dark, or color restrictions, and record the resulting concrete palette in the plan. Do not ask whether to enable card-native layout or ask for the publishing platform in either mode.

Record `planReviewMode` as `confirm-before-implementation` or `auto-continue`. Infer `confirm-before-implementation` from explicit instructions to show the plan first or wait before implementation; infer `auto-continue` from explicit instructions to proceed directly. Ask once when unresolved, and default to `auto-continue` when the user skips or does not answer.

Record `cardSurfaceStyle` as `liquid-glass` only after an explicit yes or equivalent request; otherwise use `standard`. When selected, read [liquid-glass-style.md](liquid-glass-style.md), select and record one of the three light-only backgrounds, default to `ice-light`, record `liquidGlassTone: light`, and keep the style scoped to card-native states. Never create dark Liquid Glass; use `standard` for dark visual directions.

## Analysis

1. Parse the SRT into semantic beats rather than treating every subtitle as a shot.
2. Group beats into chapters with one narrative job each.
3. Identify claims, comparisons, processes, numbers, emotional turns, examples, and calls to action.
4. Give every beat one visible event. Prefer transforming or handing off an element to a hard reset.
5. Mark subtitle safe areas in both modes; mark face and gesture safe areas only in `talking-head`.

## Semantic visual direction

Read [semantic-visual-direction.md](semantic-visual-direction.md) before turning the beat map into shots. Translate the meaning of the speech into a visible relationship, change, or piece of evidence; do not use the subtitle itself as the visual concept. On-screen copy may repeat an indispensable term, number, or conclusion, but it must not become a line-by-line restatement of the narration.

Lock one `creativeDirectionId` across a coherent chapter or semantic block so nearby shots share a visual grammar. The block boundary follows the argument, not a fixed number of scenes: do not rotate styles every five shots or impose another mechanical cadence. Within that direction, vary the semantic device, composition, and motion only when the content requires it.

Maintain the novelty ledger defined in [semantic-visual-direction.md](semantic-visual-direction.md) while planning. Before accepting a shot into the plan, compare it with nearby shots and note how it avoids repeating an already-used metaphor, composition, or motion pattern. Novelty must remain subordinate to comprehension, the selected mode, the card-native system, speaker safety, and Remotion feasibility.

## Stage planning

Use the card-native grid as the mandatory layout system for every staged, non-full-screen shot. Do not create a regular or free-form staged-layout branch. Full-screen shots use declared safety regions rather than the card grid.

When `cardSurfaceStyle` is `liquid-glass`, preserve every grid and stage decision below and replace only the card-surface layer using [liquid-glass-style.md](liquid-glass-style.md). Choose one film-wide background by default. Do not apply it automatically to full-screen states or use background changes as a substitute for semantic scene variety.

For `talking-head`, define a small vocabulary of reusable stage states before designing shots:

- `full-editorial`: source fills the canvas while the user-confirmed side information region builds semantic graphics cumulatively; recommend and default to the left side; keep its rail and scrim persistent while effect scenes change;
- `full-editorial-rest`: internal full-screen breathing state that clears or reduces active scene content but preserves the `full-editorial` rail and scrim; it is not a `full-clean` shot;
- `full-clean`: source fills the canvas with the editorial rail removed; reserve it for an explicitly planned opener, closer, emotional beat, clean bridge, or source performance that should not be covered;
- `card-left` / `card-right`: a cropped speaker media cell occupies one side of the grid and the information cells occupy the opposite side;
- `card-corner`: a smaller speaker media cell leaves the primary grid area to a central diagram or data visual;
- `card-hidden`: the speaker is temporarily absent and the center card becomes the primary visual;
- `card-split`: the speaker media cell and information cells share a deliberate fixed grid.

Use a stage state across several consecutive beats. Change it only at a chapter boundary, narrative turn, center-stage event, or material change in information direction.

Apply the confirmed speaker staging preference when building the stage-state map:

- `1`: keep the speaker full-screen throughout; use one persistent `full-editorial` rail for ordinary information and `full-editorial-rest` for internal breathing beats. Use `full-clean` only if the plan explicitly needs the entire rail to disappear. Never introduce a card-native speaker stage;
- `2`: use `full-editorial` as the default state, with card-native stage states only for high-value moments and `full-editorial-rest` for internal breathing beats;
- `3`: balance `full-editorial` and card-native stage states according to the narrative rhythm;
- `4`: use card-native stage states as the default, with `full-editorial` reserved for emphasis and `full-clean` for rare emotional resets;
- `5`: never use either full-screen state; keep the speaker inside the card-native stage system throughout;
- `6`: choose the full-screen/card-stage balance from the content and Remotion feasibility constraints, but keep every non-full shot inside the card-native grid.

If the speaker is shy, default every card-native scene to `speakerMediaSize: compact`; do not leave the preference as prose. Record final-canvas-relative `speakerBoundsPct`, `speakerAreaPct`, and `speakerCropFocus` for each card scene. Enforce all width, height, and area limits from the authoritative reduced-prominence profile simultaneously. In horizontal output, a narrow but nearly full-height portrait is a failure even when the information region remains wide. Use `card-hidden` when a compact crop cannot retain the necessary face or gesture. A per-scene `speakerMediaSize: standard` override requires `speakerSizeException` with a concrete semantic or user-requested reason.

Do not override the selected staging preference: a shy speaker may still choose option `1`, option `2`, or any other option containing full-screen shots, and the resulting stage-state map must preserve that choice. Option `1` still means full-screen speaker visibility for the entire film. Full-screen states are outside the reduced-prominence card limits.

For every `full-editorial` shot, use the user-confirmed editorial side; recommend and default to left if the user did not choose. Never infer or switch it from speaker position or negative space. Declare the numeric information region, opposite material-reserve region, speaker protection region, caption safe region, recurring header copy, semantic accent, cumulative timeline events, overflow-sensitive hero lines, exit or handoff, and rail lifecycle. A centered speaker may remain centered when the confirmed side is safe. Keep readable content in reserved flex/grid slots inside one content viewport; ordinary editorial copy must not enter the reserve region. Follow [full-editorial-overlay.md](full-editorial-overlay.md).

Within one continuous `full-editorial` chapter, effect-scene time ranges must be contiguous. A semantic pause either inherits the previous scene or becomes an explicit `full-editorial-rest`; do not leave a blank range that unmounts the rail. At each handoff, specify which content exits, which shared slot is replaced, and whether the next group is allowed to inherit anything. Dense old/new readable groups must never remain visible together.

For `subtitle-only`, use:

- `graphic-grid`: one primary semantic card plus supporting evidence or context cells;
- `graphic-focus`: one dominant graphic or conclusion inside the card-native envelope;
- `graphic-split`: two coordinated visual arguments, comparisons, or before/after states;
- `graphic-sequence`: steps, timeline, process, or causal progression across stable cells;
- `graphic-full`: a chapter-opening or high-value full-canvas visual outside the grid.

Keep regular scenes inside the card-native grid. Use `graphic-full` sparingly and never as a repeated large-text slide pattern. Do not create a speaker placeholder. Use only user-supplied external media; otherwise build the stage from typography, data, diagrams, masks, SVG, and deterministic motion.

For cross-orientation `talking-head` output, present the proposed canvas with numerical regions. Skip this approval entirely in `subtitle-only`. Example:

```md
- Speaker region: x 0–420, y 260–1660
- Information safe area: x 450–1030, y 180–1550
- Caption safe area: x 80–1000, y 1660–1840
- Strategy: extended background plus cropped speaker layer
- Tradeoff: peripheral source background is discarded; face and shoulders remain intact
```

## Director's plan contract

The saved Markdown plan must contain:

1. confirmed input mode, intake, SRT facts, and applicable media facts;
2. plan-confirmation preference, `cardSurfaceStyle`, applicable Liquid Glass background/tone/tokens, palette decision source, concrete final palette, creative thesis, and selected visual language;
3. canvas, safe areas, and composition strategy;
4. chapter table;
5. mode-appropriate stage-state map;
6. timestamped shot list;
7. transition and handoff logic;
8. Remotion implementation constraints.

For every shot specify the following semantic fields in addition to its time range, stage state, timeline events, and handoff:

- `spokenMeaning`: the claim, relationship, turn, or action the narration communicates, rather than a subtitle transcription;
- `viewerFeeling`: the intended audience response, such as clarity, tension, confidence, urgency, or relief;
- `visualMetaphor`: the concrete visual system, relationship, or data behavior that makes the meaning legible;
- `minimalCopy`: only the terms, numbers, labels, or conclusion that must remain readable on screen;
- `motionIntent`: what the movement communicates, not merely the animation technique;
- `assetNeeds`: supplied asset requirements, or `none` when typography, data, diagrams, masks, and SVG are sufficient;
- `creativeDirectionId`: the selected chapter- or semantic-block-level direction used by the shot;
- `noveltyNote`: how the shot develops or differs from nearby entries in the novelty ledger without introducing arbitrary style churn.

Also record the primary visual. Include speaker state only in `talking-head`. For `full-editorial`, include all safety-region, overflow, persistent-rail, content-slot, and boundary-exclusivity fields required above. Avoid implementation-only descriptions such as “show a card” when the semantic image is still undecided. `minimalCopy` does not replace the subtitle track or authorize subtitle repetition as decoration.

For each `talking-head` card-native shot, also record:

- `speakerMediaSize`: `compact` / `standard` / not applicable for `card-hidden`;
- `speakerBoundsPct`: `x`, `y`, `width`, and `height` against the final output canvas;
- `speakerAreaPct`: `width × height`, also against the final canvas;
- `speakerCropFocus`: face / head-and-shoulders / gesture / object;
- `speakerSizeException`: `none` or one shot-specific reason.

When `speakerVisibilityPreference` is `shy`, reject the plan if any card shot exceeds a width, height, or area cap without a valid exception. Do not accept a layout whose speaker cell remains the largest or most visually dominant card.

## Scene versioning

When a scene is revised after the Gate 3 plan or an implemented preview exists, follow [scene-versioning.md](scene-versioning.md). Keep the earlier scene version immutable, create a child version, and update the scene registry's `activeVersion`. The main timeline must resolve and render only that active version; inactive versions remain available for traceability and rollback but must not be mounted alongside it.

Record `sceneId`, `version`, `parentVersion`, `activeVersion`, `revisionType`, `revisionNote`, `compositionId`, and `outputPath` for every versioned scene chain. Keep `activeVersion` as the chain's registry pointer; keep the remaining version records immutable. Versioning does not bypass Gate 3 or Gate 4: revise the plan when the creative decision changes, then follow the recorded plan-confirmation preference before updating the preview. Do not create a visual comparison by default; make one only when the user explicitly requests it.

## Plan handoff behavior

After saving the plan:

- summarize the creative direction and file location;
- state any unresolved risks;
- if `planReviewMode` is `confirm-before-implementation`, stop without editing implementation code and wait for explicit approval;
- if `planReviewMode` is `auto-continue`, continue directly into implementation without asking for approval.

For `confirm-before-implementation`, treat “approved,” “按这个实现,” or an equivalent explicit instruction as approval. A request to revise a shot is not approval for implementation. For `auto-continue`, saving the complete plan finishes Gate 3 unless an unresolved blocker still requires user input. Neither preference skips the implementation preview handoff or explicit final-render authorization.
