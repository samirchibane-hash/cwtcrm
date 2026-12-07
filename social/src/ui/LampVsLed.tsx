import React from 'react';
import {COLOR} from '../brand';

/**
 * Category glyphs, not products: a generic mercury quartz lamp (what the industry is
 * moving off) above a generic LED array. Neither is a picture of anyone's hardware —
 * see README, "Never let a model draw the product".
 *
 * Stacked rather than side by side: a wide thin strip leaves a square frame empty, and
 * top-to-bottom reads as "this replaces that".
 *
 * `on` (0→1) swaps the emphasis: the lamp goes cold, the array lights.
 */
export const LampVsLed: React.FC<{on: number; width?: number}> = ({on, width = 700}) => {
  const W = 560;
  const VB_Y = 8;
  const VB_H = 366;
  const scale = width / W;
  const lampDim = 1 - 0.72 * on;
  const cx = 280;
  return (
    <svg
      width={width}
      height={VB_H * scale}
      viewBox={`0 ${VB_Y} ${W} ${VB_H}`}
      style={{display: 'block', overflow: 'visible'}}
    >
      <defs>
        <radialGradient id="ledglow">
          <stop offset="0%" stopColor={COLOR.beam} stopOpacity="0.9" />
          <stop offset="100%" stopColor={COLOR.beam} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* mercury lamp */}
      <g opacity={lampDim}>
        <rect x={cx - 130} y="32" width="260" height="52" rx="26" fill={COLOR.paper} stroke={COLOR.line} strokeWidth="2" />
        <rect x={cx - 116} y="47" width="17" height="22" rx="4" fill={COLOR.muted} />
        <rect x={cx + 99} y="47" width="17" height="22" rx="4" fill={COLOR.muted} />
        <circle cx={cx} cy="58" r="15" fill="none" stroke={COLOR.muted} strokeWidth="2" />
        <text x={cx} y="64" textAnchor="middle" fontSize="16" fontWeight="700" fill={COLOR.muted} fontFamily="inherit">
          Hg
        </text>
        <text
          x={cx}
          y="122"
          textAnchor="middle"
          fontSize="21"
          fontWeight="600"
          letterSpacing="0.12em"
          fill={COLOR.muted}
          fontFamily="inherit"
        >
          MERCURY LAMP
        </text>
      </g>
      {/* struck through as the array takes over — orange is the one thing the eye should land on */}
      <path
        d={`M ${cx - 148} 98 L ${cx + 148} 18`}
        stroke={COLOR.orange}
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray="308"
        strokeDashoffset={308 * (1 - on)}
        opacity={on}
      />

      <path
        d={`M ${cx} 158 l 0 52 m -11 -13 l 11 13 l 11 -13`}
        stroke={COLOR.muted}
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
      />

      {/* LED array */}
      <g>
        <ellipse cx={cx} cy="272" rx="180" ry="96" fill="url(#ledglow)" opacity={0.5 * on} />
        <rect
          x={cx - 126}
          y="242"
          width="252"
          height="60"
          rx="16"
          fill={COLOR.paper}
          stroke={COLOR.blue}
          strokeWidth="2.5"
          opacity={0.55 + 0.45 * on}
        />
        {[0, 1, 2, 3].map((i) => {
          const lit = Math.max(0, Math.min(1, on * 4 - i));
          return (
            <g key={i}>
              <circle cx={cx - 90 + i * 60} cy="272" r="26" fill={COLOR.beam} opacity={0.5 * lit} />
              <circle cx={cx - 90 + i * 60} cy="272" r="15" fill={COLOR.blue} opacity={0.2 + 0.8 * lit} />
            </g>
          );
        })}
        <text
          x={cx}
          y="348"
          textAnchor="middle"
          fontSize="23"
          fontWeight="700"
          letterSpacing="0.12em"
          fill={COLOR.blue}
          fontFamily="inherit"
        >
          LED UV-C
        </text>
      </g>
    </svg>
  );
};
