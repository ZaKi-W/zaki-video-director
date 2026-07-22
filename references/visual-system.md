# Visual and stage system

## Contents

- Direction selection
- Mandatory card-native stage
- Full-screen editorial stage
- Subtitle-only graphics stage
- Orientation profiles
- Speaker safety
- Mixed-background contrast
- Density and variety
- Motion language
- Editorial HUD baseline

## Direction selection

Choose visuals from meaning first:

- use concrete metaphors when an object, threshold, collision, transformation, or spatial relationship makes the idea instantly legible;
- use data storytelling for quantities, comparison, progress, systems, and verification;
- mix both when a metaphor can hand off into measurable evidence;
- use editorial HUD as the safe baseline, not as a mandatory skin.

Do not suppress clouds, stamps, doors, bubbles, icon arrays, or other concrete devices merely because they can be executed badly. Judge them by composition, material, motion, readability, and feasibility.

## Mandatory card-native stage

- Use a fixed card-native grid for every staged, non-full-screen shot. Do not offer or create a free-form staged-layout branch.
- Treat `left`, `right`, `corner`, `hidden`, and `split` as stage meanings that must resolve to explicit media and content cells in the grid, not as floating windows placed at arbitrary coordinates.
- Allow full-screen speaker shots at the frequency selected in intake. Card-native staging is mandatory whenever the shot is not full-screen; it does not prohibit the user from choosing a full-screen-heavy edit. Use `full-editorial` as the ordinary full-screen presentation, `full-editorial-rest` for an internal breath that preserves the rail, and `full-clean` only when the approved plan intentionally removes the rail.
- When the speaker is shy, recommend or use a smaller speaker media cell in staged shots where possible, but do not reduce full-screen frequency below the user's selected staging preference.

The speaker-specific rules above apply only to `talking-head`.

## Full-screen editorial stage (`talking-head` only)

- Keep the source video full frame and the speaker visually primary.
- Place the editorial build on the user-confirmed side. Recommend and default to left; never auto-select the emptier side or move the build opposite the speaker.
- Reserve the opposite side for future user-supplied material. Do not fill that reserve with ordinary editorial copy merely because no material is currently present.
- Declare the editorial information region, opposite material-reserve region, speaker protection region, and caption safe region before placing graphics. Keep readable layout in normal flow; any bounded absolute-positioned masks or decoration must remain inside the information region.
- Mount the side scrim and rail geometry once for a continuous editorial run. Ordinary effect changes replace only the scene header/content; they must not fade or unmount the scrim.
- Give every scene one fixed header slot and one clipped content viewport. Arrange major readable groups in normal-flow flex/grid rows or columns with explicit gaps; reserve absolute positioning for bounded masks, backgrounds, and decoration.
- Keep one dominant message, one supporting relation, and at most one result/action group readable at once. Put connectors in their own bounded slot and never let them cross text or cards.
- Make dense scene replacements mutually exclusive. Do not crossfade two complete readable groups in the same viewport.
- Use a stable header grammar—small English eyebrow, one short vertical marker, and concise Chinese kicker—while varying the main semantic composition, relationship, and movement by scene.
- Build information cumulatively. A scene can remain for one `8–20 second` argument when a semantic event still advances every `1–3 seconds`; the active event must still resolve or hand off within roughly `3–5 seconds`.
- Use semantic accents for active claims, contrasts, warnings, and conclusions. Do not reduce scene variety to the same title/chips/result stack with new copy.
- Follow [full-editorial-overlay.md](full-editorial-overlay.md) for geometry, contrast, overflow, timing, and preview checks.

## Subtitle-only graphics stage

- Use `graphic-grid`, `graphic-focus`, `graphic-split`, and `graphic-sequence` for regular scenes, with explicit mutually exclusive content and media cells.
- Use `graphic-full` only for a chapter opening, core conclusion, or another high-value emphasis. Do not repeat it as a large-text slideshow pattern.
- Replace the speaker cell with meaning-bearing typography, data, diagrams, deterministic SVG/mask animation, or user-supplied media. Never draw a speaker placeholder or missing-video frame.
- Keep the render silent. Do not add TTS, music, sound effects, or discovered stock imagery without user-supplied material or an explicit later request.
- Let chapter-level changes come from the semantic graphic system and the relationship among cells, not from repeated card swapping.

## Orientation profiles

Default horizontal output is `1920 × 1080`; default vertical output is `1080 × 1920`. Use project requirements when they specify another resolution.

Horizontal composition:

- in `talking-head`, reserve approximately 58–68% of the width for information cells when the speaker occupies a side media cell in the card-native grid;
- keep primary type roughly 80–180 px and captions roughly 52–60 px at 1080p;
- avoid treating a horizontal source as a narrow vertical crop.

Vertical composition:

- in `talking-head`, prefer upper/lower grid regions, a shoulder-side information column, or a deliberate small speaker media cell inside the card-native grid;
- in `subtitle-only`, use the full safe canvas for the graphic grid without reserving a vacant speaker column;
- keep primary type roughly 72–150 px and captions roughly 44–56 px at 1080 × 1920;
- reserve platform UI margins and avoid critical content at the extreme top, bottom, and right edge.

Scale values proportionally for other resolutions. Validate readability on the target canvas, not by copying horizontal coordinates.

## Speaker safety (`talking-head` only)

- In card-native stages, left speaker media cell → information cells primarily on the right.
- In card-native stages, right speaker media cell → information cells primarily on the left.
- Center speaker in a card-native or center-graphic scene → deliberately move, crop, shrink, or temporarily hide the speaker before occupying the center with information. In `full-editorial`, the speaker may remain centered because information stays on the confirmed side.
- Keep eyes, mouth, face contour, and meaningful gestures clear.
- Crop the source when making a side or corner media cell; do not merely shrink the entire frame with empty background.
- Direct fades are acceptable only when hiding or restoring the speaker for a center-stage visual. Positional changes require a crop, mask, split, push, fold, or other stage reconstruction.

## Mixed-background contrast (`talking-head` source shots)

- Preserve the source background in full-frame shots. Do not solve readability with bilateral black side bands, heavy vignettes, or broad dark gradients.
- Avoid settled mid-gray copy on light or mixed backgrounds. Fade transitions may pass through low opacity, but the readable state must use a clearly contrasting color.
- Prefer light or accent type with a tight dark stroke and short shadow, dark type on a content-sized light plate, or another local protection that follows the information bounds.
- In `full-editorial`, one full-height local side scrim may cover the declared information side and fade before the speaker. It must reach the bottom canvas edge, remain transparent enough to retain source detail, never become an opaque side bar, and remain visually continuous across internal effect changes. In other full-frame states, keep protection content-sized.
- A full dark information canvas is valid only after the speaker has been genuinely cropped into a side or corner stage, or temporarily removed for a center visual.
- Inspect at least one representative full-frame shot containing light or mixed background before preview handoff.

## Density and variety

- Add a small information advance every 1–2 seconds.
- Add a clear visual change every 2–4 seconds.
- Resolve, transform, cover, absorb, or hand off each active effect event within 3–5 seconds. A `full-editorial` scene container and its earlier evidence may persist while new events continue to change the argument.
- Vary the semantic device and motion logic, not merely the text inside the same panel.
- Keep speaker moves restrained; let information layers carry most of the rhythm.
- In `subtitle-only`, vary semantic graphics and grid relationships while keeping captions readable and the overall envelope stable.
- Use large type and clear hierarchy without artificially reducing information.

## Motion language

Organize each shot as `setup → intro → support → focus → resolve → handoff`.

- Use strong ease-out for entries and ease-in-out for state changes.
- Use linear interpolation for changing numbers while easing the container.
- Stagger related labels by 2–4 frames and digits by 1–2 frames.
- Prefer transform, opacity, clip paths, masks, and SVG stroke progress.
- Avoid sustained layout animation, large blur, heavy filters, bounce, elastic motion, random flight, and meaningless flashing.

## Editorial HUD baseline

When no stronger direction emerges, use a clean documentary-data system. In `talking-head`, video remains the primary layer and graphics act as analysis around the speaker. In `subtitle-only`, semantic graphics become the primary layer and must fill the composition deliberately rather than imitating a dashboard:

- use large numbers, strong typography, scanning, locking, comparison, compression, and state changes;
- use restrained lines and labels only when they encode information;
- avoid full-screen neon, decorative radar rings, particles, fake 3D devices, and generic dashboard grids.

For Chinese videos, use Chinese for conclusions, titles, steps, and explanations. Use English for secondary labels, state words, product names, and abbreviations.
