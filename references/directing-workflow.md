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

- 源视频方向：横屏 / 竖屏
- 最终成片方向：横屏 / 竖屏
- 人物初始位置：左侧 / 右侧 / 中间
- 人物舞台倾向：1 始终全屏 / 2 多数全屏 / 3 均衡编排 / 4 多数舞台编排 / 5 始终舞台编排 / 6 AI 自由编排
- 人物位置变化：无 / 有（说明时间段）
- 输出规格：宽 × 高，fps
- 源视频：路径
- 字幕：路径
- 构图策略：同方向 / 已确认的跨方向方案
```

Never infer source orientation, final orientation, initial speaker position, or speaker staging preference without asking.

## Analysis

1. Parse the SRT into semantic beats rather than treating every subtitle as a shot.
2. Group beats into chapters with one narrative job each.
3. Identify claims, comparisons, processes, numbers, emotional turns, examples, and calls to action.
4. Give every beat one visible event. Prefer transforming or handing off an element to a hard reset.
5. Mark exact face and subtitle safe areas before placing graphics.

## Stage planning

Define a small vocabulary of reusable speaker states before designing shots:

- `full`: source fills the canvas;
- `left` / `right`: cropped speaker window with the information field opposite;
- `corner`: picture-in-picture for central diagrams or data;
- `hidden`: temporary absence for a center-stage visual;
- `split`: source and information share a deliberate grid.

Use a stage state across several consecutive beats. Change it only at a chapter boundary, narrative turn, center-stage event, or material change in information direction.

Apply the confirmed speaker staging preference when building the stage-state map:

- `1`: keep `full` throughout; place effects over/around the portrait while preserving face, mouth, upper body, and subtitle safety;
- `2`: use `full` as the default state, with `left`, `right`, `corner`, `hidden`, or `split` only for high-value moments;
- `3`: balance `full`, side stages, and corner/split stages according to the narrative rhythm;
- `4`: use side, corner, split, or temporary hidden stages as the default, with `full` reserved for emphasis or emotional reset;
- `5`: never use `full`; keep the speaker in a deliberate staged layout throughout;
- `6`: choose freely from the content, composition, and Remotion feasibility constraints.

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
