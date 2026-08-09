import React from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  useCurrentFrame,
} from 'remotion';
import type {
  EditorialSide as SceneEditorialSide,
  Orientation,
} from './core/scene-types';

export type EditorialSide = SceneEditorialSide;

export type FullEditorialStageProps = {
  orientation: Orientation;
  side: EditorialSide;
  children: React.ReactNode;
};

export type FullEditorialSceneProps = {
  orientation: Orientation;
  accent?: string;
  eyebrow: string;
  kicker: string;
  children: React.ReactNode;
};

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const reveal = (frame: number, from: number, duration = 16) =>
  interpolate(frame, [from, from + duration], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

/**
 * Persistent full-frame rail used by the `full-editorial` stage state.
 * Mount this once outside shot Sequences. Its scrim must not disappear when
 * scene content changes.
 */
export const FullEditorialStage: React.FC<FullEditorialStageProps> = ({
  orientation,
  side,
  children,
}) => {
  const vertical = orientation === 'vertical';
  const informationWidth = vertical ? 850 : 650;
  const scrimWidth = vertical ? 960 : 760;
  const sideEdge = side === 'left' ? {left: 0} : {right: 0};
  const direction = side === 'left' ? '90deg' : '270deg';

  return (
    <AbsoluteFill
      style={{
        zIndex: 10,
        pointerEvents: 'none',
        fontFamily: 'Arial, "PingFang SC", sans-serif',
      }}
    >
      <div
        style={{
          position: 'absolute',
          ...sideEdge,
          top: 0,
          width: scrimWidth,
          height: '100%',
          background: `linear-gradient(${direction}, rgba(5,10,14,.82) 0%, rgba(5,10,14,.62) 58%, rgba(5,10,14,0) 100%)`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          ...sideEdge,
          top: 0,
          width: informationWidth,
          height: '100%',
          boxSizing: 'border-box',
          padding: vertical ? '150px 54px 330px' : '48px 48px 150px',
          color: '#fff',
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Replaceable scene content inside the persistent rail. Keep major readable
 * elements in normal flex/grid flow and animate them from reserved slots.
 */
export const FullEditorialScene: React.FC<FullEditorialSceneProps> = ({
  orientation,
  accent = '#40cfff',
  eyebrow,
  kicker,
  children,
}) => {
  const frame = useCurrentFrame();
  const vertical = orientation === 'vertical';
  const headerIn = reveal(frame, 2, 18);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: 14,
          minHeight: 64,
          opacity: headerIn,
          transform: `translateY(${(1 - headerIn) * 18}px)`,
        }}
      >
        <div
          style={{
            width: 5,
            height: 42,
            marginTop: 2,
            borderRadius: 999,
            background: accent,
            boxShadow: `0 0 18px ${accent}88`,
            flex: '0 0 auto',
          }}
        />
        <div>
          <div
            style={{
              color: accent,
              fontSize: vertical ? 24 : 22,
              fontWeight: 850,
              letterSpacing: 5,
              lineHeight: 1.05,
              textShadow: '0 2px 8px rgba(0,0,0,.65)',
            }}
          >
            {eyebrow}
          </div>
          <div
            style={{
              marginTop: 7,
              color: '#fff',
              fontSize: vertical ? 28 : 25,
              fontWeight: 760,
              lineHeight: 1.2,
              textShadow: '0 2px 8px rgba(0,0,0,.7)',
            }}
          >
            {kicker}
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          marginTop: vertical ? 28 : 18,
          overflow: 'hidden',
        }}
      >
        {children}
      </div>
    </div>
  );
};

const EditorialReveal: React.FC<{
  from: number;
  children: React.ReactNode;
}> = ({from, children}) => {
  const frame = useCurrentFrame();
  const progress = reveal(frame, from);
  return (
    <div
      style={{
        opacity: progress,
        transform: `translateY(${(1 - progress) * 24}px)`,
      }}
    >
      {children}
    </div>
  );
};

/**
 * Demonstrates the recorded visual grammar only. Replace this copy and timing
 * with the director's scene table; do not repeat this exact composition across
 * the film.
 */
export const ExampleFullEditorial: React.FC<{
  title: string;
  orientation: Orientation;
  side?: EditorialSide;
}> = ({title, orientation, side = 'left'}) => {
  const vertical = orientation === 'vertical';
  const accent = '#42d4ff';

  return (
    <FullEditorialStage orientation={orientation} side={side}>
      <Sequence from={0} durationInFrames={180} premountFor={30}>
        <FullEditorialScene
          orientation={orientation}
          accent={accent}
          eyebrow="EDITORIAL OVERLAY"
          kicker="字幕语义驱动的全屏信息舞台"
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: vertical ? 30 : 22,
            }}
          >
            <EditorialReveal from={14}>
              <div
                style={{
                  width: vertical ? 700 : 550,
                  color: '#fff',
                  fontSize: vertical ? 68 : 58,
                  fontWeight: 880,
                  lineHeight: 1.05,
                  textShadow: '0 3px 12px rgba(0,0,0,.75)',
                }}
              >
                {title}
              </div>
            </EditorialReveal>

            <EditorialReveal from={32}>
              <div
                style={{
                  color: accent,
                  fontSize: vertical ? 96 : 82,
                  fontWeight: 900,
                  lineHeight: 1,
                  whiteSpace: 'nowrap',
                  textShadow: '0 4px 18px rgba(0,0,0,.78)',
                }}
              >
                逐层推进
              </div>
            </EditorialReveal>

            <EditorialReveal from={50}>
              <div style={{display: 'flex', gap: 12, flexWrap: 'wrap'}}>
                {['关键词', '关系', '结论'].map((label, index) => (
                  <div
                    key={label}
                    style={{
                      padding: '9px 15px 10px',
                      borderRadius: 10,
                      border: `1px solid ${index === 1 ? '#a974ff' : accent}88`,
                      background: 'rgba(5,10,14,.72)',
                      color: index === 1 ? '#bd8cff' : '#fff',
                      fontSize: vertical ? 27 : 23,
                      fontWeight: 780,
                    }}
                  >
                    {label}
                  </div>
                ))}
              </div>
            </EditorialReveal>

            <EditorialReveal from={70}>
              <div
                style={{
                  width: vertical ? 690 : 540,
                  color: '#35ef83',
                  fontSize: vertical ? 48 : 42,
                  fontWeight: 860,
                  lineHeight: 1.12,
                  textShadow: '0 3px 12px rgba(0,0,0,.78)',
                }}
              >
                人物稳定，信息持续变化
              </div>
            </EditorialReveal>
          </div>
        </FullEditorialScene>
      </Sequence>

      <Sequence from={180} premountFor={30}>
        <FullEditorialScene
          orientation={orientation}
          accent="#35ef83"
          eyebrow="NEXT EFFECT"
          kicker="黑底不退场，只替换特效内容"
        >
          <div
            style={{
              display: 'grid',
              gridTemplateRows: 'auto auto auto',
              gap: vertical ? 26 : 20,
            }}
          >
            {['固定内容槽', '互斥场景交接', '连接线独立占位'].map((label, index) => (
              <EditorialReveal key={label} from={12 + index * 14}>
                <div
                  style={{
                    padding: vertical ? '22px 25px' : '17px 21px',
                    borderRadius: 14,
                    background: index === 1 ? '#35ef83' : 'rgba(5,10,14,.72)',
                    color: index === 1 ? '#08110c' : '#fff',
                    fontSize: vertical ? 40 : 34,
                    fontWeight: 850,
                    lineHeight: 1.12,
                  }}
                >
                  {label}
                </div>
              </EditorialReveal>
            ))}
          </div>
        </FullEditorialScene>
      </Sequence>
    </FullEditorialStage>
  );
};
