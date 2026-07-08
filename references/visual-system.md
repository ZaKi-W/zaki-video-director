# Visual and stage system

## Contents

- Direction selection
- Orientation profiles
- Speaker safety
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

## Orientation profiles

Default horizontal output is `1920 × 1080`; default vertical output is `1080 × 1920`. Use project requirements when they specify another resolution.

Horizontal composition:

- reserve approximately 58–68% of the width for information when the speaker is in a side stage;
- keep primary type roughly 80–180 px and captions roughly 52–60 px at 1080p;
- avoid treating a horizontal source as a narrow vertical crop.

Vertical composition:

- prefer upper/lower staging, a shoulder-side information column, or a deliberate picture-in-picture stage;
- keep primary type roughly 72–150 px and captions roughly 44–56 px at 1080 × 1920;
- reserve platform UI margins and avoid critical content at the extreme top, bottom, and right edge.

Scale values proportionally for other resolutions. Validate readability on the target canvas, not by copying horizontal coordinates.

## Speaker safety

- Left speaker → information primarily on the right.
- Right speaker → information primarily on the left.
- Center speaker → deliberately move, crop, shrink, or temporarily hide the speaker before occupying the center.
- Keep eyes, mouth, face contour, and meaningful gestures clear.
- Crop the source when making a side or corner window; do not merely shrink the entire frame with empty background.
- Direct fades are acceptable only when hiding or restoring the speaker for a center-stage visual. Positional changes require a crop, mask, split, push, fold, or other stage reconstruction.

## Density and variety

- Add a small information advance every 1–2 seconds.
- Add a clear visual change every 2–4 seconds.
- Resolve, transform, cover, absorb, or hand off an effect within 3–5 seconds.
- Vary the semantic device and motion logic, not merely the text inside the same panel.
- Keep speaker moves restrained; let information layers carry most of the rhythm.
- Use large type and clear hierarchy without artificially reducing information.

## Motion language

Organize each shot as `setup → intro → support → focus → resolve → handoff`.

- Use strong ease-out for entries and ease-in-out for state changes.
- Use linear interpolation for changing numbers while easing the container.
- Stagger related labels by 2–4 frames and digits by 1–2 frames.
- Prefer transform, opacity, clip paths, masks, and SVG stroke progress.
- Avoid sustained layout animation, large blur, heavy filters, bounce, elastic motion, random flight, and meaningless flashing.

## Editorial HUD baseline

When no stronger direction emerges, use a clean documentary-data system:

- video remains the primary layer;
- graphics act as an analysis layer around the speaker;
- use large numbers, strong typography, scanning, locking, comparison, compression, and state changes;
- use restrained lines and labels only when they encode information;
- avoid full-screen neon, decorative radar rings, particles, fake 3D devices, and generic dashboard grids.

For Chinese videos, use Chinese for conclusions, titles, steps, and explanations. Use English for secondary labels, state words, product names, and abbreviations.

