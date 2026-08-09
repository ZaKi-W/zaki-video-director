import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import type {
  CardSurfaceStyle,
  LiquidGlassBackground,
  Orientation,
  SpeakerMediaSize,
  SpeakerVisibilityPreference,
  TalkingHeadSceneVersion,
} from '../core/scene-types';
import {SpeakerCrop} from '../media/SpeakerCrop';
import {resolveCardSurfaceTheme} from '../styles/liquid-glass';

export type CardNativeStageProps = {
  orientation: Orientation;
  scene: TalkingHeadSceneVersion;
  videoSrc: string;
  objectPosition: string;
  speakerVisibilityPreference: SpeakerVisibilityPreference;
  cardSurfaceStyle: CardSurfaceStyle;
  liquidGlassBackground: LiquidGlassBackground;
};

const enter = (frame: number, delay = 0) =>
  interpolate(frame, [delay, delay + 18], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

type CardLayout = {
  speaker?: React.CSSProperties;
  main: React.CSSProperties;
  support?: React.CSSProperties;
};

const assertShySpeakerContract = (
  scene: TalkingHeadSceneVersion,
  vertical: boolean,
  speakerMediaSize: SpeakerMediaSize,
) => {
  if (scene.stage === 'card-hidden') return;
  const bounds = scene.speakerBoundsPct;
  const area = scene.speakerAreaPct;
  if (!bounds || area === undefined || !scene.speakerCropFocus) {
    throw new Error(
      `${scene.sceneId} v${scene.version} must record speakerBoundsPct, speakerAreaPct, and speakerCropFocus in shy mode.`,
    );
  }

  const calculatedArea = (bounds.width * bounds.height) / 100;
  if (Math.abs(calculatedArea - area) > 0.25) {
    throw new Error(
      `${scene.sceneId} v${scene.version} speakerAreaPct does not match its bounds.`,
    );
  }
  if (speakerMediaSize === 'standard') {
    if (!scene.speakerSizeException?.trim()) {
      throw new Error(
        `${scene.sceneId} v${scene.version} uses a standard speaker cell in shy mode without speakerSizeException.`,
      );
    }
    return;
  }

  const caps = vertical
    ? {width: 32, height: 34, area: 9}
    : scene.stage === 'card-corner'
      ? {width: 15, height: 42, area: 6}
      : {width: 18, height: 52, area: 9};
  if (
    bounds.width > caps.width ||
    bounds.height > caps.height ||
    area > caps.area
  ) {
    throw new Error(
      `${scene.sceneId} v${scene.version} exceeds the shy speaker bounds cap.`,
    );
  }
};

const getLayout = (
  stage: TalkingHeadSceneVersion['stage'],
  vertical: boolean,
  speakerMediaSize: SpeakerMediaSize,
): CardLayout => {
  if (speakerMediaSize === 'compact') {
    if (vertical) {
      if (stage === 'card-hidden') {
        return {
          main: {gridColumn: '1 / 7', gridRow: '1 / 8'},
          support: {gridColumn: '1 / 7', gridRow: '8 / 11'},
        };
      }
      if (stage === 'card-left') {
        return {
          speaker: {gridColumn: '1 / 3', gridRow: '8 / 11'},
          main: {gridColumn: '1 / 7', gridRow: '1 / 8'},
          support: {gridColumn: '3 / 7', gridRow: '8 / 11'},
        };
      }
      return {
        speaker: {gridColumn: '5 / 7', gridRow: '8 / 11'},
        main: {gridColumn: '1 / 7', gridRow: '1 / 8'},
        support: {gridColumn: '1 / 5', gridRow: '8 / 11'},
      };
    }

    if (stage === 'card-hidden') {
      return {
        main: {gridColumn: '1 / 9', gridRow: '1 / 7'},
        support: {gridColumn: '9 / 13', gridRow: '1 / 7'},
      };
    }
    if (stage === 'card-left') {
      return {
        speaker: {gridColumn: '1 / 3', gridRow: '2 / 5'},
        main: {gridColumn: '3 / 13', gridRow: '1 / 5'},
        support: {gridColumn: '3 / 13', gridRow: '5 / 7'},
      };
    }
    if (stage === 'card-corner') {
      return {
        speaker: {gridColumn: '11 / 13', gridRow: '4 / 7'},
        main: {gridColumn: '1 / 13', gridRow: '1 / 4'},
        support: {gridColumn: '1 / 11', gridRow: '4 / 7'},
      };
    }
    if (stage === 'card-split') {
      return {
        speaker: {gridColumn: '11 / 13', gridRow: '2 / 5'},
        main: {gridColumn: '1 / 11', gridRow: '1 / 5'},
        support: {gridColumn: '1 / 11', gridRow: '5 / 7'},
      };
    }
    return {
      speaker: {gridColumn: '11 / 13', gridRow: '2 / 5'},
      main: {gridColumn: '1 / 11', gridRow: '1 / 5'},
      support: {gridColumn: '1 / 11', gridRow: '5 / 7'},
    };
  }

  if (vertical) {
    if (stage === 'card-right') {
      return {
        speaker: {gridColumn: '4 / 7', gridRow: '1 / 8'},
        main: {gridColumn: '1 / 4', gridRow: '1 / 8'},
        support: {gridColumn: '1 / 7', gridRow: '8 / 11'},
      };
    }
    if (stage === 'card-corner') {
      return {
        speaker: {gridColumn: '4 / 7', gridRow: '7 / 11'},
        main: {gridColumn: '1 / 7', gridRow: '1 / 7'},
        support: {gridColumn: '1 / 4', gridRow: '7 / 11'},
      };
    }
    if (stage === 'card-hidden') {
      return {
        main: {gridColumn: '1 / 7', gridRow: '1 / 8'},
        support: {gridColumn: '1 / 7', gridRow: '8 / 11'},
      };
    }
    if (stage === 'card-split') {
      return {
        speaker: {gridColumn: '1 / 7', gridRow: '1 / 6'},
        main: {gridColumn: '1 / 7', gridRow: '6 / 11'},
      };
    }
    return {
      speaker: {gridColumn: '1 / 4', gridRow: '1 / 8'},
      main: {gridColumn: '4 / 7', gridRow: '1 / 8'},
      support: {gridColumn: '1 / 7', gridRow: '8 / 11'},
    };
  }

  if (stage === 'card-right') {
    return {
      speaker: {gridColumn: '8 / 13', gridRow: '1 / 7'},
      main: {gridColumn: '1 / 8', gridRow: '1 / 5'},
      support: {gridColumn: '1 / 8', gridRow: '5 / 7'},
    };
  }
  if (stage === 'card-corner') {
    return {
      speaker: {gridColumn: '9 / 13', gridRow: '4 / 7'},
      main: {gridColumn: '1 / 13', gridRow: '1 / 4'},
      support: {gridColumn: '1 / 9', gridRow: '4 / 7'},
    };
  }
  if (stage === 'card-hidden') {
    return {
      main: {gridColumn: '1 / 9', gridRow: '1 / 7'},
      support: {gridColumn: '9 / 13', gridRow: '1 / 7'},
    };
  }
  if (stage === 'card-split') {
    return {
      speaker: {gridColumn: '1 / 7', gridRow: '1 / 7'},
      main: {gridColumn: '7 / 13', gridRow: '1 / 7'},
    };
  }
  return {
    speaker: {gridColumn: '1 / 6', gridRow: '1 / 7'},
    main: {gridColumn: '6 / 13', gridRow: '1 / 5'},
    support: {gridColumn: '6 / 13', gridRow: '5 / 7'},
  };
};

const cardStyle: React.CSSProperties = {
  minWidth: 0,
  minHeight: 0,
  overflow: 'hidden',
  borderRadius: 34,
  boxShadow: '0 22px 70px rgba(19,24,34,.12)',
};

export const CardNativeStage: React.FC<CardNativeStageProps> = ({
  orientation,
  scene,
  videoSrc,
  objectPosition,
  speakerVisibilityPreference,
  cardSurfaceStyle,
  liquidGlassBackground,
}) => {
  const frame = useCurrentFrame();
  const vertical = orientation === 'vertical';
  const speakerMediaSize =
    scene.speakerMediaSize ??
    (speakerVisibilityPreference === 'shy' ? 'compact' : 'standard');
  if (speakerVisibilityPreference === 'shy') {
    assertShySpeakerContract(scene, vertical, speakerMediaSize);
  }
  const layout = getLayout(scene.stage, vertical, speakerMediaSize);
  const {content} = scene;
  const surfaceTheme = resolveCardSurfaceTheme(
    cardSurfaceStyle,
    liquidGlassBackground,
  );
  const accent = content.accent ?? surfaceTheme?.accent ?? '#4b6fff';
  const primaryText = surfaceTheme?.text ?? '#17191d';
  const secondaryText = surfaceTheme?.mutedText ?? '#60646c';
  const items = content.items ?? [];
  const singleSupportItem = items.length === 1 ? items[0] : undefined;
  const hasSupportPane = Boolean(layout.support && items.length >= 2);
  const hasSpeaker = scene.stage !== 'card-hidden' && layout.speaker;

  return (
    <AbsoluteFill
      style={{
        zIndex: 20,
        background: surfaceTheme?.canvas ?? '#ece9e1',
        padding: vertical ? '92px 52px 300px' : '56px 72px 190px',
        display: 'grid',
        gridTemplateColumns: vertical ? 'repeat(6, 1fr)' : 'repeat(12, 1fr)',
        gridTemplateRows: vertical ? 'repeat(10, 1fr)' : 'repeat(6, 1fr)',
        gap: vertical ? 22 : 26,
        fontFamily: 'Arial, "PingFang SC", sans-serif',
      }}
    >
      {hasSpeaker ? (
        <SpeakerCrop
          src={videoSrc}
          muted
          trimBeforeFrames={scene.from}
          objectPosition={scene.speakerObjectPosition ?? objectPosition}
          style={{
            ...cardStyle,
            ...(surfaceTheme?.card ?? {background: '#161b25'}),
            ...layout.speaker,
            opacity: enter(frame, 0),
            translate: `${(1 - enter(frame, 0)) * -24}px 0`,
          }}
        />
      ) : null}

      <div
        style={{
          ...cardStyle,
          ...(surfaceTheme?.strongCard ?? {background: '#fffdf8'}),
          ...layout.main,
          padding: vertical ? 42 : 48,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          opacity: enter(frame, 5),
          translate: `0 ${(1 - enter(frame, 5)) * 28}px`,
        }}
      >
        <div>
          <div
            style={{
              color: accent,
              fontSize: vertical ? 24 : 22,
              fontWeight: 850,
              letterSpacing: 3,
            }}
          >
            {content.eyebrow ?? 'KEY IDEA'}
          </div>
          <div
            style={{
              marginTop: 18,
              color: primaryText,
              fontSize: vertical ? 64 : 62,
              fontWeight: 880,
              lineHeight: 1.06,
            }}
          >
            {content.headline}
          </div>
          {content.supportingText ? (
            <div
              style={{
                marginTop: 22,
                color: secondaryText,
                fontSize: vertical ? 30 : 28,
                fontWeight: 650,
                lineHeight: 1.35,
              }}
            >
              {content.supportingText}
            </div>
          ) : null}
        </div>
        {content.metric || singleSupportItem ? (
          <div
            style={{
              color: accent,
              fontSize: vertical ? 86 : 84,
              fontWeight: 900,
              lineHeight: 0.95,
            }}
          >
            {content.metric ?? singleSupportItem}
          </div>
        ) : null}
      </div>

      {hasSupportPane ? (
        <div
          style={{
            ...cardStyle,
            ...(surfaceTheme?.alternateCard ?? {background: '#222734'}),
            ...layout.support,
            padding: vertical ? 34 : 36,
            color: surfaceTheme?.text ?? '#fffdf8',
            display: 'grid',
            gridTemplateColumns: items.length > 2 ? 'repeat(2, minmax(0, 1fr))' : '1fr',
            alignContent: 'center',
            gap: 14,
            opacity: enter(frame, 11),
            translate: `0 ${(1 - enter(frame, 11)) * 24}px`,
          }}
        >
          {items.map(
            (item, index) => (
              <div
                key={`${item}-${index}`}
                style={{
                  padding: '10px 0',
                  color:
                    index === 0
                      ? surfaceTheme?.text ?? '#fffdf8'
                      : surfaceTheme?.mutedText ?? '#c8ccd5',
                  fontSize: vertical ? 29 : 27,
                  fontWeight: 760,
                  lineHeight: 1.2,
                }}
              >
                {item}
              </div>
            ),
          )}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
