import React from 'react';
import {COLOR} from '../brand';

/**
 * The hero schematic: water through a channel, LED UV-C igniting across it, what's in
 * the water not making it past the band.
 *
 * It is deliberately a DIAGRAM, not a render of hardware. Nothing here claims to be what
 * a Canopus reactor looks like — see README, "Never let a model draw the product".
 *
 * `on` (0→1) is how lit the array is; the composition owns that ramp.
 */
const W = 820;
const H = 220;
const BAND_X = 430;
const BAND_W = 84;

type P = {kind: 'water' | 'bug'; y: number; speed: number; r: number; offset: number};

const PARTICLES: P[] = [
  {kind: 'water', y: 72, speed: 3.1, r: 6, offset: 0},
  {kind: 'bug', y: 104, speed: 2.6, r: 9, offset: 120},
  {kind: 'water', y: 138, speed: 3.6, r: 5, offset: 260},
  {kind: 'bug', y: 78, speed: 2.9, r: 7, offset: 420},
  {kind: 'water', y: 158, speed: 2.8, r: 7, offset: 520},
  {kind: 'bug', y: 132, speed: 3.3, r: 8, offset: 640},
  {kind: 'water', y: 96, speed: 2.4, r: 5, offset: 760},
  {kind: 'bug', y: 150, speed: 3.0, r: 7, offset: 880},
  {kind: 'water', y: 118, speed: 3.4, r: 6, offset: 960},
];

export const FlowChannel: React.FC<{frame: number; on: number; width?: number}> = ({
  frame,
  on,
  width = W,
}) => {
  const scale = width / W;
  return (
    <svg width={width} height={H * scale} viewBox={`0 0 ${W} ${H}`} style={{display: 'block', overflow: 'visible'}}>
      <defs>
        <linearGradient id="pipe" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EDF6FD" />
        </linearGradient>
        <radialGradient id="beamglow">
          <stop offset="0%" stopColor={COLOR.beam} stopOpacity="0.95" />
          <stop offset="60%" stopColor={COLOR.beam} stopOpacity="0.3" />
          <stop offset="100%" stopColor={COLOR.beam} stopOpacity="0" />
        </radialGradient>
        <clipPath id="bore">
          <rect x="8" y="28" width={W - 16} height={H - 56} rx={(H - 56) / 2} />
        </clipPath>
      </defs>

      {/* channel body */}
      <rect x="0" y="20" width={W} height={H - 40} rx={(H - 40) / 2} fill="url(#pipe)" stroke={`${COLOR.blue}55`} strokeWidth="3" />

      <g clipPath="url(#bore)">
        {/* UV field inside the bore */}
        <ellipse
          cx={BAND_X + BAND_W / 2}
          cy={H / 2}
          rx={BAND_W * 2.4}
          ry={H / 2}
          fill="url(#beamglow)"
          opacity={on}
        />
        <rect
          x={BAND_X}
          y="28"
          width={BAND_W}
          height={H - 56}
          fill={COLOR.beam}
          opacity={0.5 * on}
        />

        {PARTICLES.map((p, i) => {
          const x = ((frame * p.speed + p.offset) % (W + 160)) - 80;
          const past = Math.max(0, x - (BAND_X + BAND_W / 2));
          // What's in the water doesn't clear the band once the array is lit.
          const kill = p.kind === 'bug' ? Math.max(0, 1 - (past / 60) * on) : 1;
          const lit = x > BAND_X - 40 && x < BAND_X + BAND_W + 80 ? on : 0;
          if (p.kind === 'bug') {
            return (
              <g key={i} opacity={kill}>
                <circle
                  cx={x}
                  cy={p.y}
                  r={p.r * (0.4 + 0.6 * kill)}
                  fill="none"
                  stroke={lit ? COLOR.beam : COLOR.muted}
                  strokeWidth="3"
                />
                <circle cx={x} cy={p.y} r={p.r * 0.28} fill={lit ? COLOR.beam : COLOR.muted} />
              </g>
            );
          }
          return (
            <circle
              key={i}
              cx={x}
              cy={p.y}
              r={p.r}
              fill={COLOR.blue}
              opacity={0.45 + 0.55 * lit}
            />
          );
        })}
      </g>

      {/* LED emitters, top and bottom of the band */}
      {[0, 1, 2, 3].map((i) => {
        const litAt = Math.max(0, Math.min(1, on * 4 - i));
        return (
          <g key={i}>
            {[26, H - 32].map((y) => (
              <rect
                key={y}
                x={BAND_X + 6 + i * 19}
                y={y}
                width="13"
                height="6"
                rx="3"
                fill={COLOR.blue}
                opacity={0.22 + 0.78 * litAt}
              />
            ))}
          </g>
        );
      })}

      {/* flow direction */}
      <path d={`M 24 ${H / 2} l 26 0`} stroke={COLOR.muted} strokeWidth="2" strokeLinecap="round" opacity="0.7" />
      <path d={`M ${W - 50} ${H / 2} l 26 0 m -8 -7 l 8 7 l -8 7`} stroke={COLOR.muted} strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
    </svg>
  );
};
