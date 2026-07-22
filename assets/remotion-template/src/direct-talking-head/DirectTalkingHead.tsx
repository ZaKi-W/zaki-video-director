import {parseSrt, type Caption} from '@remotion/captions';
import {Video} from '@remotion/media';
import React, {useCallback, useEffect, useState} from 'react';
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useDelayRender,
  useVideoConfig,
} from 'remotion';
import {
  ExampleFullEditorial,
  type EditorialSide,
} from './FullEditorialStage';

export type Orientation = 'horizontal' | 'vertical';
export type SpeakerPosition = 'left' | 'right' | 'center';
export type InputMode = 'talking-head' | 'subtitle-only';
export type FullScreenMode = 'clean' | 'editorial';

type BaseProps = {
  inputMode: InputMode;
  captionsSrc: string;
  outputOrientation: Orientation;
  title: string;
};

type TalkingHeadProps = BaseProps & {
  inputMode: 'talking-head';
  videoSrc: string;
  sourceSpeakerPosition: SpeakerPosition;
  fullScreenMode?: FullScreenMode;
  editorialSide?: EditorialSide;
};

type SubtitleOnlyProps = BaseProps & {
  inputMode: 'subtitle-only';
  videoSrc?: never;
  sourceSpeakerPosition?: never;
  fullScreenMode?: never;
  editorialSide?: never;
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

const clamp = {
  extrapolateLeft: 'clamp' as const,
  extrapolateRight: 'clamp' as const,
};

const enterProgress = (frame: number, from = 0, duration = 18) =>
  interpolate(frame, [from, from + duration], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });

const GraphicOnlyStage: React.FC<{
  title: string;
  orientation: Orientation;
}> = ({title, orientation}) => {
  const frame = useCurrentFrame();
  const enter = enterProgress(frame, 4, 24);
  const vertical = orientation === 'vertical';
  const gap = vertical ? 24 : 30;

  return (
    <AbsoluteFill
      style={{
        padding: vertical ? '110px 64px 300px' : '70px 90px 190px',
        display: 'grid',
        gridTemplateColumns: vertical ? 'repeat(6, 1fr)' : 'repeat(12, 1fr)',
        gridTemplateRows: vertical ? 'repeat(10, 1fr)' : 'repeat(6, 1fr)',
        gap,
        fontFamily: 'Arial, "PingFang SC", sans-serif',
        transform: `translateY(${(1 - enter) * 36}px)`,
        opacity: enter,
      }}
    >
      <div
        style={{
          gridColumn: vertical ? '1 / 7' : '1 / 9',
          gridRow: vertical ? '1 / 7' : '1 / 7',
          borderRadius: vertical ? 42 : 48,
          background: '#fffdf8',
          padding: vertical ? 54 : 64,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxShadow: '0 20px 70px rgba(30,32,36,.10)',
        }}
      >
        <div
          style={{
            color: '#6c6f76',
            fontSize: vertical ? 30 : 28,
            fontWeight: 750,
            letterSpacing: 2,
          }}
        >
          GRAPHIC STAGE / SRT TIMELINE
        </div>
        <div
          style={{
            color: '#17191d',
            fontSize: vertical ? 92 : 108,
            fontWeight: 850,
            lineHeight: 1.04,
          }}
        >
          {title}
        </div>
      </div>
      <div
        style={{
          gridColumn: vertical ? '1 / 4' : '9 / 13',
          gridRow: vertical ? '7 / 11' : '1 / 4',
          borderRadius: vertical ? 36 : 42,
          background: '#252a35',
          color: '#fffdf8',
          padding: vertical ? 38 : 42,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{fontSize: vertical ? 26 : 24, opacity: 0.72}}>INPUT MODE</div>
        <div style={{fontSize: vertical ? 46 : 48, fontWeight: 820}}>字幕驱动</div>
      </div>
      <div
        style={{
          gridColumn: vertical ? '4 / 7' : '9 / 13',
          gridRow: vertical ? '7 / 11' : '4 / 7',
          borderRadius: vertical ? 36 : 42,
          background: '#dfe7d8',
          color: '#203027',
          padding: vertical ? 38 : 42,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div style={{fontSize: vertical ? 26 : 24, opacity: 0.7}}>VISUAL SYSTEM</div>
        <div style={{fontSize: vertical ? 42 : 44, fontWeight: 820}}>无人像图形舞台</div>
      </div>
    </AbsoluteFill>
  );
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
          <Sequence key={`${caption.startMs}-${index}`} from={from} durationInFrames={durationInFrames}>
            <AbsoluteFill
              style={{
                justifyContent: 'flex-end',
                alignItems: 'center',
                padding: orientation === 'vertical' ? '0 64px 150px' : '0 80px 58px',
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

export const DirectTalkingHead: React.FC<DirectTalkingHeadProps> = (props) => {
  const objectPosition = props.inputMode === 'talking-head'
    ? props.sourceSpeakerPosition === 'left'
      ? '30% 50%'
      : props.sourceSpeakerPosition === 'right'
        ? '70% 50%'
        : '50% 50%'
    : undefined;

  return (
    <AbsoluteFill style={{background: '#f2efe8', overflow: 'hidden'}}>
      {props.inputMode === 'talking-head' ? (
        <>
          <Video
            src={staticFile(props.videoSrc)}
            objectFit="cover"
            style={{
              display: 'block',
              width: '100%',
              height: '100%',
              objectPosition,
            }}
          />
          {(props.fullScreenMode ?? 'editorial') === 'editorial' ? (
            <ExampleFullEditorial
              title={props.title}
              orientation={props.outputOrientation}
              side={props.editorialSide ?? 'left'}
            />
          ) : null}
        </>
      ) : (
        <GraphicOnlyStage title={props.title} orientation={props.outputOrientation} />
      )}
      <Captions src={props.captionsSrc} orientation={props.outputOrientation} />
    </AbsoluteFill>
  );
};
