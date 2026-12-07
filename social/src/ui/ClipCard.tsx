import React from 'react';
import {OffthreadVideo, staticFile} from 'remotion';
import {COLOR, RADIUS} from '../brand';
import {clipReady} from '../clips';
import {FlowChannel} from './FlowChannel';

/**
 * Application footage in a rounded card.
 *
 * The clips are 16:9 and the card is sized to that, so nothing is cropped into a
 * meaningless middle. If the mp4 isn't on disk the card falls back to the flow schematic
 * on ice — it reads as a deliberate diagram panel rather than a missing asset.
 */
export const ClipCard: React.FC<{
  clip: string;
  width: number;
  frame: number;
  /** Below 1 stretches a short Pollo clip to cover a longer beat (slow motion). */
  playbackRate?: number;
  style?: React.CSSProperties;
}> = ({clip, width, frame, playbackRate = 1, style}) => {
  const height = Math.round((width * 9) / 16);
  return (
    <div
      style={{
        width,
        height,
        borderRadius: RADIUS.md,
        overflow: 'hidden',
        background: COLOR.ice,
        border: `2px solid ${COLOR.paper}`,
        boxShadow: '0 18px 44px rgba(28,102,152,0.18)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...style,
      }}
    >
      {clipReady(clip) ? (
        <OffthreadVideo
          src={staticFile(`clips/${clip}.mp4`)}
          muted
          playbackRate={playbackRate}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      ) : (
        <FlowChannel frame={frame} on={1} width={width * 0.82} />
      )}
    </div>
  );
};
