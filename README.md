# zaki-video-director

Zaki's Codex Skill for directing high-density talking-head videos from source video and SRT subtitles.

## What It Does

`zaki-video-director` turns a talking-head recording and an SRT subtitle file into a director-approved Remotion video workflow:

1. ask required intake questions;
2. inspect media and subtitle timing;
3. create a timestamped director's plan;
4. wait for approval;
5. implement the approved plan in Remotion;
6. provide a Remotion preview URL;
7. revise from feedback until approved;
8. render the final film only when explicitly requested.

## Install

From this repository:

```bash
python3 scripts/install_skill.py --replace
```

This creates a symlink at:

```text
~/.codex/skills/zaki-video-director
```

## Basic Usage

In Codex, ask:

```text
使用 $zaki-video-director 处理这个口播视频：
源视频：/path/to/video.mp4
字幕：/path/to/subtitles.srt
源视频横屏，最终做竖屏，人物在中间。
人物舞台倾向选 3：正常编排，全屏、左右、小窗均匀分布。
平台：抖音。
风格：高密度、科技感、中文信息图。
先出导演方案，不要直接实现。
```

## Required Intake

The Skill always asks these before planning:

1. source video orientation: horizontal or vertical;
2. final output orientation: horizontal or vertical;
3. speaker position in the source: left, right, or center;
4. speaker staging preference:
   - `1`: speaker always full-screen; effects avoid the portrait and float over/around the speaker;
   - `2`: speaker full-screen most of the time; staged layouts only occasionally;
   - `3`: balanced direction with full-screen, side layouts, and corner windows;
   - `4`: staged layouts most of the time; full-screen only occasionally;
   - `5`: speaker always staged; never full-screen;
   - `6`: AI chooses freely without a preset staging limit;
5. whether the speaker position changes during the recording.

Also provide the video path, SRT path, intended platform, and any visual style or brand constraints.

## Workflow Gates

The workflow is intentionally gated:

1. **Gate 1: Intake**  
   The Skill records orientation, speaker position, staging preference, paths, platform, and style constraints.

2. **Gate 2: Cross-Orientation Composition**  
   If source and output orientations differ, the Skill proposes a concrete composition strategy and waits for approval.

3. **Gate 3: Director's Plan Approval**  
   The Skill saves a Markdown director's plan and stops. It does not implement code until you explicitly approve the plan.

4. **Gate 4: Preview and Render Approval**  
   After Remotion implementation, the Skill starts or reuses the Remotion preview server and gives you a preview URL. It waits for your instruction to revise or render.

## Revision and Render Rules

- If you request a clear change, the Skill updates the implementation and gives you a new preview URL.
- If your feedback is ambiguous, the Skill proposes a concrete revision plan and asks whether it is acceptable before editing.
- The Skill renders the final film only when you explicitly ask to render/export.
- If you ask to render without specifying resolution, it defaults to 2K and asks whether 2K is acceptable.
- If you specify a resolution, it renders directly at that resolution.
- Final rendering uses Remotion's own command-line render flow, such as `npx remotion render` or the project's Remotion-backed npm script.

## Bundled Tools

Probe media and optional subtitles:

```bash
python3 scripts/probe_media.py /path/to/video.mp4 --srt /path/to/subtitles.srt
```

Initialize or integrate the Remotion template:

```bash
python3 scripts/init_project.py /path/to/target --video /path/to/video.mp4 --srt /path/to/subtitles.srt
```

## Notes

- The speaker remains the primary image; graphics explain or amplify the spoken idea.
- Visuals are chosen from meaning first, not from a fixed UI skin.
- The default fallback style is a clean editorial HUD, but users can specify visual direction.
- The Skill avoids deep testing, full-film rendering, and visual comparisons unless explicitly requested.
