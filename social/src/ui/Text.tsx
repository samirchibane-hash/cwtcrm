import React from 'react';
import {COLOR, TYPE} from '../brand';

type P = {children: React.ReactNode; style?: React.CSSProperties};

export const Eyebrow: React.FC<P> = ({children, style}) => (
  <div style={{...TYPE.eyebrow, color: COLOR.orange, ...style} as React.CSSProperties}>{children}</div>
);

/**
 * Headlines are blue on light grounds, white on blue/photo grounds. Published posts mix
 * weights inside one headline, so `<Strong>` is part of the type system, not an override.
 */
export const Headline: React.FC<P & {small?: boolean; onDark?: boolean}> = ({
  children,
  small,
  onDark,
  style,
}) => (
  <div
    style={
      {
        ...(small ? TYPE.headlineSm : TYPE.headline),
        color: onDark ? COLOR.paper : COLOR.blue,
        ...style,
      } as React.CSSProperties
    }
  >
    {children}
  </div>
);

export const Strong: React.FC<P> = ({children, style}) => (
  <span style={{fontWeight: 800, ...style}}>{children}</span>
);

export const Sub: React.FC<P & {onDark?: boolean}> = ({children, onDark, style}) => (
  <div style={{...TYPE.sub, color: onDark ? COLOR.ice : COLOR.ink, ...style} as React.CSSProperties}>
    {children}
  </div>
);

export const Label: React.FC<P> = ({children, style}) => (
  <div style={{...TYPE.label, color: COLOR.muted, ...style} as React.CSSProperties}>{children}</div>
);
