# Semantic visual direction

Use this reference after intake and SRT beat analysis, before selecting shot-level graphics. It extends the director's-plan workflow without replacing the authoritative creative requirements, Gates, input-mode rules, card-native system, or `full-editorial` constraints.

## Translate meaning, not subtitle wording

Treat the spoken line as evidence of an underlying idea. First identify the claim, relationship, change, conflict, process, quantity, or emotional turn; then choose a visual behavior that makes that meaning easier to grasp. A highlighted transcript, kinetic subtitle, or card containing the spoken sentence is not a complete visual direction.

On-screen copy should be the minimum required to understand the image without competing with the subtitle track. Preserve exact names, terms, numbers, states, and conclusions when they matter. Paraphrase or omit connective language that the viewer already hears.

Use this translation sequence for every semantic beat:

1. State what the speaker means without copying the subtitle.
2. Decide what the viewer should understand or feel at the end of the beat.
3. Choose a visual metaphor, data relationship, spatial model, or transformation that can express that change.
4. Identify the minimum readable copy and any supplied asset needed to keep it truthful.
5. Define motion by its communicative job: reveal causality, compare states, accumulate evidence, cross a threshold, compress complexity, or resolve tension.
6. Fit the idea into the selected mode and recorded stage state. Do not deform the card-native or `full-editorial` systems to rescue an incompatible concept.
7. Check the novelty ledger and state how the shot develops the established direction without mechanically repeating a nearby shot.

## Required shot fields

Every shot entry in the director's plan must contain:

| Field | Required content |
| --- | --- |
| `spokenMeaning` | One concise statement of the actual claim, relationship, turn, or action. Do not paste the subtitle. |
| `viewerFeeling` | The intended response, such as clarity, tension, confidence, urgency, surprise, or relief. |
| `visualMetaphor` | The meaning-bearing visual device or data/spatial relationship, including how it changes during the shot. |
| `minimalCopy` | Only indispensable labels, terms, numbers, or conclusions; use `none` when the image remains unambiguous. |
| `motionIntent` | The idea communicated by movement and handoff, rather than a list of animation APIs. |
| `assetNeeds` | Exact user-supplied media or data needed, or `none`. Never silently invent external imagery. |
| `creativeDirectionId` | The stable identifier for the chapter or semantic block's recorded visual grammar. |
| `noveltyNote` | The meaningful difference from nearby shots or the intentional continuation of an existing device. |

These fields complement the shot's time range, stage state, primary visual, timeline events, handoff, and mode-specific safety fields. They do not weaken subtitle readability or authorize graphics that are not deterministic and feasible in Remotion.

## Creative-direction blocks

Create a direction at the chapter or coherent semantic-block level. A direction should define:

- `creativeDirectionId` and the narrative job it serves;
- its core metaphor or evidence model;
- the concrete final palette and material behavior chosen by AI, constrained by any palette, brand color, light/dark preference, style reference, or color restriction the user volunteered;
- type hierarchy and icon/diagram language;
- motion grammar and preferred handoff behavior;
- mode-specific stage states and safety constraints;
- conditions that justify ending or changing the direction.

Keep the direction stable while the same argument develops. Start a new direction when the narrative job, semantic model, emotional register, evidence type, or chapter changes enough to require a different grammar. Do not change direction after a fixed number of shots, and never impose a “new style every five scenes” rule. A block may be short or long; semantic coherence, not scene count, determines its boundary.

Direction stability does not mean cloned layouts. Shots inside one block can progressively reveal, compare, transform, or resolve the same system. Conversely, surface changes such as new colors, card shapes, or transitions do not count as a new direction when the underlying visual argument has not changed.

## Novelty ledger

Maintain a compact ledger while drafting and revising the shot table. Track at least:

| Shot or range | `creativeDirectionId` | Metaphor/device | Composition/state | Motion/handoff | Reuse decision |
| --- | --- | --- | --- | --- | --- |
| Example | `DIR-01` | threshold opening | `graphic-focus` | mask reveal into split | establish device |

Before accepting a new shot, compare it with nearby entries and ask:

- Is the same metaphor being repeated without new information?
- Is the same grid relationship or title/card/result stack being reused only with different copy?
- Is the motion performing a new semantic job, or merely changing direction, easing, or decoration?
- Could an existing object transform or hand off instead of resetting into another panel?
- Is repetition intentional because the argument is accumulating, comparing, or resolving?

Record the answer in `noveltyNote` or the ledger's reuse decision. When repetition is necessary for comprehension, keep it and state what new evidence or state it carries. Do not chase novelty at the expense of consistency, speaker safety, readability, or the recorded stage vocabulary.

## Mode and system constraints

In `talking-head`, the speaker remains the primary image. The semantic device must fit the confirmed balance of `full-editorial`, `full-editorial-rest`, `full-clean`, and card-native speaker states. It must remain inside the confirmed information side and safety regions in `full-editorial`, and must not convert the reserve side into ordinary copy space.

In `subtitle-only`, the semantic graphic is the primary image. Use `graphic-grid`, `graphic-focus`, `graphic-split`, and `graphic-sequence` for ordinary scenes, with `graphic-full` reserved for high-value emphasis. Never add a speaker placeholder, fake media cell, or unauthorized sound/image asset.

In both modes, concrete metaphors, data storytelling, and editorial HUD are available only when they serve the spoken meaning. Named styles and presets remain optional surface systems subject to [visual-system.md](visual-system.md); they cannot supply the concept by themselves.
