export type Orientation = 'horizontal' | 'vertical';
export type SpeakerPosition = 'left' | 'right' | 'center';
export type SpeakerVisibilityPreference = 'normal' | 'shy';
export type SpeakerMediaSize = 'standard' | 'compact';
export type SpeakerBoundsPct = {
  x: number;
  y: number;
  width: number;
  height: number;
};
export type SpeakerCropFocus = 'face' | 'head-and-shoulders' | 'gesture' | 'object';
export type InputMode = 'talking-head' | 'subtitle-only';
export type EditorialSide = 'left' | 'right';
export type CardSurfaceStyle = 'standard' | 'liquid-glass';
export type LiquidGlassBackground =
  | 'aurora-light'
  | 'ice-light'
  | 'titanium-light';

export type TalkingHeadStage =
  | 'full-editorial'
  | 'full-editorial-rest'
  | 'full-clean'
  | 'card-left'
  | 'card-right'
  | 'card-corner'
  | 'card-hidden'
  | 'card-split';

export type GraphicStageState =
  | 'graphic-grid'
  | 'graphic-focus'
  | 'graphic-split'
  | 'graphic-sequence'
  | 'graphic-full';

export type SceneContent = {
  eyebrow?: string;
  kicker?: string;
  headline: string;
  supportingText?: string;
  items?: readonly string[];
  metric?: string;
  accent?: string;
};

export type SceneSemanticIntent = {
  spokenMeaning: string;
  viewerFeeling: string;
  visualMetaphor: string;
  minimalCopy: readonly string[] | 'none';
  motionIntent: string;
  assetNeeds: readonly string[] | 'none';
  creativeDirectionId: string;
  noveltyNote: string;
};

export type SceneRevisionType =
  | 'copy'
  | 'timing'
  | 'style'
  | 'motion'
  | 'layout'
  | 'asset'
  | 'semantic'
  | 'structure';

type SceneVersionBase<TStage extends string> = {
  /** Stable identifier shared by every revision of the same scene. */
  sceneId: string;
  /** Positive, monotonically increasing revision number. */
  version: number;
  /** Null only for version 1; later versions point to an existing parent. */
  parentVersion: number | null;
  from: number;
  durationInFrames: number;
  stage: TStage;
  content: SceneContent;
  semantic: SceneSemanticIntent;
  revisionType: SceneRevisionType;
  revisionNote: string;
  /** Unique identifier reserved for previewing or exporting this exact version. */
  compositionId: string;
  /** Version-specific output; never share it with another version. */
  outputPath: string;
};

export type TalkingHeadSceneVersion = SceneVersionBase<TalkingHeadStage> & {
  /** Optional per-scene crop adjustment; defaults to the source speaker position. */
  speakerObjectPosition?: string;
  /** Defaults to compact when the project-level visibility preference is shy. */
  speakerMediaSize?: SpeakerMediaSize;
  /** Final-canvas percentages recorded by the director's plan. */
  speakerBoundsPct?: SpeakerBoundsPct;
  speakerAreaPct?: number;
  speakerCropFocus?: SpeakerCropFocus;
  /** Required when a shy project deliberately overrides one scene back to standard. */
  speakerSizeException?: string;
};

export type SubtitleOnlySceneVersion = SceneVersionBase<GraphicStageState>;

export type TalkingHeadSceneTable = {
  inputMode: 'talking-head';
  versions: readonly TalkingHeadSceneVersion[];
  /** Explicit mutable registry pointers; the main timeline renders only these versions. */
  activeVersions: Readonly<Record<string, number>>;
};

export type SubtitleOnlySceneTable = {
  inputMode: 'subtitle-only';
  versions: readonly SubtitleOnlySceneVersion[];
  /** Explicit mutable registry pointers; the main timeline renders only these versions. */
  activeVersions: Readonly<Record<string, number>>;
};

export type ProjectSceneTable =
  | TalkingHeadSceneTable
  | SubtitleOnlySceneTable;
