import React from 'react';
import {COLOR} from '../brand';

/**
 * Service life, drawn as two tracks: a lamp-based unit interrupted by replacements, and
 * one continuous Canopus track. No numbers on the axis — the claim is "no replacements",
 * not a benchmark, and inventing a benchmark chart would be inventing data.
 *
 * `on` (0→1) draws the tracks in.
 */
export const LifeBar: React.FC<{on: number; width?: number}> = ({on, width = 620}) => {
  const W = 620;
  const H = 260;
  const scale = width / W;
  const track = 470;
  const stops = [0.22, 0.44, 0.66, 0.88];
  return (
    <svg width={width} height={H * scale} viewBox={`0 0 ${W} ${H}`} style={{display: 'block', overflow: 'visible'}}>
      <text x="0" y="28" fontSize="19" fontWeight="600" fill={COLOR.muted} letterSpacing="0.1em" fontFamily="inherit">
        LAMP-BASED
      </text>
      <rect x="0" y="48" width={track} height="18" rx="9" fill={COLOR.ice} />
      <rect x="0" y="48" width={track * Math.min(1, on * 1.2)} height="18" rx="9" fill={COLOR.line} />
      {stops.map((s, i) => {
        const shown = Math.max(0, Math.min(1, on * 1.2 - s));
        return (
          <g key={i} opacity={shown}>
            <circle cx={track * s} cy="57" r="16" fill={COLOR.paper} stroke={COLOR.orange} strokeWidth="2.5" />
            <path
              d={`M ${track * s - 6} 51 l 12 12 M ${track * s + 6} 51 l -12 12`}
              stroke={COLOR.orange}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        );
      })}
      <text x="0" y="104" fontSize="21" fontWeight="500" fill={COLOR.muted} fontFamily="inherit">
        Lamp swap, sleeve clean, disposal
      </text>

      <text x="0" y="168" fontSize="19" fontWeight="700" fill={COLOR.blue} letterSpacing="0.1em" fontFamily="inherit">
        CANOPUS LED UV-C
      </text>
      <rect x="0" y="188" width={track} height="18" rx="9" fill={COLOR.ice} />
      <rect x="0" y="188" width={track * on} height="18" rx="9" fill={COLOR.blue} />
      <rect x="0" y="188" width={track * on} height="18" rx="9" fill={COLOR.beam} opacity="0.3" />
      <text x="0" y="244" fontSize="21" fontWeight="500" fill={COLOR.ink} opacity={on} fontFamily="inherit">
        Rated for the life of the product
      </text>
    </svg>
  );
};
