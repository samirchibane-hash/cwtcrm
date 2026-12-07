import React from 'react';
import {AbsoluteFill} from 'remotion';
import {COLOR, GRADIENT} from '../brand';
import {SANS} from '../fonts';

/**
 * The ground every frame stands on: the pale blue gradient the published posts use.
 * Canopus creative is light — a dark ad would not read as theirs.
 *
 * `embedded` = a wrapper (Story, Email) owns the ground, so this drops its background.
 * `deep` = the blue ground, for end cards and frames that carry white type.
 */
export const Canvas: React.FC<{
  children: React.ReactNode;
  style?: React.CSSProperties;
  embedded?: boolean;
  deep?: boolean;
}> = ({children, style, embedded, deep}) => (
  <AbsoluteFill
    style={{
      background: embedded ? 'transparent' : deep ? GRADIENT.groundDeep : GRADIENT.ground,
      fontFamily: SANS,
      color: COLOR.ink,
      ...style,
    }}
  >
    {children}
  </AbsoluteFill>
);
