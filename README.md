# zaki-video-director

Zaki 的 Codex Skill：把 SRT 字幕和可选的口播视频，变成一套“导演方案 → Remotion 实现 → 预览修改 → 渲染成片”的工作流。支持真人口播和静音的字幕-only 无人像视频。

## 它能做什么

`zaki-video-director` 不是简单套模板，而是按导演流程处理两种输入模式：

1. `talking-head`：SRT + 真人口播视频；
2. `subtitle-only`：只有 SRT，生成静音、无人像的图形视频；
3. 未给素材路径时先在当前工作区自动寻找；SRT 始终必需，未找到视频时先确认一次是否进入无人像模式；
4. 根据模式探测视频信息或字幕时间轴；
5. 根据口播语义生成带时间戳的导演方案；
6. 等你确认方案后实现 Remotion 并提供预览地址；
7. 根据反馈继续修改；只有明确要求时才渲染最终成片。

## 安装

在这个仓库目录下运行：

```bash
python3 scripts/install_skill.py --replace
```

安装后会创建这个软链接：

```text
~/.codex/skills/zaki-video-director
```

之后就可以在 Codex 里用 `$zaki-video-director` 调用。

## 基本用法

可以这样对 Codex 说：

```text
使用 $zaki-video-director 处理这个口播视频：
源视频：/path/to/video.mp4
字幕：/path/to/subtitles.srt
最终做竖屏，人物在中间。
人物不害羞，可正常出镜。
人物舞台倾向选 3：全屏与卡片舞台均衡分布。
风格：高密度、科技感、中文信息图。
先出导演方案，不要直接实现。
```

只有字幕时可以这样说：

```text
使用 $zaki-video-director 根据当前工作区的 SRT 做一条无人像视频。
不要使用或寻找口播视频，成片保持静音。
最终做竖屏，整体色系由 AI 决定。
先出导演方案，不要直接实现。
```

## 开始前必问信息

未提供素材路径时，Skill 会先递归扫描当前工作区。SRT 始终必需；存在多个 SRT 时必须先选择。用户明确说“仅字幕”“无人像”或“不使用视频”时，Skill 会忽略视频候选并直接进入 `subtitle-only`。否则，没有视频时先确认一次；多个视频仍有歧义时，会让你选择一个视频或改用无人像模式。

`talking-head` 在生成方案前会确认：

1. 自动探测源视频的显示方向；只有无法判断时才询问；
2. 最终成片要横屏还是竖屏；
3. 人物在源视频里是左侧、右侧还是中间；
4. 人物是否害羞或希望少露脸；这个问题会在舞台倾向之前询问；
5. 人物舞台编排倾向：
   - `1`：始终全屏展示人物；普通信息段使用持续存在的 `full-editorial` rail，内部留白使用不移除黑底的 `full-editorial-rest`，只有明确需要整条舞台消失时才使用 `full-clean`，不进入卡片舞台；
   - `2`：多数使用全屏 Editorial，少部分使用卡片舞台；
   - `3`：全屏 Editorial 与卡片舞台均衡分布；
   - `4`：多数情况使用卡片舞台，少数使用全屏 Editorial；
   - `5`：始终使用卡片舞台，人物不会全屏出现；
   - `6`：由 AI 决定全屏与卡片舞台的比例，但所有非全屏镜头仍使用卡片原生网格；
6. 若所选方案包含全屏镜头，确认 `full-editorial` 特效固定放左侧还是右侧；推荐且默认左侧，另一侧作为未来素材预留区；
7. 整体色系是浅色、暗色、用户自己的方案，还是由 AI 决定；
8. 是否还有其他需要补充的信息；这一题可以不回答或直接跳过。

如果用户选择“害羞”，Skill 会在包含全屏镜头的舞台选项旁提示对应的全屏出镜频率，但不会禁用这些选项，也不会覆盖用户最终选择。进入卡片舞台时，人物媒体格会在所选倾向允许的范围内尽量缩小。

卡片式布局不再单独询问。有人像模式的普通全屏镜头默认采用 `full-editorial`：保留完整源视频和人物位置，在用户确认的一侧逐层构建中文主信息；未选择时默认左侧，另一侧固定为未来素材预留区，不能因为画面更空就自动换边。同一段落中黑底 rail 常驻，只切换内部特效内容；内部留白使用 `full-editorial-rest`。只有明确要让整条 rail 消失时才用 `full-clean`。除这些全屏状态外、无人像模式除章节级 `graphic-full` 主视觉外，所有舞台编排都强制使用卡片原生网格，不设自由布局分支。

`subtitle-only` 只确认：

1. 最终成片横屏还是竖屏；
2. 整体色系；
3. 可跳过的补充信息。

它不会询问源方向、人物位置、是否害羞、人物舞台倾向或跨画幅构图，也不会生成 TTS、音乐、音效或搜索额外图片。成片静音，片长为 SRT 最后一个 cue 结束时间加 1 秒。

视频路径和 SRT 路径可以直接提供；不提供时，Skill 会按上述规则在当前工作区寻找。

视觉风格、品牌要求或其他限制可以在最后的补充信息中提供，也可以不提供。Skill 不再询问目标发布平台。

## 工作流 Gate

这个 Skill 有几个强制 Gate，目的是避免一上来就乱写代码或乱裁画面。

### Gate 1：信息问诊

先确定唯一 SRT 和输入模式。有人像模式继续探测源方向并完成人物问诊；无人像模式跳过所有人物问题，只确认成片方向、色系和补充信息。两种模式都不再询问是否启用卡片式布局或目标发布平台。

### Gate 2：跨方向构图确认

Gate 2 只适用于 `talking-head`。如果源视频和最终成片方向不同，比如横屏转竖屏，Skill 必须先提出具体构图方案并等你确认；`subtitle-only` 没有源方向，直接跳过。

构图方案会说明：

- 人物保留区域；
- 信息安全区；
- 字幕安全区；
- 使用裁切、扩展背景、分屏、小窗还是其他策略；
- 这个策略会牺牲什么画面信息。

### Gate 3：导演方案确认

Skill 会先保存一份 Markdown 导演方案，然后停下来等你确认。

导演方案通常包含：

- 已确认输入；
- 媒体探测信息；
- 创意方向和视觉语言；
- 画布、构图和安全区；
- 章节表；
- 人物 `full-editorial` / `full-editorial-rest` / `full-clean` 与卡片 stage-state 编排；
- 或无人像模式的 `graphic-grid`、`graphic-focus`、`graphic-split`、`graphic-sequence`、`graphic-full` 图形舞台编排；
- 带时间戳的 shot list；
- 转场和信息递进逻辑；
- Remotion 实现约束。

只有你明确说“按这个实现”“approved”“可以实现”等，才会进入 Remotion 代码实现。

### Gate 4：预览、修改和渲染确认

Remotion 实现完成后，Skill 会启动或复用 Remotion 预览服务，并给你预览地址。

然后它会停下来等你下一步指令：

- 你说要修改，它就改完后继续给新的预览地址；
- 你的修改意见不明确，它会先给具体修改方案，问你是否可行；
- 你明确说“渲染成片”或 “render final”，它才会渲染最终视频。

## 修改和渲染规则

- 清楚的修改意见会直接执行。
- 模糊的修改意见会先转成具体方案，再问你是否确认。
- 预览通过、夸一句“不错”、或者沉默，都不等于允许渲染成片。
- 如果你要求渲染但没有说分辨率，默认按 2K，并先问你是否可以。
- 如果你说了分辨率，就直接按你指定的分辨率渲染。
- 最终渲染必须使用 Remotion 自带命令，比如 `npx remotion render`，或项目里基于 Remotion 的 npm script。

## 内置脚本

扫描当前工作区中的视频、SRT 和同名配对候选：

```bash
python3 scripts/discover_inputs.py /path/to/workspace
```

探测有人像视频和字幕：

```bash
python3 scripts/probe_media.py /path/to/video.mp4 --srt /path/to/subtitles.srt
```

只探测字幕：

```bash
python3 scripts/probe_media.py --srt /path/to/subtitles.srt
```

初始化或接入 Remotion 模板：

```bash
python3 scripts/init_project.py /path/to/target --mode talking-head --video /path/to/video.mp4 --srt /path/to/subtitles.srt
python3 scripts/init_project.py /path/to/target --mode subtitle-only --srt /path/to/subtitles.srt
```

安装 Skill：

```bash
python3 scripts/install_skill.py --replace
```

## 视觉系统

这个 Skill 有自己的视觉系统，但不是固定皮肤。

核心原则是：先从口播语义出发，再决定视觉表达。有人像全屏模式以单侧 Editorial Overlay 持续推进信息，非全屏模式让人物与图形在卡片原生舞台中共同参与编排；无人像模式以图形优先卡片舞台填满画布，并只在章节级重点使用全画布主视觉。

默认兜底风格是干净的 editorial HUD，也就是纪录片/数据分析式信息包装。但用户可以指定风格，比如：

```text
科技感、冷静数据新闻、苹果发布会式、B站知识区、金融分析、中文信息图、品牌色蓝白
```

指定风格后，Skill 会把风格转译成字体、色彩、信息层级、构图、动效节奏和具体视觉事件，而不是简单套一层 UI 皮。

## 注意事项

- `talking-head` 中人物始终是主画面；`subtitle-only` 中语义图形是主画面，不创建人物占位或缺失视频提示。
- 不要把视频做成动态 PPT、网页动效或后台仪表盘。
- 不要反复用同一个 HUD 组件换文案、换颜色、换位置来冒充变化。
- 默认不做深度测试、不渲染整片、不做视觉对比，除非你明确要求。
