import React from 'react';
import {COLOR} from '../brand';

/** One value proposition. The tick is drawn, not a font glyph, so it never falls back. */
export const PropRow: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({
  children,
  style,
}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 18, ...style}}>
    <svg width="34" height="34" viewBox="0 0 34 34" style={{flexShrink: 0}}>
      <circle cx="17" cy="17" r="16" fill={COLOR.ice} stroke={COLOR.blue} strokeWidth="1.5" />
      <path
        d="M 10 17.5 l 4.6 4.6 L 24 12.8"
        fill="none"
        stroke={COLOR.blue}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    <div style={{fontSize: 29, fontWeight: 500, color: COLOR.ink}}>{children}</div>
  </div>
);
