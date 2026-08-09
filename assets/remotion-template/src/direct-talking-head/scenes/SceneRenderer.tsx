import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {resolveSceneTable} from '../core/scene-registry';
import type {
  CardSurfaceStyle,
  EditorialSide,
  LiquidGlassBackground,
  Orientation,
  SpeakerVisibilityPreference,
  SubtitleOnlySceneTable,
  TalkingHeadSceneTable,
  TalkingHeadSceneVersion,
} from '../core/scene-types';
import {FullEditorialScene, FullEditorialStage} from '../FullEditorialStage';
import {SpeakerCrop} from '../media/SpeakerCrop';
import {CardNativeStage} from '../stages/CardNativeStage';
import {GraphicStage} from '../stages/GraphicStage';

type TalkingHeadSceneRendererProps = {
  inputMode: 'talking-head';
  orientation: Orientation;
  sceneTable: TalkingHeadSceneTable;
  videoSrc: string;
  speakerObjectPosition: string;
  speakerVisibilityPreference: SpeakerVisibilityPreference;
  editorialSide: EditorialSide;
  cardSurfaceStyle: CardSurfaceStyle;
  liquidGlassBackground: LiquidGlassBackground;
};

type SubtitleOnlySceneRendererProps = {
  inputMode: 'subtitle-only';
  orientation: Orientation;
  sceneTable: SubtitleOnlySceneTable;
  cardSurfaceStyle: CardSurfaceStyle;
  liquidGlassBackground: LiquidGlassBackground;
};

export type SceneRendererProps =
  | TalkingHeadSceneRendererProps
  | SubtitleOnlySceneRendererProps;

const isEditorialScene = (scene: TalkingHeadSceneVersion) =>
  scene.stage === 'full-editorial' || scene.stage === 'full-editorial-rest';

const isCardScene = (scene: TalkingHeadSceneVersion) =>
  scene.stage === 'card-left' ||
  scene.stage === 'card-right' ||
  scene.stage === 'card-corner' ||
  scene.stage === 'card-hidden' ||
  scene.stage === 'card-split';

type EditorialRun = {
  from: number;
  end: number;
  scenes: TalkingHeadSceneVersion[];
};

const collectEditorialRuns = (
  scenes: readonly TalkingHeadSceneVersion[],
): EditorialRun[] => {
  const runs: EditorialRun[] = [];
  let current: EditorialRun | undefined;

  for (const scene of scenes) {
    if (!isEditorialScene(scene)) {
      current = undefined;
      continue;
    }

    const sceneEnd = scene.from + scene.durationInFrames;
    if (!current || scene.from > current.end) {
      current = {from: scene.from, end: sceneEnd, scenes: [scene]};
      runs.push(current);
      continue;
    }

    current.scenes.push(scene);
    current.end = Math.max(current.end, sceneEnd);
  }

  return runs;
};

const EditorialContent: React.FC<{
  orientation: Orientation;
  scene: TalkingHeadSceneVersion;
}> = ({orientation, scene}) => {
  const vertical = orientation === 'vertical';
  const {content} = scene;
  const accent = content.accent ?? '#42d4ff';

  return (
    <FullEditorialScene
      orientation={orientation}
      accent={accent}
      eyebrow={content.eyebrow ?? 'EDITORIAL'}
      kicker={content.kicker ?? content.supportingText ?? '语义信息持续推进'}
    >
      <div
        style={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: vertical ? 26 : 20,
        }}
      >
        <div>
          <div
            style={{
              color: '#fff',
              fontSize: vertical ? 67 : 58,
              fontWeight: 900,
              lineHeight: 1.05,
              textShadow: '0 3px 12px rgba(0,0,0,.76)',
            }}
          >
            {content.headline}
          </div>
          {content.supportingText ? (
            <div
              style={{
                marginTop: vertical ? 25 : 20,
                color: '#e1e6eb',
                fontSize: vertical ? 31 : 28,
                fontWeight: 680,
                lineHeight: 1.28,
                textShadow: '0 2px 10px rgba(0,0,0,.75)',
              }}
            >
              {content.supportingText}
            </div>
          ) : null}
        </div>

        {content.items?.length ? (
          <div style={{display: 'grid', width: '100%', gap: 11}}>
            {content.items.slice(0, 4).map((item, index) => (
              <div
                key={`${item}-${index}`}
                style={{
                  padding: vertical ? '16px 19px' : '13px 17px',
                  borderRadius: 13,
                  background: index === content.items!.length - 1 ? accent : 'rgba(5,10,14,.72)',
                  color: index === content.items!.length - 1 ? '#071015' : '#fff',
                  fontSize: vertical ? 31 : 27,
                  fontWeight: 820,
                  lineHeight: 1.12,
                }}
              >
                {item}
              </div>
            ))}
          </div>
        ) : content.metric ? (
          <div
            style={{
              color: accent,
              fontSize: vertical ? 98 : 86,
              fontWeight: 920,
              lineHeight: 0.95,
              textShadow: '0 4px 18px rgba(0,0,0,.78)',
            }}
          >
            {content.metric}
          </div>
        ) : null}
      </div>
    </FullEditorialScene>
  );
};

const TalkingHeadScenes: React.FC<TalkingHeadSceneRendererProps> = ({
  orientation,
  sceneTable,
  videoSrc,
  speakerObjectPosition,
  speakerVisibilityPreference,
  editorialSide,
  cardSurfaceStyle,
  liquidGlassBackground,
}) => {
  const scenes = resolveSceneTable(sceneTable);
  const runs = collectEditorialRuns(scenes);

  return (
    <AbsoluteFill>
      <SpeakerCrop src={videoSrc} objectPosition={speakerObjectPosition} />

      {runs.map((run) => (
        <Sequence
          key={`editorial-run-${run.from}`}
          from={run.from}
          durationInFrames={run.end - run.from}
          premountFor={30}
        >
          <FullEditorialStage orientation={orientation} side={editorialSide}>
            {run.scenes.map((scene) => (
              <Sequence
                key={`${scene.sceneId}-v${scene.version}`}
                from={scene.from - run.from}
                durationInFrames={scene.durationInFrames}
                premountFor={30}
              >
                {scene.stage === 'full-editorial' ? (
                  <EditorialContent orientation={orientation} scene={scene} />
                ) : null}
              </Sequence>
            ))}
          </FullEditorialStage>
        </Sequence>
      ))}

      {scenes.filter(isCardScene).map((scene) => (
        <Sequence
          key={`${scene.sceneId}-v${scene.version}`}
          from={scene.from}
          durationInFrames={scene.durationInFrames}
          premountFor={30}
        >
          <CardNativeStage
            orientation={orientation}
            scene={scene}
            videoSrc={videoSrc}
            objectPosition={speakerObjectPosition}
            speakerVisibilityPreference={speakerVisibilityPreference}
            cardSurfaceStyle={cardSurfaceStyle}
            liquidGlassBackground={liquidGlassBackground}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const SubtitleOnlyScenes: React.FC<SubtitleOnlySceneRendererProps> = ({
  orientation,
  sceneTable,
  cardSurfaceStyle,
  liquidGlassBackground,
}) => {
  const scenes = resolveSceneTable(sceneTable);

  return (
    <AbsoluteFill style={{background: '#ece9e1'}}>
      {scenes.map((scene) => (
        <Sequence
          key={`${scene.sceneId}-v${scene.version}`}
          from={scene.from}
          durationInFrames={scene.durationInFrames}
          premountFor={30}
        >
          <GraphicStage
            orientation={orientation}
            scene={scene}
            cardSurfaceStyle={cardSurfaceStyle}
            liquidGlassBackground={liquidGlassBackground}
          />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const SceneRenderer: React.FC<SceneRendererProps> = (props) => {
  if (props.inputMode === 'talking-head') {
    return <TalkingHeadScenes {...props} />;
  }
  return <SubtitleOnlyScenes {...props} />;
};
