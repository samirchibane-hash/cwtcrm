import React from 'react';
import {COLOR, RADIUS} from '../brand';

/** Audience tag — pale, quiet, and always present so a frame says which seat it addresses. */
export const Pill: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({
  children,
  style,
}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      padding: '12px 24px',
      borderRadius: RADIUS.pill,
      background: COLOR.ice,
      border: `1.5px solid ${COLOR.line}`,
      color: COLOR.blue,
      fontSize: 24,
      fontWeight: 600,
      ...style,
    }}
  >
    <span style={{width: 10, height: 10, borderRadius: 999, background: COLOR.orange}} />
    {children}
  </div>
);

/**
 * Model chip — orange block, white type. Lifted from the published posts, where the SKU
 * sits directly above the headline (e.g. "C-UV200P" over "Elevate Beverage Safety…").
 */
export const ModelChip: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({
  children,
  style,
}) => (
  <div
    style={{
      display: 'inline-block',
      padding: '8px 18px',
      borderRadius: RADIUS.sm,
      background: COLOR.orange,
      color: COLOR.paper,
      fontSize: 26,
      fontWeight: 700,
      letterSpacing: '0.02em',
      // A SKU chip never wraps — "C-UV200P · 2 GPM" broken over two lines reads as a bug.
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);
