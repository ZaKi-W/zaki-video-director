---
name: zaki-video-director
description: Zaki's video director Skill for planning, implementing, previewing, revising, and rendering high-density talking-head videos from a source video and SRT subtitles. Use when Codex needs to create or revise a timestamped director's plan, decide horizontal or vertical composition, stage the speaker around graphics, build the approved plan in Remotion, provide a preview URL, iterate from user feedback, or render the final film. Always begin by explicitly asking the source orientation, desired output orientation, and whether the speaker is on the left, right, or center.
---

# Zaki Video Director

Turn a talking-head recording and subtitles into an approved director's plan, then a deterministic Remotion implementation. Keep creative direction separate from implementation so either layer can be iterated safely.

## Authoritative creative requirements

Before creating or revising any director's plan, read the full source document at [references/Remotion口播视频特效编排需求.md](references/Remotion口播视频特效编排需求.md). Treat it as the authoritative creative, staging, rhythm, typography, HUD, Remotion-feasibility, failure-mode, output, acceptance, and self-check specification.

If that document conflicts with summarized guidance in this Skill or its other references, follow the source document, except that Gate 1 mandatory intake remains required every time unless the user has already answered those questions in the current conversation.

## Enforce the gates

Do not generate a director's plan or edit implementation code until Gate 1 is complete. Do not implement before Gate 3 is complete. Do not render the final film until Gate 4 is complete.

### Gate 1 — Mandatory intake

Ask these questions every time, even when media metadata or visual inspection suggests the answers:

1. Is the source video horizontal or vertical?
2. Should the final video be horizontal or vertical?
3. Is the speaker positioned on the left, right, or center in the source?
4. Which speaker staging preference should guide the edit?
   - 1: speaker always full-screen; effects avoid the portrait and float over/around the speaker;
   - 2: speaker full-screen most of the time; use staged left/right/corner layouts only occasionally;
   - 3: normal direction; distribute full-screen, left/right, and corner layouts evenly;
   - 4: staged left/right/corner layouts most of the time; use full-screen only occasionally;
   - 5: speaker always in a staged layout; never show the speaker full-screen;
   - 6: AI chooses freely without a preset staging limit.
5. Optionally: does the speaker's position change during the recording?

Record the answers in the director's plan. Treat the staging preference as a creative constraint on the stage-state map unless the user chooses option 6. Treat automated inspection only as a consistency check. If the answer conflicts with the file, report the discrepancy and ask the user to resolve it.

Also establish the video and SRT paths, intended platform, and any explicit style or brand constraints. Do not repeat questions already answered in the current conversation.

### Gate 2 — Cross-orientation composition

When source and output orientations differ, inspect the material and propose a concrete composition before writing the full plan. Include:

- crop and retained speaker area;
- information safe area;
- recommended strategy: crop-to-fill, extended background, split layout, or picture-in-picture;
- the visible tradeoff of that strategy.

Wait for explicit approval. Never silently crop to fill.

### Gate 3 — Director's plan approval

Write the plan to a Markdown file in the target project. Always include media facts, intake answers, composition policy, stage states, chapters, timestamped shots, transitions, and implementation constraints.

Stop after presenting the saved plan. Implement only after the user explicitly approves it or asks to implement an already approved plan. If the user requests revisions, update the plan first and wait again.

### Gate 4 — Preview and render approval

After Remotion code implementation, start or reuse the Remotion preview server and provide the preview URL to the user. Stop and wait for the user's next instruction.

If the user requests changes, apply the revision, run lightweight validation as needed, provide the updated preview URL again, and wait for the next instruction. If the requested change is ambiguous, propose a concrete revision plan and ask whether it is acceptable before editing.

Render the final film only when the user explicitly asks to render/export the final video. If the user did not specify a resolution, default to 2K and ask whether 2K is acceptable before rendering. If the user specifies the resolution, render directly at that resolution. Use Remotion's own render command for final output.

## Run the workflow

1. Complete Gate 1.
2. Run `scripts/probe_media.py` to inspect duration, dimensions, frame rate, streams, and optional SRT timing.
3. Read the authoritative requirements document: [references/Remotion口播视频特效编排需求.md](references/Remotion口播视频特效编排需求.md).
4. Read [references/directing-workflow.md](references/directing-workflow.md) and create the semantic beat map.
5. Complete Gate 2 when orientations differ.
6. Read [references/visual-system.md](references/visual-system.md) only as secondary support. Use editorial HUD as the baseline only when no stronger content metaphor exists and when it still satisfies the authoritative requirements document.
7. Produce the director's plan and complete Gate 3.
8. Read [references/remotion-implementation.md](references/remotion-implementation.md).
9. Use `scripts/init_project.py` in auto mode. Initialize an empty target from `assets/remotion-template`, or integrate the reusable module into an existing Remotion project without overwriting unrelated files.
10. Implement the approved plan. Keep media names, timings, keywords, shot content, and coordinates in project-level configuration rather than the reusable template.
11. Perform lightweight validation only: validate the Skill, typecheck the project, and optionally render a few representative frames if needed to diagnose a concrete issue.
12. Start or reuse the Remotion preview server, provide the preview URL, and wait for user instructions.
13. Iterate on user revisions by updating the implementation and returning a new preview URL. Ask for approval first when feedback is unclear.
14. Render only after explicit user instruction. If no resolution is specified, ask whether the default 2K render is acceptable. If a resolution is specified, use Remotion's render command directly at that resolution.

Do not render the entire film, run deep tests, or create visual comparisons unless the user explicitly asks. A request to preview is not a request to render the final film.

## Preserve the core rules

- Let the speaker remain the primary image and graphics explain or amplify the spoken idea.
- Use chapter-level speaker moves. Do not move the speaker for every sentence.
- Put the main information opposite a left- or right-positioned speaker.
- For a centered speaker, plan deliberate crops, side stages, picture-in-picture, or temporary hiding before placing central graphics.
- Never cover the face, mouth, or upper body with important information for sustained periods.
- Advance information every 1–2 seconds and create a clear visual change every 2–4 seconds without repeating one UI pattern.
- Prefer transforms, opacity, masks, SVG path progress, and deterministic frame interpolation.
- Use Chinese for primary information when the source is Chinese; reserve English for supporting labels, names, and abbreviations.
- Preserve user changes in existing projects. Do not overwrite files unless the user has authorized the exact replacement.

## Use the bundled resources

- `scripts/probe_media.py VIDEO [--srt FILE]`: print media and subtitle facts as JSON.
- `scripts/init_project.py TARGET [--video FILE] [--srt FILE]`: initialize or integrate the template.
- `scripts/install_skill.py`: create the global `~/.codex/skills/zaki-video-director` symlink.
- `references/Remotion口播视频特效编排需求.md`: authoritative full creative requirements document. Replace this file wholesale when the creative standard changes.
- `assets/remotion-template/`: neutral horizontal/vertical starter, not a copy of the current video's shots.
