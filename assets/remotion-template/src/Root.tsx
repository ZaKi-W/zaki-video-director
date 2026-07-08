import React from 'react';
import {Composition} from 'remotion';
import {
  calculateDirectTalkingHeadMetadata,
  DirectTalkingHead,
  type DirectTalkingHeadProps,
} from './direct-talking-head';

const defaultProps: DirectTalkingHeadProps = {
  videoSrc: 'video.mp4',
  captionsSrc: 'captions.srt',
  outputOrientation: 'horizontal',
  sourceSpeakerPosition: 'center',
  title: '已确认方案后替换本示例',
};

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
