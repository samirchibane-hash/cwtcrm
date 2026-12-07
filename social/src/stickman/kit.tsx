/**
 * Stickman series kit — the format's building blocks, shared by episodes from Ep02 on
 * (Ep01.tsx predates it and still carries its own copies; migrate it when next touched).
 *
 * Limited animation: held keyframes, drawn mouths flapping on WhisperX word timings over
 * plates whose original mouths were erased (scripts/stickman/erase.py), takes that snap
 * with a punch-in and shake, one caption word at a time. Products are live CAD overlays.
 */
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {CARTOON, COLOR, FPS} from '../brand';
import {SANS} from '../fonts';
import {SNAP} from '../motion';
import {Studio} from '../three/Studio';
import {Loaded} from '../three/Lineup';

export const f = (s: number) => Math.round(s * FPS);
export const GL = {antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05};

/** Art is 768×1344 (shown from the 2× upscale). Map art px → 1080×1920 frame px (cover-fit). */
export const AS = 1920 / 1344;
export const AX = (1080 - 768 * AS) / 2;
export const px = (x: number, y: number) => [x * AS + AX, y * AS] as const;

export type Line = {who: string; file: string; dur: number; words: {w: string; s: number; e: number}[]};
export type Say = {id: string; at: number; beat?: string; who?: string};
export type MouthSpec = {x: number; y: number; w: number; mood: number};
export type Rest = 'mood' | 'O' | 'shut';

/**
 * One episode's speech: mouth openness and the caption word, both from the same timings.
 * openness: -1 = not speaking, 0 = closed between words, 1..3 = small/mid/wide; inside a
 * word the shape changes every 3 frames through a varied cycle (no metronome).
 */
const CYCLE = [2, 3, 1, 2, 3, 0, 2, 1];
export const speech = (lines: Record<string, Line>, say: Say[], show: Record<string, string> = {}) => {
  const openness = (g: number, beat: string, who: string) => {
    const t = g / FPS;
    for (const sy of say) {
      if (sy.beat !== beat || sy.who !== who) continue;
      const line = lines[sy.id];
      if (t < sy.at || t > sy.at + line.dur) continue;
      const i = line.words.findIndex((w) => t >= sy.at + w.s && t <= sy.at + w.e);
      if (i < 0) return 0;
      return CYCLE[(Math.floor((g - f(sy.at + line.words[i].s)) / 3) + i * 3) % CYCLE.length];
    }
    return -1;
  };
  const clean = (w: string) => show[w] ?? w.replace(/[.,]$/, '').toUpperCase();
  /** The one caption word on screen at global frame `g` (held 0.3 s past its end, then gone). */
  const captionAt = (g: number) => {
    const t = g / FPS;
    for (const {id, at} of say) {
      const ws = lines[id].words;
      for (let i = 0; i < ws.length; i++) {
        const s = at + ws[i].s;
        const next = i + 1 < ws.length ? at + ws[i + 1].s : at + ws[i].e + 0.3;
        if (t >= s && t < next) return {word: clean(ws[i].w), from: f(s)};
      }
    }
    return null;
  };
  return {openness, captionAt};
};

/**
 * A drawn mouth, replacing the one erased from the art. Classic cartoon D-mouth: ink outline,
 * dark interior, tongue. `open` 0 is a closed line bent by `mood`; `round` is a take's "O".
 */
export const Mouth: React.FC<{x: number; y: number; w: number; open: number; mood: number; round?: boolean}> = ({x, y, w, open, mood, round}) => {
  const W = w * AS;
  const stroke = 3.4;
  const box = W * 1.6;
  if (open <= 0) {
    const bend = mood * W * 0.22;
    return (
      <svg width={box} height={box} viewBox={`${-box / 2} ${-box / 2} ${box} ${box}`} style={{position: 'absolute', left: x - box / 2, top: y - box / 2}}>
        <path d={`M ${-W * 0.36} ${-bend * 0.3} Q 0 ${bend} ${W * 0.36} ${-bend * 0.3}`} fill="none" stroke={CARTOON.ink} strokeWidth={stroke} strokeLinecap="round" />
      </svg>
    );
  }
  const rx = (round ? 0.3 : 0.42) * W * (0.75 + open * 0.08);
  const ry = W * (round ? 0.3 + open * 0.05 : 0.08 + open * 0.13);
  const top = -ry * 0.55;
  const d = round
    ? `M ${-rx} 0 A ${rx} ${ry} 0 1 0 ${rx} 0 A ${rx} ${ry} 0 1 0 ${-rx} 0 Z`
    : `M ${-rx} ${top} Q 0 ${top - ry * 0.25 * (1 - mood * 0.5)} ${rx} ${top} Q ${rx * 0.95} ${ry} 0 ${ry} Q ${-rx * 0.95} ${ry} ${-rx} ${top} Z`;
  const id = `m${Math.round(x)}${Math.round(y)}`;
  return (
    <svg width={box} height={box} viewBox={`${-box / 2} ${-box / 2} ${box} ${box}`} style={{position: 'absolute', left: x - box / 2, top: y - box / 2}}>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={d} fill={CARTOON.mouth} />
      <ellipse cx={0} cy={ry * 0.85} rx={rx * 0.62} ry={ry * 0.5} fill={CARTOON.tongue} clipPath={`url(#${id})`} />
      <path d={d} fill="none" stroke={CARTOON.ink} strokeWidth={stroke} strokeLinejoin="round" />
    </svg>
  );
};

/** Every animated mouth of a shot. `rest` says what a silent mouth does, per character. */
export const Mouths: React.FC<{
  spec: Record<string, MouthSpec>;
  beat: string;
  shotFrom: number;
  openness: (g: number, beat: string, who: string) => number;
  rest?: (who: string, frame: number) => Rest;
}> = ({spec, beat, shotFrom, openness, rest}) => {
  const frame = useCurrentFrame();
  const g = frame + shotFrom;
  return (
    <>
      {Object.entries(spec).map(([who, m]) => {
        const [x, y] = px(m.x, m.y);
        const o = openness(g, beat, who);
        const r = rest?.(who, frame) ?? 'mood';
        // Mid-take the jaw stays dropped, even between words.
        if (r === 'O') return <Mouth key={who} x={x} y={y} w={m.w} open={o < 0 ? 2 : Math.max(1, o)} mood={0} round />;
        return <Mouth key={who} x={x} y={y} w={m.w} open={Math.max(0, o)} mood={r === 'shut' ? -0.4 : o > 0 ? Math.max(0, m.mood) : m.mood} />;
      })}
    </>
  );
};

/** A full-frame plate of an episode's HD art. */
export const Plate: React.FC<{ep: string; name: string}> = ({ep, name}) => (
  <Img src={staticFile(`stickman/${ep}/art/hd/${name}.png`)} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover'}} />
);

/** Slow push across the shot (from `zoom`) + optional take: punch toward a point and a short shake. */
export const Camera: React.FC<{dur: number; focus: readonly [number, number]; take?: number; zoom?: number; children: React.ReactNode}> = ({dur, focus, take, zoom = 1, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let z = zoom * interpolate(frame, [0, dur], [1, 1.035]);
  let dx = 0;
  let dy = 0;
  if (take != null && frame >= take) {
    z += 0.13 * spring({frame: frame - take, fps, config: SNAP});
    const k = interpolate(frame - take, [0, 9], [1, 0], {extrapolateRight: 'clamp'});
    dx = Math.sin(frame * 2.7) * 9 * k;
    dy = Math.cos(frame * 3.3) * 7 * k;
  }
  return (
    <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(${z})`, transformOrigin: `${focus[0]}px ${focus[1]}px`}}>
      {children}
    </AbsoluteFill>
  );
};

/** A product overlay: a ThreeCanvas placed (never CSS-scaled) where the art leaves room. */
export const Product: React.FC<{x: number; y: number; size: number; halo?: boolean; children: React.ReactNode; cam: {pos: [number, number, number]; target: [number, number, number]; fov: number}}> = ({x, y, size, halo, children, cam}) => (
  <div
    style={{
      position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size,
      // A soft white halo seats the real render in the drawn world (mixed-media "sticker").
      filter: halo ? 'drop-shadow(0 0 3px rgba(255,255,255,0.95)) drop-shadow(0 0 10px rgba(255,255,255,0.55)) drop-shadow(0 14px 18px rgba(40,25,10,0.28))' : undefined,
    }}
  >
    <ThreeCanvas width={size} height={size} gl={GL} camera={{fov: cam.fov, near: 0.1, far: 300, position: cam.pos}} onCreated={({camera}) => camera.lookAt(...cam.target)}>
      <Loaded>
        <Studio />
        {children}
      </Loaded>
    </ThreeCanvas>
  </div>
);

/** Four-point twinkles around a reveal, 16 frames. */
export const Sparkles: React.FC<{x: number; y: number; r: number; at: number}> = ({x, y, r, at}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 18) return null;
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = i * 1.37 + 0.4;
        const s = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - i) / 12))) * (22 + (i % 3) * 10);
        return (
          <svg key={i} width={80} height={80} viewBox="-1 -1 2 2" style={{position: 'absolute', left: x + Math.cos(a) * r - 40, top: y + Math.sin(a) * r * 0.9 - 40, width: s * 2, height: s * 2, marginLeft: 40 - s, marginTop: 40 - s}}>
            <path d="M0 -1 Q0.12 -0.12 1 0 Q0.12 0.12 0 1 Q-0.12 0.12 -1 0 Q-0.12 -0.12 0 -1Z" fill={COLOR.paper} stroke={COLOR.beam} strokeWidth={0.08} />
          </svg>
        );
      })}
    </>
  );
};

/** One word, top of frame — the format's caption: heavy, white, black outline, pops in. */
export const Caption: React.FC<{captionAt: (g: number) => {word: string; from: number} | null}> = ({captionAt}) => {
  const g = useCurrentFrame();
  const c = captionAt(g);
  if (!c) return null;
  const k = interpolate(g - c.from, [0, 3], [1.28, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          fontFamily: SANS, fontSize: 96, fontWeight: 900, color: COLOR.paper, letterSpacing: '0.01em',
          WebkitTextStroke: '16px #141414', paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,0.25)',
          transform: `skewX(-8deg) scale(${k})`, whiteSpace: 'nowrap',
        }}
      >
        {c.word}
      </div>
    </div>
  );
};
