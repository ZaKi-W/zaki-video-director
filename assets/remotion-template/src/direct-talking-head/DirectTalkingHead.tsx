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

export type Orientation = 'horizontal' | 'vertical';
export type SpeakerPosition = 'left' | 'right' | 'center';

export type DirectTalkingHeadProps = {
  videoSrc: string;
  captionsSrc: string;
  outputOrientation: Orientation;
  sourceSpeakerPosition: SpeakerPosition;
  title: string;
};

export const calculateDirectTalkingHeadMetadata: CalculateMetadataFunction<
  DirectTalkingHeadProps
> = async ({props}) => {
  const vertical = props.outputOrientation === 'vertical';
  return {
    width: vertical ? 1080 : 1920,
    height: vertical ? 1920 : 1080,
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

const ExampleGraphic: React.FC<{title: string; orientation: Orientation}> = ({
  title,
  orientation,
}) => {
  const frame = useCurrentFrame();
  const enter = enterProgress(frame, 8);
  const vertical = orientation === 'vertical';
  return (
    <div
      style={{
        position: 'absolute',
        left: vertical ? 72 : 100,
        top: vertical ? 170 : 120,
        maxWidth: vertical ? 860 : 1040,
        color: '#17191d',
        fontFamily: 'Arial, "PingFang SC", sans-serif',
        fontSize: vertical ? 92 : 120,
        fontWeight: 850,
        lineHeight: 1.04,
        opacity: enter,
        transform: `translateY(${(1 - enter) * 42}px)`,
      }}
    >
      {title}
      <div
        style={{
          width: `${enter * 100}%`,
          height: 10,
          marginTop: 30,
          background: '#3478f6',
        }}
      />
    </div>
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

export const DirectTalkingHead: React.FC<DirectTalkingHeadProps> = ({
  videoSrc,
  captionsSrc,
  outputOrientation,
  sourceSpeakerPosition,
  title,
}) => {
  const vertical = outputOrientation === 'vertical';
  const objectPosition =
    sourceSpeakerPosition === 'left'
      ? '30% 50%'
      : sourceSpeakerPosition === 'right'
        ? '70% 50%'
        : '50% 50%';

  return (
    <AbsoluteFill style={{background: '#f2efe8', overflow: 'hidden'}}>
      <Video
        src={staticFile(videoSrc)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition,
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: vertical
            ? 'linear-gradient(180deg, rgba(242,239,232,.88), transparent 35%, transparent 70%, rgba(242,239,232,.28))'
            : 'linear-gradient(90deg, rgba(242,239,232,.88), transparent 60%)',
        }}
      />
      <ExampleGraphic title={title} orientation={outputOrientation} />
      <Captions src={captionsSrc} orientation={outputOrientation} />
    </AbsoluteFill>
  );
};
