import React from 'react';
import {COLOR} from '../brand';

/**
 * Service life on a real years axis: a mercury lamp replaced every year against one
 * LED Light Engine running 5–7 years.
 *
 * Unlike LifeBar (which deliberately has no numbers), this one draws a scale — both figures
 * are Samir's sign-off of 2026-11-08 (CLAIMS.ledLife / CLAIMS.lampYearly). The LED track is
 * solid to year 5 and a range band from 5 to 7: the claim is a range, so the art doesn't
 * pretend every engine reaches 7.
 *
 * Orange is spent once — on the "5–7 years" bracket. Lamp swaps are muted, not alarming.
 * `on` (0→1) sweeps time across the axis.
 */
const W = 900;
const H = 330;
const X0 = 20;
const TRACK = 840;
const YEARS = 7;
const x = (yr: number) => X0 + (yr / YEARS) * TRACK;

export const LifeYears: React.FC<{on: number; width?: number}> = ({on, width = W}) => {
  const scale = width / W;
  const t = on * YEARS; // years elapsed
  const ledSolid = Math.min(t, 5);
  const ledRange = Math.max(0, Math.min(t, 7) - 5);
  const bracket = Math.max(0, Math.min(1, (t - 5) / 1.2));
  return (
    <svg width={width} height={H * scale} viewBox={`0 0 ${W} ${H}`} style={{display: 'block', overflow: 'visible'}}>
      {/* Lamp row */}
      <text x={X0} y="26" fontSize="21" fontWeight="600" fill={COLOR.muted} letterSpacing="0.1em" fontFamily="inherit">
        STANDARD MERCURY UV LAMP
      </text>
      <rect x={X0} y="44" width={TRACK} height="18" rx="9" fill={COLOR.ice} />
      <rect x={X0} y="44" width={Math.max(0, x(t) - X0)} height="18" rx="9" fill={COLOR.line} />
      {[1, 2, 3, 4, 5, 6].map((yr) => {
        const shown = Math.max(0, Math.min(1, (t - yr) * 3));
        return (
          <g key={yr} opacity={shown}>
            <circle cx={x(yr)} cy="53" r="16" fill={COLOR.paper} stroke={COLOR.muted} strokeWidth="2.5" />
            <path
              d={`M ${x(yr) - 6} 47 l 12 12 M ${x(yr) + 6} 47 l -12 12`}
              stroke={COLOR.muted}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        );
      })}
      <text x={X0} y="100" fontSize="22" fontWeight="500" fill={COLOR.muted} fontFamily="inherit">
        Replaced every year
      </text>

      {/* LED row */}
      <text x={X0} y="158" fontSize="21" fontWeight="700" fill={COLOR.blue} letterSpacing="0.1em" fontFamily="inherit">
        CANOPUS LED LIGHT ENGINE
      </text>
      <rect x={X0} y="176" width={TRACK} height="18" rx="9" fill={COLOR.ice} />
      <rect x={X0} y="176" width={x(ledSolid) - X0} height="18" rx="9" fill={COLOR.blue} />
      {ledRange > 0 && (
        <rect x={x(5) - 9} y="176" width={x(5 + ledRange) - x(5) + 9} height="18" rx="9" fill={COLOR.blue} opacity="0.4" />
      )}
      {/* 5–7 bracket — the one orange in the frame */}
      <g opacity={bracket}>
        <path
          d={`M ${x(5)} 222 l 0 12 L ${x(7)} 234 l 0 -12`}
          fill="none"
          stroke={COLOR.orange}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <text x={(x(5) + x(7)) / 2} y="266" textAnchor="middle" fontSize="28" fontWeight="800" fill={COLOR.orange} fontFamily="inherit">
          5–7 years
        </text>
      </g>
      <text x={X0} y="232" fontSize="22" fontWeight="500" fill={COLOR.ink} opacity={Math.min(1, t)} fontFamily="inherit">
        Lit only while water flows
      </text>

      {/* Years axis */}
      <line x1={X0} y1="300" x2={X0 + TRACK} y2="300" stroke={COLOR.line} strokeWidth="2" />
      {Array.from({length: YEARS + 1}, (_, yr) => (
        <g key={yr}>
          <line x1={x(yr)} y1="294" x2={x(yr)} y2="306" stroke={COLOR.line} strokeWidth="2" />
          <text x={x(yr)} y="328" textAnchor="middle" fontSize="19" fontWeight="600" fill={COLOR.muted} fontFamily="inherit">
            {yr === 0 ? 'Install' : `Yr ${yr}`}
          </text>
        </g>
      ))}
    </svg>
  );
};
