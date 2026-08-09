# Scene versioning

Use immutable scene versions when revising a recorded Gate 3 plan or implemented preview. The purpose is traceability and safe rollback, not side-by-side presentation. This mechanism follows the saved `planReviewMode` and never bypasses preview handoff or final-render authorization.

## Version record

Each versioned scene chain must expose all of these fields. Store `activeVersion` once on the chain's registry entry; store the other version-specific fields in immutable version records:

| Field | Rule |
| --- | --- |
| `sceneId` | Stable logical scene identifier shared by every version, such as `scene-ch02-claim03`. |
| `version` | Positive integer local to the `sceneId`; start at `1` and increment by one. |
| `parentVersion` | Version from which this revision was created; use `null` for version `1`. |
| `activeVersion` | Mutable registry pointer to the one version selected for the main timeline for this `sceneId`. Do not embed it in prior immutable version records. |
| `revisionType` | Controlled reason such as `copy`, `timing`, `style`, `motion`, `layout`, `asset`, `semantic`, or `structure`. |
| `revisionNote` | Concise explanation of what changed and why, including the user request or recorded plan decision. |
| `compositionId` | Stable Remotion composition/export identifier for this exact scene version. It must not collide with another version. |
| `outputPath` | Version-specific preview or render output path. Never reuse another version's output file. |

Use a registry shaped conceptually like this:

```ts
{
  sceneId: 'scene-ch02-claim03',
  activeVersion: 2,
  versions: [
    {
      sceneId: 'scene-ch02-claim03',
      version: 1,
      parentVersion: null,
      revisionType: 'structure',
      revisionNote: 'Initial Gate 3 scene',
      compositionId: 'SceneCh02Claim03V1',
      outputPath: 'out/scenes/scene-ch02-claim03/v1.mp4',
    },
    {
      sceneId: 'scene-ch02-claim03',
      version: 2,
      parentVersion: 1,
      revisionType: 'semantic',
      revisionNote: 'Replace transcript cards with an accumulating threshold metaphor',
      compositionId: 'SceneCh02Claim03V2',
      outputPath: 'out/scenes/scene-ch02-claim03/v2.mp4',
    },
  ],
}
```

The exact storage format may be TypeScript, JSON, or project configuration, but the fields and invariants remain the same.

## Immutable revision flow

1. Resolve the current `activeVersion` and retain its record and implementation unchanged.
2. Classify the request with `revisionType` and state the intended change in `revisionNote`.
3. Create the next version with the same `sceneId`, the current version as `parentVersion`, a unique `compositionId`, and a version-specific `outputPath`.
4. Copy or reference only the configuration and renderer pieces needed for the revision. Copy a scene renderer when structure or semantics genuinely diverge; for copy, timing, color, or token changes, prefer a new immutable configuration version that reuses the renderer.
5. Apply the saved `planReviewMode`: for `confirm-before-implementation`, save and present the revised plan, then wait for explicit approval before implementation; for `auto-continue`, proceed after the revised plan is saved. Do not implement while a blocker or unclear request remains unresolved.
6. Implement the new immutable version, run the appropriate lightweight checks, and only then update `activeVersion`. Return that active version through the normal preview gate. Retain every prior version for rollback and audit.

Never edit a prior version in place, renumber history, overwrite its output, or delete it as part of an ordinary revision. If a factual correction must invalidate a version, preserve its record and mark that fact in a later revision note.

## Main timeline resolution

The main timeline resolves exactly one version for each `sceneId`: the registry's `activeVersion`. Inactive versions may be addressable as standalone compositions for inspection, but they must not be mounted, crossfaded, or concatenated into the main film unless the recorded creative plan explicitly calls for a version-history narrative.

Do not generate a split screen, before/after sheet, contact sheet, diff render, or other visual comparison by default. Create visual comparison material only when the user explicitly requests it. Switching `activeVersion` and returning the ordinary preview is the default review path.

## Relationship to plan fields

A new scene version does not automatically imply a new `creativeDirectionId`. Keep the direction when the revision refines execution within the same semantic system; change it only when the recorded meaning or chapter-level visual grammar changes. Update the affected shot's semantic fields and novelty ledger whenever the revision changes `spokenMeaning`, `visualMetaphor`, `motionIntent`, or its relationship to nearby shots. Treat a change to `speakerMediaSize`, `speakerBoundsPct`, crop focus, or a size exception as a `layout` revision; preserve the earlier geometry in its prior immutable version.
