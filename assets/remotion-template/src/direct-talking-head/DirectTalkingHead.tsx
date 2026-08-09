import {parseSrt, type Caption} from '@remotion/captions';
import React, {useCallback, useEffect, useState} from 'react';
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Sequence,
  staticFile,
  useDelayRender,
  useVideoConfig,
} from 'remotion';
import type {
  CardSurfaceStyle,
  EditorialSide,
  InputMode,
  LiquidGlassBackground,
  Orientation,
  SpeakerPosition,
  SpeakerVisibilityPreference,
  SubtitleOnlySceneTable,
  TalkingHeadSceneTable,
} from './core/scene-types';
import {speakerObjectPosition} from './media/SpeakerCrop';
import {SceneRenderer} from './scenes/SceneRenderer';

export type {
  CardSurfaceStyle,
  InputMode,
  LiquidGlassBackground,
  Orientation,
  SpeakerPosition,
  SpeakerVisibilityPreference,
} from './core/scene-types';

export type FullScreenMode = 'clean' | 'editorial';

type BaseProps = {
  inputMode: InputMode;
  captionsSrc: string;
  outputOrientation: Orientation;
  title: string;
  cardSurfaceStyle?: CardSurfaceStyle;
  liquidGlassBackground?: LiquidGlassBackground;
};

type TalkingHeadProps = BaseProps & {
  inputMode: 'talking-head';
  videoSrc: string;
  sourceSpeakerPosition: SpeakerPosition;
  speakerVisibilityPreference: SpeakerVisibilityPreference;
  fullScreenMode?: FullScreenMode;
  editorialSide?: EditorialSide;
  /** Recorded Gate 3 project-level scene data. Existing callers may omit it. */
  sceneTable?: TalkingHeadSceneTable;
};

type SubtitleOnlyProps = BaseProps & {
  inputMode: 'subtitle-only';
  videoSrc?: never;
  sourceSpeakerPosition?: never;
  speakerVisibilityPreference?: never;
  fullScreenMode?: never;
  editorialSide?: never;
  /** Recorded Gate 3 project-level scene data. Existing callers may omit it. */
  sceneTable?: SubtitleOnlySceneTable;
};

export type DirectTalkingHeadProps = TalkingHeadProps | SubtitleOnlyProps;

const DEFAULT_FPS = 30;
const END_PADDING_MS = 1000;

export const calculateDirectTalkingHeadMetadata: CalculateMetadataFunction<
  DirectTalkingHeadProps
> = async ({props, abortSignal}) => {
  const vertical = props.outputOrientation === 'vertical';
  const response = await fetch(staticFile(props.captionsSrc), {signal: abortSignal});
  if (!response.ok) {
    throw new Error(`Unable to load captions: ${props.captionsSrc}`);
  }
  const captions = parseSrt({input: await response.text()}).captions;
  if (captions.length === 0) {
    throw new Error(`SRT has no valid cues: ${props.captionsSrc}`);
  }
  const lastEndMs = Math.max(...captions.map((caption) => caption.endMs));
  return {
    width: vertical ? 1080 : 1920,
    height: vertical ? 1920 : 1080,
    fps: DEFAULT_FPS,
    durationInFrames: Math.max(
      1,
      Math.ceil(((lastEndMs + END_PADDING_MS) / 1000) * DEFAULT_FPS),
    ),
    props,
  };
};

const Captions: React.FC<{src: string; orientation: Orientation}> = ({
  src,
  orientation,
}) => {
  const [captions, setCaptions] = useState<Caption[] | null>(null);
  const {delayRender, continueRender, cancelRender} = useDelayRender();
  const [handle] = useState(() => delayRender('Loading captions'));
  const {fps} = useVideoConfig();

  const load = useCallback(async () => {
    try {
      const response = await fetch(staticFile(src));
      if (!response.ok) throw new Error(`Unable to load captions: ${src}`);
      setCaptions(parseSrt({input: await response.text()}).captions);
      continueRender(handle);
    } catch (error) {
      cancelRender(error);
    }
  }, [cancelRender, continueRender, handle, src]);

  useEffect(() => {
    load();
  }, [load]);

  if (!captions) return null;
  return (
    <AbsoluteFill style={{zIndex: 100}}>
      {captions.map((caption, index) => {
        const from = Math.round((caption.startMs / 1000) * fps);
        const durationInFrames = Math.max(
          1,
          Math.round(((caption.endMs - caption.startMs) / 1000) * fps),
        );
        return (
          <Sequence
            key={`${caption.startMs}-${index}`}
            from={from}
            durationInFrames={durationInFrames}
            premountFor={fps}
          >
            <AbsoluteFill
              style={{
                justifyContent: 'flex-end',
                alignItems: 'center',
                padding:
                  orientation === 'vertical'
                    ? '0 64px 150px'
                    : '0 80px 58px',
              }}
            >
              <div
                style={{
                  maxWidth: orientation === 'vertical' ? 920 : 1540,
                  padding: '12px 26px 15px',
                  borderRadius: 18,
                  background: 'rgba(18,20,24,.84)',
                  color: '#fffdf8',
                  fontFamily: 'Arial, "PingFang SC", sans-serif',
                  fontSize: orientation === 'vertical' ? 50 : 58,
                  fontWeight: 800,
                  lineHeight: 1.18,
                  textAlign: 'center',
                }}
              >
                {caption.text}
              </div>
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

const defaultTalkingHeadSceneTable = (
  title: string,
  durationInFrames: number,
  fullScreenMode: FullScreenMode,
): TalkingHeadSceneTable => ({
  inputMode: 'talking-head',
  activeVersions: {'example-intro': 1},
  versions: [
    {
      sceneId: 'example-intro',
      version: 1,
      parentVersion: null,
      from: 0,
      durationInFrames,
      stage: fullScreenMode === 'clean' ? 'full-clean' : 'full-editorial',
      content: {
        eyebrow: 'GATE 3 SCENE TABLE',
        kicker: '项目配置驱动的可替换示例',
        headline: title,
        supportingText: '将 Gate 3 镜头与 active version 写入 sceneTable。',
        items: ['稳定 sceneId', '显式 active version', '舞台按语义分发'],
        accent: '#42d4ff',
      },
      semantic: {
        spokenMeaning: 'Gate 3 导演方案通过项目级场景表驱动画面。',
        viewerFeeling: '清晰、可控',
        visualMetaphor: '一个稳定注册表把语义镜头分发到对应舞台。',
        minimalCopy: ['sceneId', 'active version', 'stage'],
        motionIntent: '让信息逐项建立，表达从计划到实现的确定性。',
        assetNeeds: 'none',
        creativeDirectionId: 'DIR-EXAMPLE',
        noveltyNote: 'Starter fallback only; replace it with the recorded Gate 3 scene.',
      },
      revisionType: 'structure',
      revisionNote: 'Initial starter fallback',
      compositionId: 'ExampleIntroV1',
      outputPath: 'out/scenes/example-intro/v1.mp4',
    },
  ],
});

const defaultSubtitleOnlySceneTable = (
  title: string,
  durationInFrames: number,
): SubtitleOnlySceneTable => ({
  inputMode: 'subtitle-only',
  activeVersions: {'example-intro': 1},
  versions: [
    {
      sceneId: 'example-intro',
      version: 1,
      parentVersion: null,
      from: 0,
      durationInFrames,
      stage: 'graphic-grid',
      content: {
        eyebrow: 'SUBTITLE-ONLY / SCENE TABLE',
        kicker: 'SRT timeline',
        headline: title,
        supportingText: '此模式只挂载图形舞台与字幕，不创建视频、音频或人物占位。',
        items: ['语义图形', '信息关系', '结论推进'],
        accent: '#5b72ff',
      },
      semantic: {
        spokenMeaning: '字幕时间线可以驱动完整的无人像语义图形舞台。',
        viewerFeeling: '完整、有节奏',
        visualMetaphor: '三个信息格从语义走向关系与结论。',
        minimalCopy: ['语义图形', '信息关系', '结论推进'],
        motionIntent: '按阅读顺序建立信息，表达结论推进。',
        assetNeeds: 'none',
        creativeDirectionId: 'DIR-EXAMPLE',
        noveltyNote: 'Starter fallback only; replace it with the recorded Gate 3 scene.',
      },
      revisionType: 'structure',
      revisionNote: 'Initial starter fallback',
      compositionId: 'ExampleGraphicIntroV1',
      outputPath: 'out/scenes/example-graphic-intro/v1.mp4',
    },
  ],
});

export const DirectTalkingHead: React.FC<DirectTalkingHeadProps> = (props) => {
  const {durationInFrames} = useVideoConfig();

  return (
    <AbsoluteFill style={{background: '#ece9e1', overflow: 'hidden'}}>
      {props.inputMode === 'talking-head' ? (
        <SceneRenderer
          inputMode="talking-head"
          orientation={props.outputOrientation}
          sceneTable={
            props.sceneTable ??
            defaultTalkingHeadSceneTable(
              props.title,
              durationInFrames,
              props.fullScreenMode ?? 'editorial',
            )
          }
          videoSrc={staticFile(props.videoSrc)}
          speakerObjectPosition={speakerObjectPosition(
            props.sourceSpeakerPosition,
          )}
          speakerVisibilityPreference={props.speakerVisibilityPreference}
          editorialSide={props.editorialSide ?? 'left'}
          cardSurfaceStyle={props.cardSurfaceStyle ?? 'standard'}
          liquidGlassBackground={props.liquidGlassBackground ?? 'ice-light'}
        />
      ) : (
        <SceneRenderer
          inputMode="subtitle-only"
          orientation={props.outputOrientation}
          sceneTable={
            props.sceneTable ??
            defaultSubtitleOnlySceneTable(props.title, durationInFrames)
          }
          cardSurfaceStyle={props.cardSurfaceStyle ?? 'standard'}
          liquidGlassBackground={props.liquidGlassBackground ?? 'ice-light'}
        />
      )}
      <Captions src={props.captionsSrc} orientation={props.outputOrientation} />
    </AbsoluteFill>
  );
};
