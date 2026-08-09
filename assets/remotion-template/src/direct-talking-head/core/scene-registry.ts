import type {
  ProjectSceneTable,
  SubtitleOnlySceneTable,
  SubtitleOnlySceneVersion,
  TalkingHeadSceneTable,
  TalkingHeadSceneVersion,
} from './scene-types';

type SceneVersion = TalkingHeadSceneVersion | SubtitleOnlySceneVersion;

const assertVersion = (scene: SceneVersion) => {
  if (!scene.sceneId.trim()) {
    throw new Error('Scene versions require a non-empty sceneId.');
  }
  if (!Number.isInteger(scene.version) || scene.version < 1) {
    throw new Error(`${scene.sceneId} has an invalid version: ${scene.version}`);
  }
  if (!Number.isInteger(scene.from) || scene.from < 0) {
    throw new Error(`${scene.sceneId} v${scene.version} has an invalid from frame.`);
  }
  if (!Number.isInteger(scene.durationInFrames) || scene.durationInFrames < 1) {
    throw new Error(
      `${scene.sceneId} v${scene.version} has an invalid durationInFrames.`,
    );
  }
  if (scene.version === 1 && scene.parentVersion !== null) {
    throw new Error(`${scene.sceneId} v1 must have parentVersion=null.`);
  }
  if (
    scene.version > 1 &&
    (!Number.isInteger(scene.parentVersion) ||
      scene.parentVersion === null ||
      scene.parentVersion < 1 ||
      scene.parentVersion >= scene.version)
  ) {
    throw new Error(`${scene.sceneId} v${scene.version} has an invalid parentVersion.`);
  }
  if (!scene.compositionId.trim() || !scene.outputPath.trim()) {
    throw new Error(
      `${scene.sceneId} v${scene.version} requires compositionId and outputPath.`,
    );
  }
  if (
    'speakerMediaSize' in scene &&
    scene.speakerMediaSize !== undefined &&
    scene.speakerMediaSize !== 'standard' &&
    scene.speakerMediaSize !== 'compact'
  ) {
    throw new Error(
      `${scene.sceneId} v${scene.version} has an invalid speakerMediaSize.`,
    );
  }
  if ('speakerBoundsPct' in scene && scene.speakerBoundsPct !== undefined) {
    const {x, y, width, height} = scene.speakerBoundsPct;
    if (
      ![x, y, width, height].every(Number.isFinite) ||
      x < 0 ||
      y < 0 ||
      width <= 0 ||
      height <= 0 ||
      x + width > 100 ||
      y + height > 100
    ) {
      throw new Error(
        `${scene.sceneId} v${scene.version} has invalid speakerBoundsPct.`,
      );
    }
  }
  if (
    'speakerAreaPct' in scene &&
    scene.speakerAreaPct !== undefined &&
    (!Number.isFinite(scene.speakerAreaPct) ||
      scene.speakerAreaPct <= 0 ||
      scene.speakerAreaPct > 100)
  ) {
    throw new Error(`${scene.sceneId} v${scene.version} has invalid speakerAreaPct.`);
  }
  if (
    'speakerCropFocus' in scene &&
    scene.speakerCropFocus !== undefined &&
    scene.speakerCropFocus !== 'face' &&
    scene.speakerCropFocus !== 'head-and-shoulders' &&
    scene.speakerCropFocus !== 'gesture' &&
    scene.speakerCropFocus !== 'object'
  ) {
    throw new Error(
      `${scene.sceneId} v${scene.version} has invalid speakerCropFocus.`,
    );
  }
};

const resolveVersions = <TScene extends SceneVersion>(
  versions: readonly TScene[],
  activeVersions: Readonly<Record<string, number>>,
): TScene[] => {
  const bySceneId = new Map<string, Map<number, TScene>>();
  const compositionIds = new Set<string>();
  const outputPaths = new Set<string>();

  for (const scene of versions) {
    assertVersion(scene);
    const sceneVersions = bySceneId.get(scene.sceneId) ?? new Map<number, TScene>();
    if (sceneVersions.has(scene.version)) {
      throw new Error(`Duplicate scene version: ${scene.sceneId} v${scene.version}`);
    }
    if (compositionIds.has(scene.compositionId)) {
      throw new Error(`Duplicate compositionId: ${scene.compositionId}`);
    }
    if (outputPaths.has(scene.outputPath)) {
      throw new Error(`Duplicate outputPath: ${scene.outputPath}`);
    }
    compositionIds.add(scene.compositionId);
    outputPaths.add(scene.outputPath);
    sceneVersions.set(scene.version, scene);
    bySceneId.set(scene.sceneId, sceneVersions);
  }

  for (const [sceneId, sceneVersions] of bySceneId) {
    for (const scene of sceneVersions.values()) {
      if (
        scene.parentVersion !== null &&
        !sceneVersions.has(scene.parentVersion)
      ) {
        throw new Error(
          `Parent version not found: ${sceneId} v${scene.parentVersion}`,
        );
      }
    }
  }

  for (const sceneId of Object.keys(activeVersions)) {
    if (!bySceneId.has(sceneId)) {
      throw new Error(`Active-version pointer has no scene: ${sceneId}`);
    }
  }

  return [...bySceneId.entries()]
    .map(([sceneId, sceneVersions]) => {
      const requested = activeVersions[sceneId];
      if (requested === undefined) {
        throw new Error(`Missing active-version pointer: ${sceneId}`);
      }
      const activeScene = sceneVersions.get(requested);
      if (!activeScene) {
        throw new Error(`Active version not found: ${sceneId} v${requested}`);
      }
      return activeScene;
    })
    .sort((a, b) => a.from - b.from || a.sceneId.localeCompare(b.sceneId));
};

export function resolveSceneTable(
  table: TalkingHeadSceneTable,
): TalkingHeadSceneVersion[];
export function resolveSceneTable(
  table: SubtitleOnlySceneTable,
): SubtitleOnlySceneVersion[];
export function resolveSceneTable(table: ProjectSceneTable): SceneVersion[] {
  return resolveVersions<SceneVersion>(table.versions, table.activeVersions);
}
