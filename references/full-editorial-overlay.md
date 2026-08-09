# Full-screen Editorial Overlay

Use this reference for `talking-head` shots whose stage state is `full-editorial`. It records the presentation proven by the reference implementation: the source video remains full frame, the speaker remains visually primary, and a persistent side information region builds semantic graphics cumulatively.

This is the default presentation for ordinary full-screen talking-head shots. During one continuous editorial run, keep the side rail and scrim mounted while effect content changes. Use `full-editorial-rest` for an internal breathing beat that clears or reduces the active content but preserves the rail. Use `full-clean` only for an explicitly planned true opener, closer, emotional beat, clean chapter bridge, or source performance that should remove the editorial rail altogether.

## What this mode is

`full-editorial` is one full-frame stage with five declared regions:

1. **source region** — the original video fills the canvas;
2. **speaker protection region** — face, mouth, contour, upper body, and meaningful gestures remain unobstructed;
3. **editorial information region** — the user-confirmed side carries the current semantic build;
4. **material-reserve region** — the opposite side remains available for future user-supplied material;
5. **caption safe region** — captions remain above all scene graphics and never collide with the editorial build.

The material-reserve region may remain empty or later receive user-supplied material when it does not conflict with the speaker. Do not invent stock imagery or reuse the empty reserve for ordinary editorial copy.

The mode is outside the card-native grid. This exception does not authorize a second unrestricted layout system: the information region itself must be recorded in the director's plan, and its readable content must occupy reserved flex/grid slots. Use absolute positioning only for the rail, background protection, masks, connectors inside their own slot, and other non-colliding decoration—not as the primary layout method for multiple readable groups.

## Persistent rail lifecycle

Treat the editorial rail as composition- or chapter-level stage chrome, not as part of an individual effect scene:

- mount one `FullEditorialStage` outside all effect-content `Sequence` components for the continuous `full-editorial` run;
- keep its full-height scrim, side geometry, and opacity unchanged at ordinary effect boundaries;
- mount only `FullEditorialScene` content inside shot-level sequences;
- make effect intervals contiguous, or render an explicit `full-editorial-rest` scene inside the persistent stage when the argument needs a breath;
- never create an empty timeline gap that unmounts the stage, and never put `FullEditorialStage` inside every shot component;
- remove the rail only when the recorded Gate 3 plan explicitly enters `full-clean`, a card-native stage, or the final whole-stage exit.

The black protection layer must therefore not blink, fade, or expose the source background when one left-side effect hands off to the next. Only the header and semantic content are replaceable at a normal boundary.

## Choosing the side

- Ask the user to choose left or right whenever the confirmed staging preference contains full-screen shots.
- Recommend left because it preserves the right side for future user-supplied material.
- If the user skips or gives no preference, use left.
- Record the opposite side as the material-reserve region. Leave it available even when no material is currently supplied.
- Never infer or change the editorial side from speaker position, negative space, source background, color direction, or scene semantics.
- If the confirmed side cannot remain clear of the speaker or gestures, reduce or reshape content inside that side, use `full-clean`, or use a card-native staged state. Do not silently move the editorial build to the reserve side.

Record numeric information, reserve, speaker-protection, and caption bounds for cross-orientation work and whenever the source framing is tight. Do not infer safety from the first frame alone when the speaker gestures or moves.

## Presentation grammar

The stable brand grammar may repeat across `full-editorial` scenes:

- a small English eyebrow;
- one short vertical accent marker beside the header;
- a concise Chinese kicker;
- large Chinese semantic typography;
- a small restrained palette of semantic accents;
- tight chips, counters, strike-throughs, lists, paths, and result states when the spoken meaning calls for them.

The header grammar can repeat because it provides continuity. The main composition cannot simply repeat with different copy: each scene still needs a different information relation, reading order, or motion event.

The short vertical header marker is a deliberate exception to the default ban on decorative lines. It may appear once in the header and must remain short. Generic underlines, slashes, progress bars, and colored strokes remain prohibited unless they encode a real relationship or measurement.

## Collision-proof content layout

Every `FullEditorialScene` must provide one clipped content viewport below a fixed header slot. Inside that viewport:

- use normal-flow `flex` or `grid` layout with explicit `gap`, row/column tracks, and reserved slots;
- keep one dominant message, one supporting visual relation, and at most one result/action group readable at the same time;
- give arrows, paths, and connectors a dedicated row or SVG viewport whose bounds cannot cross text, labels, or cards;
- do not independently assign `top` coordinates to a stack of major text groups;
- do not use `overflow: hidden` to conceal an unresolved collision or unexpected text wrapping;
- cap the stable readable hierarchy at three text layers, excluding the small eyebrow and captions.

When replacing one dense readable group with another, make the groups mutually exclusive. Prefer a mask replacement, a single shared-slot content swap, or a two-phase exit-then-entry. A crossfade is allowed only for the same semantic object in the same slot; it must not leave two complete readable groups visible together. If a transition briefly exposes both states, keep that interval to no more than four frames and verify that no glyphs, plates, or connectors overlap.

## Timing model

Treat the editorial scene as a cumulative container, not one frozen effect:

- the scene container may remain for roughly `8–20 seconds` when one argument is still developing;
- introduce, alter, strike, count, connect, or resolve one semantic element every `1–3 seconds`;
- create a clear visual change at least every `2–4 seconds`;
- each individual element event should resolve, transform, or hand off within roughly `3–5 seconds`;
- hold the completed argument for about `1–2 seconds`, then clear or transform the group at a semantic boundary.

Do not interpret the `3–5 second` rule as requiring the entire side overlay to disappear. A stable header and earlier evidence may persist while the active element changes.

## Contrast scrim

A local side scrim is allowed in `full-editorial` because it defines an information region rather than squeezing the source into a black center strip.

- It must cover the full canvas height (`height: '100%'` or equivalent), including behind the lower part of the editorial region. Never leave a visible uncovered strip at the bottom.
- It should be darkest at the outer edge and fade toward the speaker before reaching the face or body.
- Size it to the information region plus a short fade, not to both sides of the frame.
- Preserve visible source detail beneath or beyond the scrim. Avoid an opaque black bar, bilateral side bars, or a heavy full-frame vignette.
- Stable text still needs strong text shadow, stroke, plate, or another local protection when the source remains complex.

The goal is a readable editorial rail that still feels embedded in the original shot.

## Typography and overflow

- Chinese carries the main conclusion; English remains an eyebrow, state word, name, or abbreviation.
- Use large, compressed phrases rather than subtitle-length paragraphs.
- Give every hero line an explicit width and deliberate wrapping policy.
- For phrases that must remain on one line, use `whiteSpace: 'nowrap'` and verify that the measured width fits the information region.
- Do not solve overflow by clipping. Reduce copy, choose a smaller semantic line break, or adjust the shot-specific font size.
- Keep the complete editorial build above the caption safe region.

## Motion

Build the argument cumulatively with deterministic frame animation:

- strong ease-out translation plus opacity for entrances;
- masks or clip paths for deliberate reveals;
- width or scale progress for semantic strike-throughs and measured relations;
- linear interpolation for changing numbers while the surrounding container eases;
- small stagger among related words or chips.

Avoid bouncing every item, applying the same slide-in to every line, moving the speaker for each cue, or clearing the entire region between every subtitle.

## Director's plan fields

For each `full-editorial` shot, record:

```md
- Stage state: full-editorial
- Editorial side: left / right (confirmed by user; default left)
- Editorial region: x1–x2, y1–y2
- Material-reserve side and region: opposite side, x1–x2, y1–y2
- Speaker protection region: x1–x2, y1–y2
- Caption safe region: x1–x2, y1–y2
- Header: eyebrow / Chinese kicker / accent color
- Timeline events:
  - 00:00.0 header enters
  - 00:01.2 claim enters
  - 00:03.0 evidence or contrast changes
  - 00:05.4 result resolves
  - 00:07.0 group hands off
- Overflow-sensitive lines: copy, width, wrapping policy
- Exit or handoff: clear / transform / inherit into next scene
- Rail lifecycle: inherit persistent rail / enter full-clean / enter card stage / final exit
```

## Remotion starter

The bundled template implements this mode in `src/direct-talking-head/FullEditorialStage.tsx`:

- `FullEditorialStage` owns only the persistent full-height side scrim and confirmed information-side geometry; mount it once outside shot sequences;
- `FullEditorialScene` owns the replaceable header and one clipped content viewport; mount it inside each shot sequence;
- shot-specific scene renderers supply `FullEditorialScene` children and their own semantic timing using normal-flow slots;
- `ExampleFullEditorial` demonstrates cumulative entry only and must be replaced by the recorded Gate 3 scene table;
- `fullScreenMode: 'editorial'` is the talking-head default; `editorialSide` defaults to `'left'` and changes only from the user's explicit choice. Set the mode to `'clean'` only when the plan explicitly calls for `full-clean`.

Keep related helpers local to a scene file when possible. Extract a reusable primitive only after two or more recorded scenes genuinely share behavior. Do not build a separate component for every business noun or every line of copy.

## Preview checks

Before handing off the preview, check only the relevant representative moments:

1. the beginning of a build;
2. the densest completed build;
3. the frame immediately before, at, and after each effect-scene boundary;
4. the end of the final full-editorial scene;
5. one light or mixed-background frame.

Confirm that the scrim reaches the bottom edge and its opacity does not change at internal boundaries; captions do not collide; hero copy does not wrap unexpectedly; no old readable group remains under the next one; connectors stay inside their slots; and the speaker protection region remains clear.
