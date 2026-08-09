import React from 'react';
import {Composition} from 'remotion';
import {
  calculateDirectTalkingHeadMetadata,
  DirectTalkingHead,
  type DirectTalkingHeadProps,
} from './direct-talking-head';

const talkingHeadDefaultProps: DirectTalkingHeadProps = {
  inputMode: 'talking-head',
  videoSrc: 'video.mp4',
  captionsSrc: 'captions.srt',
  outputOrientation: 'horizontal',
  sourceSpeakerPosition: 'center',
  speakerVisibilityPreference: 'normal',
  cardSurfaceStyle: 'standard',
  liquidGlassBackground: 'ice-light',
  fullScreenMode: 'editorial',
  editorialSide: 'left',
  title: 'Gate 3 方案完成后替换本示例',
};

const subtitleOnlyDefaultProps: DirectTalkingHeadProps = {
  inputMode: 'subtitle-only',
  captionsSrc: 'captions.srt',
  outputOrientation: 'horizontal',
  cardSurfaceStyle: 'standard',
  liquidGlassBackground: 'ice-light',
  title: 'Gate 3 方案完成后替换本示例',
};

const defaultProps: DirectTalkingHeadProps = talkingHeadDefaultProps;

export const RemotionRoot: React.FC = () => (
  <Composition
    id="DirectTalkingHead"
    component={DirectTalkingHead}
    calculateMetadata={calculateDirectTalkingHeadMetadata}
    defaultProps={defaultProps}
    durationInFrames={900}
    fps={30}
    width={1920}
    height={1080}
  />
);
