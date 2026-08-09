import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import type {
  CardSurfaceStyle,
  LiquidGlassBackground,
  Orientation,
  SceneContent,
  SubtitleOnlySceneVersion,
} from '../core/scene-types';
import {resolveCardSurfaceTheme} from '../styles/liquid-glass';

export type GraphicStageProps = {
  orientation: Orientation;
  scene: SubtitleOnlySceneVersion;
  cardSurfaceStyle: CardSurfaceStyle;
  liquidGlassBackground: LiquidGlassBackground;
};

const rise = (frame: number, delay = 0) =>
  interpolate(frame, [delay, delay + 20], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

const GraphicHeader: React.FC<{
  content: SceneContent;
  vertical: boolean;
  accent: string;
  textColor: string;
  mutedTextColor: string;
}> = ({content, vertical, accent, textColor, mutedTextColor}) => (
  <div>
    <div
      style={{
        color: accent,
        fontSize: vertical ? 25 : 23,
        fontWeight: 850,
        letterSpacing: 3,
      }}
    >
      {content.eyebrow ?? 'VISUAL EXPLAINER'}
    </div>
    <div
      style={{
        marginTop: 18,
        color: textColor,
        fontSize: vertical ? 76 : 82,
        fontWeight: 900,
        lineHeight: 1.04,
      }}
    >
      {content.headline}
    </div>
    {content.supportingText ? (
      <div
        style={{
          marginTop: 22,
          maxWidth: vertical ? 850 : 1220,
          color: mutedTextColor,
          fontSize: vertical ? 31 : 30,
          fontWeight: 650,
          lineHeight: 1.35,
        }}
      >
        {content.supportingText}
      </div>
    ) : null}
  </div>
);

const baseCard: React.CSSProperties = {
  minWidth: 0,
  minHeight: 0,
  overflow: 'hidden',
  borderRadius: 34,
};

export const GraphicStage: React.FC<GraphicStageProps> = ({
  orientation,
  scene,
  cardSurfaceStyle,
  liquidGlassBackground,
}) => {
  const frame = useCurrentFrame();
  const vertical = orientation === 'vertical';
  const {content, stage} = scene;
  const surfaceTheme = resolveCardSurfaceTheme(
    cardSurfaceStyle,
    liquidGlassBackground,
  );
  const accent = content.accent ?? surfaceTheme?.accent ?? '#5b72ff';
  const primaryText = surfaceTheme?.text ?? '#17191d';
  const secondaryText = surfaceTheme?.mutedText ?? '#656a73';
  const items = content.items ?? [];
  const progress = rise(frame, 3);

  if (stage === 'graphic-full') {
    return (
      <AbsoluteFill
        style={{
          zIndex: 20,
          background: '#202532',
          color: '#fffdf8',
          padding: vertical ? '130px 70px 330px' : '90px 110px 200px',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          fontFamily: 'Arial, "PingFang SC", sans-serif',
          opacity: progress,
        }}
      >
        <div style={{fontSize: vertical ? 26 : 24, fontWeight: 850, color: accent}}>
          {content.eyebrow ?? 'CHAPTER'}
        </div>
        <div
          style={{
            marginTop: 26,
            maxWidth: vertical ? 900 : 1500,
            fontSize: vertical ? 112 : 126,
            fontWeight: 920,
            lineHeight: 1,
          }}
        >
          {content.headline}
        </div>
        {content.supportingText ? (
          <div
            style={{
              marginTop: 32,
              maxWidth: vertical ? 820 : 1200,
              color: '#c9ccd4',
              fontSize: vertical ? 36 : 34,
              fontWeight: 650,
              lineHeight: 1.3,
            }}
          >
            {content.supportingText}
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }

  if (stage === 'graphic-focus') {
    return (
      <AbsoluteFill
        style={{
          zIndex: 20,
          background: surfaceTheme?.canvas ?? '#ece9e1',
          padding: vertical ? '110px 64px 320px' : '70px 90px 200px',
          fontFamily: 'Arial, "PingFang SC", sans-serif',
        }}
      >
        <div
          style={{
            ...baseCard,
            ...(surfaceTheme?.strongCard ?? {background: '#fffdf8'}),
            flex: 1,
            padding: vertical ? 56 : 68,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '0 24px 76px rgba(25,28,35,.11)',
            opacity: progress,
            scale: 0.96 + progress * 0.04,
          }}
        >
          <GraphicHeader
            content={content}
            vertical={vertical}
            accent={accent}
            textColor={primaryText}
            mutedTextColor={secondaryText}
          />
          <div
            style={{
              color: accent,
              fontSize: vertical ? 150 : 170,
              fontWeight: 920,
              lineHeight: 0.9,
            }}
          >
            {content.metric ?? content.kicker ?? '聚焦结论'}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (stage === 'graphic-split') {
    const panels = items.length > 0 ? items.slice(0, 2) : ['起点', '结果'];
    return (
      <AbsoluteFill
        style={{
          zIndex: 20,
          background: surfaceTheme?.canvas ?? '#ece9e1',
          padding: vertical ? '100px 56px 310px' : '64px 82px 200px',
          display: 'grid',
          gridTemplateColumns: vertical ? '1fr' : 'repeat(2, minmax(0, 1fr))',
          gridTemplateRows: vertical ? 'auto repeat(2, minmax(0, 1fr))' : 'auto 1fr',
          gap: vertical ? 22 : 26,
          fontFamily: 'Arial, "PingFang SC", sans-serif',
        }}
      >
        <div style={{gridColumn: '1 / -1', padding: vertical ? '0 12px 18px' : '0 10px 10px'}}>
          <GraphicHeader
            content={content}
            vertical={vertical}
            accent={accent}
            textColor={primaryText}
            mutedTextColor={secondaryText}
          />
        </div>
        {panels.map((item, index) => {
          const itemProgress = rise(frame, 8 + index * 8);
          return (
            <div
              key={`${item}-${index}`}
              style={{
                ...baseCard,
                ...(surfaceTheme
                  ? index === 0
                    ? surfaceTheme.strongCard
                    : surfaceTheme.alternateCard
                  : {
                      background: index === 0 ? '#fffdf8' : '#242a37',
                      color: index === 0 ? '#17191d' : '#fffdf8',
                    }),
                padding: vertical ? 42 : 48,
                color: surfaceTheme
                  ? surfaceTheme.text
                  : index === 0
                    ? '#17191d'
                    : '#fffdf8',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                opacity: itemProgress,
                translate: `0 ${(1 - itemProgress) * 26}px`,
              }}
            >
              <div style={{fontSize: vertical ? 25 : 23, fontWeight: 800, opacity: 0.6}}>
                0{index + 1}
              </div>
              <div style={{fontSize: vertical ? 54 : 58, fontWeight: 880, lineHeight: 1.08}}>
                {item}
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    );
  }

  if (stage === 'graphic-sequence') {
    const sequenceItems = items.length > 0 ? items : [content.kicker ?? content.headline];
    return (
      <AbsoluteFill
        style={{
          zIndex: 20,
          background: surfaceTheme?.canvas ?? '#202532',
          padding: vertical ? '112px 64px 320px' : '72px 96px 200px',
          color: surfaceTheme?.text ?? '#fffdf8',
          display: 'grid',
          gridTemplateColumns: vertical ? '1fr' : 'minmax(0, 5fr) minmax(0, 7fr)',
          gap: vertical ? 34 : 70,
          fontFamily: 'Arial, "PingFang SC", sans-serif',
        }}
      >
        <div>
          <div style={{color: accent, fontSize: vertical ? 25 : 23, fontWeight: 850}}>
            {content.eyebrow ?? 'SEQUENCE'}
          </div>
          <div style={{marginTop: 18, fontSize: vertical ? 70 : 76, fontWeight: 900, lineHeight: 1.04}}>
            {content.headline}
          </div>
        </div>
        <div style={{display: 'grid', alignContent: 'center', gap: vertical ? 18 : 16}}>
          {sequenceItems.map((item, index) => {
            const itemProgress = rise(frame, 8 + index * 10);
            return (
              <div
                key={`${item}-${index}`}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '56px minmax(0, 1fr)',
                  alignItems: 'center',
                  gap: 18,
                  padding: vertical ? '21px 24px' : '18px 22px',
                  borderRadius: 20,
                  ...(surfaceTheme
                    ? index === sequenceItems.length - 1
                      ? surfaceTheme.strongCard
                      : surfaceTheme.card
                    : {
                        background:
                          index === sequenceItems.length - 1
                            ? accent
                            : 'rgba(255,255,255,.08)',
                      }),
                  color: surfaceTheme
                    ? surfaceTheme.text
                    : index === sequenceItems.length - 1
                      ? '#111521'
                      : '#fffdf8',
                  opacity: itemProgress,
                  translate: `${(1 - itemProgress) * 30}px 0`,
                }}
              >
                <div style={{fontSize: 22, fontWeight: 850}}>0{index + 1}</div>
                <div style={{fontSize: vertical ? 35 : 34, fontWeight: 820}}>{item}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  const gridItems = items.length > 0 ? items : ['语义', '关系', '结论'];
  return (
    <AbsoluteFill
      style={{
        zIndex: 20,
        background: surfaceTheme?.canvas ?? '#ece9e1',
        padding: vertical ? '104px 58px 310px' : '68px 88px 200px',
        display: 'grid',
        gridTemplateColumns: vertical ? 'repeat(2, minmax(0, 1fr))' : 'repeat(12, minmax(0, 1fr))',
        gridTemplateRows: vertical ? 'auto repeat(2, 1fr)' : 'repeat(6, minmax(0, 1fr))',
        gap: vertical ? 22 : 26,
        fontFamily: 'Arial, "PingFang SC", sans-serif',
      }}
    >
      <div
        style={{
          ...baseCard,
          ...(surfaceTheme?.strongCard ?? {background: '#fffdf8'}),
          gridColumn: vertical ? '1 / 3' : '1 / 9',
          gridRow: vertical ? '1' : '1 / 7',
          padding: vertical ? 44 : 60,
          boxShadow: '0 22px 70px rgba(24,28,36,.10)',
          opacity: progress,
          translate: `0 ${(1 - progress) * 30}px`,
        }}
      >
        <GraphicHeader
          content={content}
          vertical={vertical}
          accent={accent}
          textColor={primaryText}
          mutedTextColor={secondaryText}
        />
      </div>
      {gridItems.slice(0, vertical ? 4 : 3).map((item, index) => {
        const itemProgress = rise(frame, 10 + index * 7);
        return (
          <div
            key={`${item}-${index}`}
            style={{
              ...baseCard,
              ...(surfaceTheme
                ? index === 1
                  ? surfaceTheme.alternateCard
                  : surfaceTheme.card
                : {
                    background: index === 1 ? accent : '#252a36',
                    color: index === 1 ? '#10131b' : '#fffdf8',
                  }),
              gridColumn: vertical ? `${(index % 2) + 1}` : '9 / 13',
              gridRow: vertical ? `${Math.floor(index / 2) + 2}` : `${index * 2 + 1} / ${index * 2 + 3}`,
              padding: vertical ? 30 : 32,
              color: surfaceTheme
                ? surfaceTheme.text
                : index === 1
                  ? '#10131b'
                  : '#fffdf8',
              display: 'flex',
              alignItems: 'flex-end',
              fontSize: vertical ? 34 : 31,
              fontWeight: 840,
              lineHeight: 1.12,
              opacity: itemProgress,
              translate: `${(1 - itemProgress) * 24}px 0`,
            }}
          >
            {item}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
