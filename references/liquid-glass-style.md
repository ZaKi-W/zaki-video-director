# Liquid Glass card-surface style

Read this file only when Gate 1 records `cardSurfaceStyle: liquid-glass` or the user explicitly asks to revise a card-native scene into Liquid Glass.

## Scope

Apply Liquid Glass to every card-native scene: `card-left`, `card-right`, `card-corner`, `card-hidden`, `card-split`, `graphic-grid`, `graphic-focus`, `graphic-split`, and `graphic-sequence`. Do not turn it into a new layout branch. Preserve the fixed grid, card bounds, semantic reading order, speaker size profile, crop, safe areas, and information density.

Do not force Liquid Glass onto `full-editorial`, `full-editorial-rest`, `full-clean`, or `graphic-full`. Those states keep their recorded full-screen presentation unless the plan separately specifies a compatible local treatment that does not violate their rules.

Record these project-level fields:

```md
- `cardSurfaceStyle`: `liquid-glass`
- `liquidGlassBackground`: one built-in preset ID
- `liquidGlassTone`: `light`
- Liquid Glass text and accent tokens: concrete values
```

Use one background preset as the film-wide default. Change it only at a chapter boundary with a recorded semantic reason. Do not rotate backgrounds shot by shot to manufacture variety.

## Built-in light background presets

- `aurora-light`: expressive cyan, violet, pink, and warm ambient fields over `#E9F4FF → #D9DDFF → #F9E9F2`. Use when a high-energy multicolor environment supports the subject; do not convert it into equal-width rainbow bands.
- `ice-light`: neutral ice blue using `#F7FBFE → #DCEAF4 → #C8D7E4`, with restrained `#6CCDFF` and `#8FB1D3` ambient fields. Prefer this for a clean technology-blogger default.
- `titanium-light`: neutral titanium using `#ECEEEB → #D4D7D6 → #AFB8BF`, with white and steel-blue environmental highlights. Prefer this for hardware, engineering, and Apple-industrial subjects.

Liquid Glass is light-only. Do not invent, select, recommend, or silently derive a dark Liquid Glass preset. When a user requests a dark direction, use `cardSurfaceStyle: standard` and design a separate non-Liquid-Glass dark system.

When the user accepts several backgrounds without choosing one, select from these three presets autonomously using source contrast, semantic tone, and readability. Record the selected ID in the plan. Default to `ice-light`; prefer `titanium-light` for hardware or industrial subjects, and use `aurora-light` only when its expressive multicolor atmosphere is justified.

## Required visual outcome

Liquid Glass must read as a bright premium editorial material, not as a website, SaaS dashboard, HUD, or set of tinted rectangles.

- Keep the environment visibly active behind and around the glass with two or more large restrained light fields. The glass must reveal environmental color variation instead of covering it with an opaque fill.
- Establish three depth levels: environment, one dominant information pane, and only the local support surfaces required by the current meaning. Do not give every label its own equal card.
- Give every card one written semantic responsibility. If a support card carries only one short label or number, shrink it to a compact grid cell, merge it into the main pane, or remove the card. Never stretch sparse content across a large lower panel.
- Preserve intentional breathing room, but distinguish it from abandoned layout. When a shy speaker becomes smaller, reassign the released rows or columns to the main semantic visual, a compact evidence card, or visible environment; do not retain an empty speaker footprint.
- Keep the final card envelope separated from the caption plate by at least `max(28px, 2.5% of canvas height)`. Card and subtitle edges must never touch or appear tangent.
- Highlight a card only when it is the current semantic focus. Do not assign one repeated tile a different color merely to make the frame less uniform; resolve or move the highlight when the spoken focus changes.
- Prefer a small number of large, calm panes with strong typography over nested grids of equally weighted tiles. Card-native does not mean dashboard-like.

## Material construction

Construct the effect from Remotion-safe 2D layers:

1. Render one deterministic environment background with large soft color fields. Keep it static or move it very slowly at chapter scale.
2. Render the glass card as a translucent light surface with a one-pixel high-contrast edge, one inset specular highlight, and a short soft shadow.
3. Use `backdropFilter: blur(...) saturate(...)` only inside card bounds. Keep blur moderate and avoid stacking multiple filtered descendants.
4. Keep the content layer opaque and high contrast above the glass. Glass never lowers the readable text opacity.
5. Let a restrained specular highlight respond to an actual card move or state change. Do not run perpetual shimmer, breathing glow, rainbow sweep, or random reflection.

At `1920 × 1080`, start with `24–38 px` backdrop blur, `1 px` light border, `32–42 px` major card radius, and `18–28 px` compact control radius. Scale from the output canvas and reduce blur when render performance or edge quality degrades.

Light glass starting tokens:

```ts
background: 'linear-gradient(145deg, rgba(255,255,255,.48), rgba(255,255,255,.20))'
border: '1px solid rgba(255,255,255,.62)'
boxShadow: '0 26px 70px rgba(62,72,120,.16), inset 0 1px 0 rgba(255,255,255,.92), inset 0 -1px 0 rgba(39,47,82,.10)'
color: '#101116'
```

Treat these as bounded defaults, not as a requirement to give every card identical opacity. The main card may be slightly denser than support cards, but the environment must remain perceptible and all settled text must stay legible.

## Speaker and content safety

- Keep the speaker video itself clear. Apply glass to the media-card frame, labels, and local chrome, not as a blur over the face or body.
- Preserve `speakerVisibilityPreference`, `speakerMediaSize`, final-canvas bounds, crop focus, and all shy-mode caps.
- Keep information-card text contrast at least as strong as the standard style. Use dark, opaque text on light glass.
- Do not let a bright background field sit directly behind small low-contrast text. Reposition the environmental field or increase only that card's surface density.
- Preserve the default no-accent-lines rule. Refraction, specular edges, and color fields do not authorize decorative lines, progress bars, or rainbow borders.
- Do not repeat identical glass cards with different copy as the scene's only source of variety. Meaning, composition, data behavior, and motion event still drive each shot.

## Implementation contract

Use the bundled `styles/liquid-glass.ts` tokens and the project props:

```ts
cardSurfaceStyle: 'liquid-glass'
liquidGlassBackground: 'ice-light'
```

The starter defaults to `cardSurfaceStyle: standard`. Change it only when Gate 1 selects Liquid Glass. Existing projects may port the bundled types and theme resolver without replacing their layout system.

Before preview handoff, inspect at least one representative Liquid Glass card-native frame. Confirm that the selected light preset matches the plan, text remains readable, the speaker is not blurred, glass stays inside card bounds, environmental light remains visible, no sparse oversized support card exists, released shy-speaker space is reassigned, semantic highlights are justified, the card envelope clears the caption plate, and the result does not look like generic website glassmorphism or an admin dashboard.
