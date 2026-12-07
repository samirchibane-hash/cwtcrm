import React from 'react';
import {Img, staticFile} from 'remotion';
import {COLOR} from '../brand';

/**
 * The unit in a white circular badge.
 *
 * Lifted from the published application posts, where the product cutout sits in a white
 * circle overlapping the bottom band. It solves a real problem as well as a brand one:
 * the C-UV200P is blue, and on the deep-blue end card the housing sinks into the
 * background. A white disc under it restores the separation, and the drop shadow lifts
 * the unit off the disc so it doesn't read as a flat sticker.
 */
export const ProductBadge: React.FC<{
  image: string;
  size: number;
  /** On the blue ground: adds the outer ring + a deeper shadow so the disc itself reads. */
  onDark?: boolean;
  style?: React.CSSProperties;
}> = ({image, size, onDark, style}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: COLOR.paper,
      border: onDark ? 'none' : `1.5px solid ${COLOR.line}`,
      boxShadow: onDark
        ? `0 0 0 12px rgba(255,255,255,0.10), 0 0 60px 8px ${COLOR.beam}40, 0 30px 60px rgba(3,20,35,0.45)`
        : '0 16px 38px rgba(28,102,152,0.20)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      ...style,
    }}
  >
    <Img
      src={staticFile(image)}
      style={{
        width: size * 0.66,
        filter: 'drop-shadow(0 12px 20px rgba(28,102,152,0.32))',
      }}
    />
  </div>
);
