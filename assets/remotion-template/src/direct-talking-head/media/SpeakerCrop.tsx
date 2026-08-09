import {Video} from '@remotion/media';
import React from 'react';
import type {SpeakerPosition} from '../core/scene-types';

export const speakerObjectPosition = (position: SpeakerPosition) => {
  if (position === 'left') return '30% 50%';
  if (position === 'right') return '70% 50%';
  return '50% 50%';
};

export type SpeakerCropProps = {
  src: string;
  objectPosition: string;
  muted?: boolean;
  trimBeforeFrames?: number;
  style?: React.CSSProperties;
  videoStyle?: React.CSSProperties;
};

/** The only speaker-video primitive used by the reusable stages. */
export const SpeakerCrop: React.FC<SpeakerCropProps> = ({
  src,
  objectPosition,
  muted = false,
  trimBeforeFrames,
  style,
  videoStyle,
}) => (
  <div
    style={{
      position: 'relative',
      width: '100%',
      height: '100%',
      overflow: 'hidden',
      ...style,
    }}
  >
    <Video
      src={src}
      muted={muted}
      trimBefore={trimBeforeFrames}
      objectFit="cover"
      style={{
        display: 'block',
        width: '100%',
        height: '100%',
        objectPosition,
        ...videoStyle,
      }}
    />
  </div>
);
