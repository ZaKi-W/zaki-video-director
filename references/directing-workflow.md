# Directing workflow

## Contents

- Intake record
- Analysis
- Stage planning
- Director's plan contract
- Approval behavior

## Intake record

Place this block near the top of every director's plan:

```md
## 已确认输入

- 源视频方向：自动探测的横屏 / 竖屏 / 方形（记录显示尺寸与旋转元数据）
- 最终成片方向：横屏 / 竖屏
- 人物初始位置：左侧 / 右侧 / 中间
- 卡片式布局：启用 / 不启用
- 人物舞台倾向：卡片式布局时不适用；否则为 1 始终全屏 / 2 多数全屏 / 3 均衡编排 / 4 多数舞台编排 / 5 始终舞台编排 / 6 AI 自由编排
- 人物出镜偏好：害羞（尽量小窗）/ 正常；始终全屏优先于害羞偏好
- 输出规格：宽 × 高，fps
- 源视频：路径
- 字幕：路径
- 构图策略：同方向 / 已确认的跨方向方案
```

Determine source orientation with `scripts/probe_media.py`; do not ask the user when it returns a valid horizontal, vertical, or square orientation. Ask only when the probe cannot determine one. Never infer final orientation, initial speaker position, card-layout decision, or speaker-visibility preference without asking. Ask about card-native layout before regular speaker staging. If card-native layout is enabled, do not ask for a regular staging preference.

## Analysis

1. Parse the SRT into semantic beats rather than treating every subtitle as a shot.
2. Group beats into chapters with one narrative job each.
3. Identify claims, comparisons, processes, numbers, emotional turns, examples, and calls to action.
4. Give every beat one visible event. Prefer transforming or handing off an element to a hard reset.
5. Mark exact face and subtitle safe areas before placing graphics.

## Stage planning

When card-native layout is enabled, use the card-native grid as the speaker layout system and do not combine it with the regular states below. Place a shy speaker in a smaller media cell while preserving face, mouth, and subtitle safety.

When card-native layout is not enabled, define a small vocabulary of reusable speaker states before designing shots:

- `full`: source fills the canvas;
- `left` / `right`: cropped speaker window with the information field opposite;
- `corner`: picture-in-picture for central diagrams or data;
- `hidden`: temporary absence for a center-stage visual;
- `split`: source and information share a deliberate grid.

Use a stage state across several consecutive beats. Change it only at a chapter boundary, narrative turn, center-stage event, or material change in information direction.

Apply the confirmed speaker staging preference when building the regular stage-state map:

- `1`: keep `full` throughout; place effects over/around the portrait while preserving face, mouth, upper body, and subtitle safety;
- `2`: use `full` as the default state, with `left`, `right`, `corner`, `hidden`, or `split` only for high-value moments;
- `3`: balance `full`, side stages, and corner/split stages according to the narrative rhythm;
- `4`: use side, corner, split, or temporary hidden stages as the default, with `full` reserved for emphasis or emotional reset;
- `5`: never use `full`; keep the speaker in a deliberate staged layout throughout;
- `6`: choose freely from the content, composition, and Remotion feasibility constraints.

If the speaker is shy, this preference overrides options `2`–`6`: prioritize `left`, `right`, `corner`, or compact `split` states and use `full` only when the content makes it necessary. Option `1` remains always full-screen.

For cross-orientation output, present the proposed canvas with numerical regions. Example:

```md
- Speaker region: x 0–420, y 260–1660
- Information safe area: x 450–1030, y 180–1550
- Caption safe area: x 80–1000, y 1660–1840
- Strategy: extended background plus cropped speaker layer
- Tradeoff: peripheral source background is discarded; face and shoulders remain intact
```

## Director's plan contract

The saved Markdown plan must contain:

1. confirmed intake and probed media facts;
2. creative thesis and selected visual language;
3. canvas, safe areas, and composition strategy;
4. chapter table;
5. stage-state map;
6. timestamped shot list;
7. transition and handoff logic;
8. Remotion implementation constraints.

For every shot specify time range, spoken meaning, speaker state, primary visual, timeline events, and handoff. Avoid implementation-only descriptions such as “show a card” when the semantic image is still undecided.

## Approval behavior

After saving the plan:

- summarize the creative direction and file location;
- state any unresolved risks;
- stop without editing implementation code.

Treat “approved,” “按这个实现,” or an equivalent explicit instruction as approval. A request to revise a shot is not approval for implementation.
