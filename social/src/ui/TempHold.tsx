import React from 'react';
import {COLOR} from '../brand';

const Thermo: React.FC<{x: number; label: string; fill: number}> = ({x, label, fill}) => (
  <g>
    <rect x={x - 13} y="18" width="26" height="86" rx="13" fill={COLOR.paper} stroke={COLOR.line} strokeWidth="2" />
    <circle cx={x} cy="116" r="22" fill={COLOR.paper} stroke={COLOR.line} strokeWidth="2" />
    <circle cx={x} cy="116" r="13" fill={COLOR.blue} opacity={fill} />
    <rect x={x - 5} y={54} width="10" height="58" rx="5" fill={COLOR.blue} opacity={fill} />
    <text
      x={x}
      y="164"
      textAnchor="middle"
      fontSize="20"
      fontWeight="600"
      letterSpacing="0.1em"
      fill={COLOR.muted}
      fontFamily="inherit"
    >
      {label}
    </text>
  </g>
);

/**
 * Inlet and outlet at the same reading, with an equals sign between them.
 *
 * Deliberately no degrees: the claim is "unchanged", and printing a number would be
 * printing a measurement nobody took.
 */
export const TempHold: React.FC<{on: number; width?: number}> = ({on, width = 480}) => {
  const W = 480;
  const H = 180;
  const scale = width / W;
  return (
    <svg width={width} height={H * scale} viewBox={`0 0 ${W} ${H}`} style={{display: 'block', overflow: 'visible'}}>
      <Thermo x={70} label="INLET" fill={0.35 + 0.65 * on} />
      <g opacity={on}>
        <rect x="216" y="74" width="48" height="7" rx="3.5" fill={COLOR.blue} />
        <rect x="216" y="94" width="48" height="7" rx="3.5" fill={COLOR.blue} />
      </g>
      <Thermo x={410} label="OUTLET" fill={0.35 + 0.65 * on} />
    </svg>
  );
};
