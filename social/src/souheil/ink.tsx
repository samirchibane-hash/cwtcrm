/**
 * The Ink & Marker animation kit — everything here is DRAWN ON, stroke by stroke, the way a
 * whiteboard animator would ink it live. Lines come from roughjs (hand-drawn wobble, fixed
 * seeds so every render is identical) and reveal with @remotion/paths' evolvePath.
 *
 * Timing contract: every primitive takes `start` (local frame) and draws over `dur` frames.
 * Beats pass word-anchored starts so a tick lands on the word, not near it.
 */
import React, {useMemo} from 'react';
import rough from 'roughjs';
import {evolvePath} from '@remotion/paths';
import {interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import type {Theme} from './theme';

const gen = rough.generator();
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

type Drawable = ReturnType<typeof gen.line>;
type Opts = {seed: number; roughness?: number; bowing?: number; strokeWidth?: number};

/** roughjs → plain SVG path strings (stroke only; fills are separate highlighter washes). */
export const roughPaths = (make: (o: Record<string, unknown>) => Drawable, {seed, roughness = 1.4, bowing = 1.2, strokeWidth = 4}: Opts) =>
  gen.toPaths(make({seed, roughness, bowing, strokeWidth, disableMultiStroke: false})).map((p) => p.d);

const drawP = (frame: number, start: number, dur: number) =>
  interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});

/** One or more paths inked on in sequence (multi-stroke roughjs output draws stroke by stroke). */
export const Ink: React.FC<{
  paths: string[];
  start: number;
  dur: number;
  color: string;
  width?: number;
  viewBox: string;
  style?: React.CSSProperties;
}> = ({paths, start, dur, color, width = 5, viewBox, style}) => {
  const frame = useCurrentFrame();
  const per = dur / Math.max(1, paths.length);
  return (
    <svg viewBox={viewBox} style={{position: 'absolute', overflow: 'visible', ...style}}>
      {paths.map((d, k) => {
        const p = drawP(frame, start + k * per, per);
        if (p <= 0) return null;
        const {strokeDasharray, strokeDashoffset} = evolvePath(p, d);
        return (
          <path key={k} d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />
        );
      })}
    </svg>
  );
};

/** Handwriting: text revealed left→right with a soft pen edge, as if written at speed. */
export const HandText: React.FC<{start: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({
  start,
  dur = 14,
  children,
  style,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: Easing.out(Easing.quad)});
  return (
    <span
      style={{
        display: 'inline-block',
        WebkitMaskImage: `linear-gradient(90deg, #000 ${p * 112 - 12}%, transparent ${p * 112}%)`,
        maskImage: `linear-gradient(90deg, #000 ${p * 112 - 12}%, transparent ${p * 112}%)`,
        ...style,
      }}
    >
      {children}
    </span>
  );
};

/**
 * Brush reveal: a fat marker stroke zig-zags across the frame and the scene appears where
 * it has painted. Returns CSS mask props for any element (video, image, card).
 */
export function brushMask(frame: number, start: number, dur: number, w: number, h: number, seed = 7): React.CSSProperties {
  const p = interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  if (p >= 1) return {};
  const rows = 5;
  const pts: [number, number][] = [];
  for (let r = 0; r <= rows; r++) {
    const y = (r / rows) * h;
    pts.push(r % 2 ? [w * 1.15, y] : [-w * 0.15, y]);
  }
  const d = roughPaths((o) => gen.linearPath(pts, o), {seed, roughness: 2.2, strokeWidth: 1})[0];
  const {strokeDasharray, strokeDashoffset} = evolvePath(p, d);
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' preserveAspectRatio='none'><path d='${d}' fill='none' stroke='black' stroke-width='${(h / rows) * 1.45}' stroke-linecap='round' stroke-linejoin='round' stroke-dasharray='${strokeDasharray}' stroke-dashoffset='${strokeDashoffset}'/></svg>`;
  const url = `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  return {WebkitMaskImage: url, maskImage: url, WebkitMaskSize: '100% 100%', maskSize: '100% 100%'};
}

/** A rough box drawn around a block — hand-ruled frame for cards and labels. */
export const InkBox: React.FC<{w: number; h: number; start: number; dur?: number; color: string; seed?: number; width?: number}> = ({
  w,
  h,
  start,
  dur = 12,
  color,
  seed = 3,
  width = 5,
}) => {
  const paths = useMemo(() => roughPaths((o) => gen.rectangle(4, 4, w - 8, h - 8, o), {seed, roughness: 1.1}), [w, h, seed]);
  return <Ink paths={paths} start={start} dur={dur} color={color} width={width} viewBox={`0 0 ${w} ${h}`} style={{left: 0, top: 0, width: w, height: h}} />;
};

/** Underline that swipes under a word, slightly wavy. */
export const InkUnderline: React.FC<{w: number; start: number; color: string; seed?: number; width?: number}> = ({w, start, color, seed = 11, width = 7}) => {
  const paths = useMemo(() => roughPaths((o) => gen.curve([[0, 10], [w * 0.35, 4], [w * 0.7, 12], [w, 6]], o), {seed, roughness: 0.9}), [w, seed]);
  return <Ink paths={paths.slice(0, 1)} start={start} dur={9} color={color} width={width} viewBox={`0 0 ${w} 20`} style={{left: 0, bottom: -14, width: w, height: 20}} />;
};

/** The scribble that crosses something out — three fast diagonal passes. */
export const InkStrike: React.FC<{w: number; h: number; start: number; color: string}> = ({w, h, start, color}) => {
  const paths = useMemo(
    () => roughPaths((o) => gen.linearPath([[-10, h * 0.62], [w + 10, h * 0.38], [-6, h * 0.55], [w + 6, h * 0.45]], o), {seed: 21, roughness: 1.6}),
    [w, h],
  );
  return <Ink paths={paths.slice(0, 1)} start={start} dur={8} color={color} width={10} viewBox={`0 0 ${w} ${h}`} style={{left: 0, top: 0, width: w, height: h}} />;
};

/** A tick inside a hand-drawn box. Box draws first, the tick lands on `tickAt`. */
export const InkCheck: React.FC<{size: number; boxAt: number; tickAt: number; theme: Theme; seed: number}> = ({size, boxAt, tickAt, theme, seed}) => {
  const box = useMemo(() => roughPaths((o) => gen.rectangle(3, 3, size - 6, size - 6, o), {seed, roughness: 1.3}), [size, seed]);
  const tick = useMemo(
    () => roughPaths((o) => gen.linearPath([[size * 0.18, size * 0.52], [size * 0.42, size * 0.8], [size * 0.95, size * -0.05]], o), {seed: seed + 1, roughness: 0.8}),
    [size, seed],
  );
  const frame = useCurrentFrame();
  const wash = interpolate(frame, [tickAt, tickAt + 5], [0, 1], clamp);
  return (
    <div style={{position: 'relative', width: size, height: size, flex: 'none'}}>
      <div style={{position: 'absolute', inset: size * 0.12, backgroundColor: theme.accent, opacity: wash * 0.9, transform: `rotate(-4deg) scale(${0.6 + 0.4 * wash})`}} />
      <Ink paths={box} start={boxAt} dur={8} color={theme.ink} width={4} viewBox={`0 0 ${size} ${size}`} style={{inset: 0, width: size, height: size}} />
      <Ink paths={tick.slice(0, 1)} start={tickAt} dur={5} color={theme.ink} width={7} viewBox={`0 0 ${size} ${size}`} style={{inset: 0, width: size, height: size}} />
    </div>
  );
};

/**
 * Gantt chart inked onto a whiteboard card: axes draw first, then each bar is outlined and
 * highlighter-filled on its trigger frame — the plan "growing" as he lists the planning.
 */
export const InkGantt: React.FC<{bars: {at: number; from: number; len: number}[]; theme: Theme; w: number; h: number}> = ({bars, theme, w, h}) => {
  const frame = useCurrentFrame();
  const pad = w * 0.08;
  const rowH = (h - pad * 2) / Math.max(4, bars.length);
  const axes = useMemo(() => roughPaths((o) => gen.linearPath([[pad, pad * 0.6], [pad, h - pad], [w - pad * 0.5, h - pad]], o), {seed: 31, roughness: 1}), [w, h, pad]);
  const grid = useMemo(
    () => Array.from({length: 5}, (_, k) => roughPaths((o) => gen.line(pad + ((w - pad * 1.5) * (k + 1)) / 5, pad * 0.6, pad + ((w - pad * 1.5) * (k + 1)) / 5, h - pad, o), {seed: 40 + k, roughness: 0.6})[0]),
    [w, h, pad],
  );
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <Ink paths={grid} start={4} dur={10} color={theme.second} width={1.5} viewBox={`0 0 ${w} ${h}`} style={{inset: 0, width: w, height: h, opacity: 0.45}} />
      <Ink paths={axes.slice(0, 1)} start={0} dur={10} color={theme.ink} width={5} viewBox={`0 0 ${w} ${h}`} style={{inset: 0, width: w, height: h}} />
      {bars.map((b, k) => {
        const x = pad + (w - pad * 1.5) * b.from;
        const bw = (w - pad * 1.5) * b.len;
        const y = pad * 0.6 + rowH * k + rowH * 0.2;
        const bh = rowH * 0.6;
        const grow = interpolate(frame, [b.at, b.at + 8], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
        const outline = roughPaths((o) => gen.rectangle(x, y, bw, bh, o), {seed: 60 + k, roughness: 1.2});
        return (
          <React.Fragment key={k}>
            <div style={{position: 'absolute', left: x, top: y + bh * 0.15, width: bw * grow, height: bh * 0.7, backgroundColor: theme.accent, opacity: 0.85, transform: 'rotate(-0.6deg)'}} />
            <Ink paths={outline} start={b.at} dur={8} color={theme.ink} width={3.5} viewBox={`0 0 ${w} ${h}`} style={{inset: 0, width: w, height: h}} />
          </React.Fragment>
        );
      })}
    </div>
  );
};

/** Speed lines trailing a running group — dashes that streak and re-ink on a loop. */
export const SpeedLines: React.FC<{w: number; h: number; color: string}> = ({w, h, color}) => {
  const frame = useCurrentFrame();
  const lines = useMemo(
    () => Array.from({length: 6}, (_, k) => roughPaths((o) => gen.line(w * 0.05, h * (0.2 + k * 0.12), w * (0.55 + (k % 3) * 0.12), h * (0.2 + k * 0.12) + 4, o), {seed: 80 + k, roughness: 1.5})[0]),
    [w, h],
  );
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{position: 'absolute', inset: 0, width: w, height: h, overflow: 'visible'}}>
      {lines.map((d, k) => {
        const cycle = ((frame + k * 5) % 18) / 18; // each streak re-inks every 0.6 s
        const {strokeDasharray, strokeDashoffset} = evolvePath(Math.min(1, cycle * 1.6), d);
        return <path key={k} d={d} fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" opacity={1 - cycle} strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />;
      })}
    </svg>
  );
};

/** Hand-drawn lightbulb that inks on, then lights (highlighter glow + rays). */
export const InkBulb: React.FC<{size: number; start: number; lightAt: number; offAt?: number; theme: Theme}> = ({size, start, lightAt, offAt, theme}) => {
  const frame = useCurrentFrame();
  const s = size;
  const glass = useMemo(() => roughPaths((o) => gen.path(`M ${s * 0.32} ${s * 0.68} C ${s * 0.1} ${s * 0.5}, ${s * 0.15} ${s * 0.12}, ${s * 0.5} ${s * 0.1} C ${s * 0.85} ${s * 0.12}, ${s * 0.9} ${s * 0.5}, ${s * 0.68} ${s * 0.68} Z`, o), {seed: 91, roughness: 1}), [s]);
  const base = useMemo(() => [0, 1, 2].map((k) => roughPaths((o) => gen.line(s * 0.33, s * (0.73 + k * 0.06), s * 0.67, s * (0.73 + k * 0.06), o), {seed: 95 + k, roughness: 0.8})[0]), [s]);
  const rays = useMemo(
    () => Array.from({length: 7}, (_, k) => {
      const a = Math.PI * (1.05 + (k * 0.9) / 6);
      return roughPaths((o) => gen.line(s * 0.5 + Math.cos(a) * s * 0.5, s * 0.38 + Math.sin(a) * s * 0.5, s * 0.5 + Math.cos(a) * s * 0.66, s * 0.38 + Math.sin(a) * s * 0.66, o), {seed: 100 + k, roughness: 0.6})[0];
    }),
    [s],
  );
  const crack = useMemo(() => roughPaths((o) => gen.linearPath([[s * 0.42, s * 0.14], [s * 0.5, s * 0.3], [s * 0.44, s * 0.4], [s * 0.55, s * 0.55]], o), {seed: 120, roughness: 1.2}), [s]);
  // Lights up, then — if offAt — flickers twice and dies.
  const on = interpolate(frame, [lightAt, lightAt + 6], [0, 1], clamp);
  const flicker = offAt != null && frame >= offAt && frame < offAt + 8 ? (Math.floor((frame - offAt) / 2) % 2 ? 0.25 : 1) : 1;
  const off = offAt != null ? interpolate(frame, [offAt + 8, offAt + 12], [1, 0], clamp) : 1;
  const glow = on * flicker * off;
  return (
    <div style={{position: 'relative', width: s, height: s}}>
      <div style={{position: 'absolute', left: s * 0.18, top: s * 0.08, width: s * 0.64, height: s * 0.6, borderRadius: '50%', backgroundColor: theme.accent, opacity: glow * 0.9, transform: `scale(${0.7 + 0.3 * glow})`}} />
      <Ink paths={glass} start={start} dur={14} color={theme.ink} width={6} viewBox={`0 0 ${s} ${s}`} style={{inset: 0, width: s, height: s}} />
      <Ink paths={base} start={start + 12} dur={8} color={theme.ink} width={6} viewBox={`0 0 ${s} ${s}`} style={{inset: 0, width: s, height: s}} />
      <div style={{opacity: glow > 0.5 ? 1 : 0}}>
        <Ink paths={rays} start={lightAt} dur={8} color={theme.ink} width={5} viewBox={`0 0 ${s} ${s}`} style={{inset: 0, width: s, height: s}} />
      </div>
      {offAt != null && <Ink paths={crack.slice(0, 1)} start={offAt + 10} dur={5} color={theme.ink} width={5} viewBox={`0 0 ${s} ${s}`} style={{inset: 0, width: s, height: s}} />}
    </div>
  );
};

/** A rising line chart that inks itself one segment per trigger frame — "quarters looked solid". */
export const InkLineChart: React.FC<{rises: number[]; theme: Theme; w: number; h: number}> = ({rises, theme, w, h}) => {
  const frame = useCurrentFrame();
  const pad = w * 0.08;
  const axes = useMemo(() => roughPaths((o) => gen.linearPath([[pad, pad * 0.5], [pad, h - pad], [w - pad * 0.4, h - pad]], o), {seed: 131, roughness: 1}), [w, h, pad]);
  // Up-and-to-the-right with a small dip in each step, so it reads as a real chart, not a ramp.
  const n = rises.length;
  const pts: [number, number][] = [[pad * 1.4, h - pad * 1.6]];
  for (let k = 1; k <= n; k++) {
    const x = pad * 1.4 + ((w - pad * 2.6) * k) / n;
    const y = h - pad * 1.6 - ((h - pad * 2.6) * k) / n + (k < n ? (k % 2 ? 1 : -0.4) * h * 0.04 : 0);
    pts.push([x, y]);
  }
  const segs = useMemo(() => pts.slice(1).map((p, k) => roughPaths((o) => gen.line(pts[k][0], pts[k][1], p[0], p[1], o), {seed: 140 + k, roughness: 1})[0]), [w, h, n]); // eslint-disable-line react-hooks/exhaustive-deps
  const last = pts[pts.length - 1];
  const dot = interpolate(frame, [rises[n - 1] + 6, rises[n - 1] + 12], [0, 1], clamp);
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      <Ink paths={axes.slice(0, 1)} start={0} dur={10} color={theme.ink} width={5} viewBox={`0 0 ${w} ${h}`} style={{inset: 0, width: w, height: h}} />
      {segs.map((d, k) => (
        <Ink key={k} paths={[d]} start={rises[k]} dur={8} color={theme.ink} width={7} viewBox={`0 0 ${w} ${h}`} style={{inset: 0, width: w, height: h}} />
      ))}
      <div style={{position: 'absolute', left: last[0] - w * 0.04, top: last[1] - w * 0.04, width: w * 0.08, height: w * 0.08, borderRadius: '50%', backgroundColor: theme.accent, transform: `scale(${dot})`, border: `4px solid ${theme.ink}`}} />
    </div>
  );
};

/** An org chart that grows a layer per trigger frame — processes, procedures, layers of management. */
export const InkOrgChart: React.FC<{levels: {at: number; count: number}[]; theme: Theme; w: number; h: number}> = ({levels, theme, w, h}) => {
  const rowH = h / levels.length;
  const boxH = rowH * 0.5;
  const layout = levels.map((lv, r) => {
    const bw = Math.min(w * 0.22, (w * 0.9) / lv.count - w * 0.02);
    return Array.from({length: lv.count}, (_, k) => ({x: (w * (k + 0.5)) / lv.count - bw / 2, y: rowH * r + rowH * 0.25, bw}));
  });
  const paths = useMemo(
    () =>
      layout.map((row, r) => {
        const boxes = row.map((b, k) => roughPaths((o) => gen.rectangle(b.x, b.y, b.bw, boxH, o), {seed: 200 + r * 10 + k, roughness: 1.1})[0]);
        if (r === 0) return boxes;
        // connectors: from the centre of the row above down to each box
        const busY = rowH * r + rowH * 0.08;
        const parentY = layout[r - 1][0].y + boxH;
        const xs = row.map((b) => b.x + b.bw / 2);
        const links = [
          roughPaths((o) => gen.line(w / 2, parentY, w / 2, busY, o), {seed: 250 + r, roughness: 0.6})[0],
          roughPaths((o) => gen.line(Math.min(...xs), busY, Math.max(...xs), busY, o), {seed: 260 + r, roughness: 0.6})[0],
          ...xs.map((x, k) => roughPaths((o) => gen.line(x, busY, x, row[k].y, o), {seed: 270 + r * 10 + k, roughness: 0.6})[0]),
        ];
        return [...links, ...boxes];
      }),
    [w, h, levels.length], // eslint-disable-line react-hooks/exhaustive-deps
  );
  return (
    <div style={{position: 'relative', width: w, height: h}}>
      {paths.map((ps, r) => (
        <Ink key={r} paths={ps} start={levels[r].at} dur={Math.min(14, 4 + ps.length * 1.5)} color={theme.ink} width={3.5} viewBox={`0 0 ${w} ${h}`} style={{inset: 0, width: w, height: h}} />
      ))}
    </div>
  );
};
