import React from 'react';

/**
 * The region an act's artwork lives in, optically centred.
 *
 * Schematics carry their own internal padding, so absolute-positioning them by their top
 * edge leaves a hole in the middle of the frame and shoves the art to the bottom. Every
 * act places its artwork in a Stage instead and lets it centre itself.
 */
export const Stage: React.FC<{
  top?: number;
  bottom?: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({top = 420, bottom = 90, children, style}) => (
  <div
    style={{
      position: 'absolute',
      top,
      bottom,
      left: 0,
      right: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 54,
      ...style,
    }}
  >
    {children}
  </div>
);
