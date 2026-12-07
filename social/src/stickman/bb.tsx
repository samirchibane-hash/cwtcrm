/**
 * Bulb Busters engine (2026-12-06): the episode machinery Ep03.tsx proved, lifted out so each new
 * episode file is only its script, shot list, acting and props. Ep03.tsx keeps its own copy.
 *
 *   timeline()   lines + shot list → when every line and shot starts (and the speaker-in-shot check)
 *   stagers()    med / eyes / on: place a character by framing, not by guessing a floor
 *   hudActor()   Nole half out of frame with the unit dead centre (Samir's tech-sheet layout)
 *   <Episode>    shots, inserts, captions, iris, dialogue, SFX and the ducked music bed
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CARTOON, COLOR, RADIUS} from '../brand';
import {SANS} from '../fonts';
import {POP, SNAP} from '../motion';
import {Caption, f, speech, type Line, type Say} from './kit';
import {NOLE, POSES, Puppet, bodyAt, handAt, sized, skeleton, type CharacterSpec, type HeldProp, type Key, type Pose} from './rig/Puppet';

export type V2 = [number, number];
export type Actor = {who: string; x: number; s: number; floor: number; flip?: boolean};
export type Stage = {set: string; z: number; fx: number; fy: number; actors: Actor[]};
export type Callout = {text: string; at: () => number; anchor: V2};
export type Punch = {at: () => number; z: number; until?: () => number};
export type ShotDef = {id: string; stage: Stage; lines: [string, number][]; tail: number; hud?: Callout[]; punch?: Punch};
/** The Canopus unit as a held prop, in rig units. `src` is the manufacturer render (transparent). */
export type Unit = {w: number; h: number; grip: V2; src: string; label: string};

export const k = (t: number, pose: Partial<Pose>, stiff?: number): Key => ({at: f(t), pose, stiff});
export const KIT = (n: string) => `stickman/props/lamp-kit/${n}.png`;
export const GLOVES = '#F2C230';
/** Nole's arm with the unit: out far enough that the unit never covers his face. */
export const HOLD_UNIT = {a: 70, e: 30, hand: 'grip' as const};

/** Lines at the episode's playback rate (TTS reads slow; 1.12 keeps it ≤ 75 s without sounding rushed). */
export const atRate = (raw: Record<string, Line>, rate: number): Record<string, Line> =>
  Object.fromEntries(Object.entries(raw).map(([id, l]) => [id, {...l, dur: l.dur / rate, words: l.words.map((w) => ({...w, s: w.s / rate, e: w.e / rate}))}]));

export const stagers = (spec: Record<string, CharacterSpec>) => {
  const height = (c: CharacterSpec) => -skeleton(c).headTop * sized(c, 1);
  const NOLE_H = height(NOLE);
  /** Medium shot: the head top at `top`. Nole and Micky share a floor line so their height order reads. */
  const med = (who: string, x: number, s: number, top = 560): Actor => {
    const h = who === 'micky' || who === 'nole' ? NOLE_H : height(spec[who]);
    return {who, x, s, floor: top + h * s};
  };
  const on = (who: string, x: number, s: number, floor: number, flip?: boolean): Actor => ({who, x, s, floor, flip});
  return {med, on, NOLE_H, height};
};

/** The shortest pause between two different speakers' lines, in seconds. */
export const MIN_TURN = 0.42;

export const timeline = (name: string, lines: Record<string, Line>, shots: ShotDef[], turn = 0.28) => {
  const SAY: Say[] = [];
  const AT: Record<string, number> = {};
  const SHOT: Record<string, {from: number; to: number}> = {};
  const STAGE: Record<string, Stage> = {};
  let t = 0;
  let prev = '';
  for (const s of shots) {
    const from = t;
    for (const [id, gap] of s.lines) {
      if (!lines[id]) throw new Error(`${name}: no line ${id}`);
      // a natural breath between speakers, never rapid-fire (Samir 2026-12-06): at least MIN_TURN on every change
      t += gap + (prev && prev !== lines[id].who ? Math.max(turn, MIN_TURN) : 0);
      prev = lines[id].who;
      AT[id] = t;
      SAY.push({id, at: t, beat: 'all', who: lines[id].who});
      t += lines[id].dur;
    }
    t += s.tail;
    SHOT[s.id] = {from, to: t};
    STAGE[s.id] = s.stage;
    for (const [id] of s.lines) {
      if (!s.stage.actors.some((a) => a.who === lines[id].who)) throw new Error(`${name}: ${id} (${lines[id].who}) is not in shot ${s.id}`);
    }
  }
  const word = (id: string, i: number) => AT[id] + lines[id].words[i].s;
  const end = (id: string) => AT[id] + lines[id].dur;
  return {SAY, AT, SHOT, STAGE, word, end};
};

/** Tech-sheet framing (Samir): the unit dead centre at (cx, cy), the call-outs stacked under it, Nole half in frame. */
export const hudActor = (unit: Unit, cx = 540, cy = 800): Actor => {
  const s = 1 / sized(NOLE, 1);
  const h = handAt(NOLE, {...POSES.idle, ...POSES.showOff, armL: HOLD_UNIT} as Pose, 'L', 0).at;
  const hx = cx - (0.5 - unit.grip[0]) * unit.w;
  const hy = cy + (unit.grip[1] - 0.5) * unit.h;
  return {who: 'nole', x: hx - h[0], s, floor: hy - h[1]};
};

// ── Props and FX ────────────────────────────────────────────────────────────────────────────

export const UnitInHand: React.FC<{g0: number; src: string; at: number}> = ({g0, src, at}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame + g0 - f(at), fps, config: POP});
  return <Img src={staticFile(src)} style={{width: '100%', height: '100%', transform: `scale(${s})`, transformOrigin: '50% 95%'}} />;
};
export const unitProp = (unit: Unit, g0: number, at: number): HeldProp => ({node: <UnitInHand g0={g0} src={unit.src} at={at} />, w: unit.w, h: unit.h, grip: unit.grip, upright: true});

export const CardArt: React.FC = () => (
  <svg viewBox="0 0 70 42" width="100%" height="100%" style={{overflow: 'visible'}}>
    <rect x="2" y="2" width="66" height="38" rx="4" fill="#FFFFFF" stroke={CARTOON.ink} strokeWidth="3" />
    <rect x="9" y="10" width="30" height="6" rx="2" fill={COLOR.blue} />
    <rect x="9" y="22" width="44" height="4" rx="2" fill="#9AA3AD" />
    <rect x="9" y="30" width="36" height="4" rx="2" fill="#9AA3AD" />
  </svg>
);
export const PhoneArt: React.FC<{lit?: boolean}> = ({lit}) => (
  <svg viewBox="0 0 30 56" width="100%" height="100%" style={{overflow: 'visible'}}>
    <rect x="2" y="2" width="26" height="52" rx="5" fill="#2A2D33" stroke={CARTOON.ink} strokeWidth="3" />
    <rect x="5" y="7" width="20" height="40" rx="2" fill={lit ? '#8FE3FF' : '#46505C'} />
  </svg>
);

/** The inspector's clipboard (the report, stamped POSITIVE); viewBox 60×80. Same art as Ep02R. */
export const ClipboardArt: React.FC = () => (
  <svg viewBox="0 0 60 80" width="100%" height="100%" style={{overflow: 'visible'}}>
    <rect x="2" y="4" width="56" height="74" rx="4" fill="#B98552" stroke={CARTOON.ink} strokeWidth="3" />
    <rect x="8" y="12" width="44" height="60" fill="#FFFFFF" stroke={CARTOON.ink} strokeWidth="2" />
    {[24, 32, 40, 48].map((y) => <line key={y} x1="13" x2="47" y1={y} y2={y} stroke="#9AA3AD" strokeWidth="2" />)}
    <rect x="12" y="54" width="36" height="13" rx="2" fill="none" stroke="#D8463A" strokeWidth="3" transform="rotate(-8 30 60)" />
    <text x="30" y="64" fontSize="8.5" fontWeight="900" fill="#D8463A" textAnchor="middle" fontFamily="sans-serif" transform="rotate(-8 30 60)">POSITIVE</text>
    <rect x="20" y="0" width="20" height="10" rx="2" fill="#8E969F" stroke={CARTOON.ink} strokeWidth="2.5" />
  </svg>
);
export const CLIPBOARD: HeldProp = {node: <ClipboardArt />, w: 300, h: 400, grip: [0.5, 0.25], upright: true};

/** Micky's kit: a box with the chamber, two sleeves and two bulbs sticking out, the ballast over the side. */
export const KitBox: React.FC<{bulbs?: number}> = ({bulbs = 2}) => {
  const part = (n: string, w: number, cx: number, cy: number, rot: number, key?: string) => (
    <Img key={key} src={staticFile(KIT(n))} style={{position: 'absolute', width: `${w}%`, left: `${cx - w / 2}%`, top: `${cy}%`, transform: `translateY(-50%) rotate(${rot}deg)`}} />
  );
  const box: React.CSSProperties = {position: 'absolute', left: '4%', width: '92%', bottom: 0};
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      <Img src={staticFile(KIT('box'))} style={box} />
      {part('sleeve', 72, 64, 40, -66)}
      {part('chamber', 110, 44, 44, -36)}
      {part('sleeve', 72, 78, 45, -82)}
      {Array.from({length: bulbs}, (_, i) => part('bulb', 58, 24 + i * (36 / Math.max(1, bulbs - 1)), 46 + (i % 2) * 3, -56 - i * 6, `b${i}`))}
      <Img src={staticFile(KIT('box'))} style={{...box, clipPath: 'polygon(0% 36%, 42% 57%, 100% 31%, 100% 100%, 0% 100%)'}} />
      {part('ballast', 50, 14, 74, 12)}
    </div>
  );
};

export const Tube: React.FC<{n: string; x: number; y: number; w: number; rot?: number}> = ({n, x, y, w, rot = 0}) => (
  <Img src={staticFile(KIT(n))} style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: `translate(0, -50%) rotate(${rot}deg)`}} />
);

/** A bulb falling under gravity from `from` to `floor`, swapping to the cracked art on impact. */
export const Fall: React.FC<{n: string; at: number; from: V2; floor: number; w: number; rot0: number; t: number; dur?: number; drift?: number}> = ({n, at, from, floor, w, rot0, t, dur = 0.26, drift = 60}) => {
  const d = t - at;
  if (d < 0) return null;
  const y = Math.min(floor, from[1] + (floor - from[1]) * (d / dur) ** 2);
  const hit = d >= dur;
  return <Tube n={hit ? `${n}-cracked` : n} x={from[0] + Math.min(d, dur) * drift} y={y} w={w} rot={hit ? -3 : interpolate(d, [0, dur], [rot0, -3])} />;
};

/** Juggled bulb: pops up off the fingertips, spins, comes down. Returns null once it's below `until`. */
export const Bobble: React.FC<{at: number; from: V2; w: number; t: number; up?: number; dx?: number}> = ({at, from, w, t, up = 230, dx = 140}) => {
  const d = t - at;
  const B = 0.42;
  if (d < 0) return null;
  const rise = d < B ? Math.sin((Math.PI * d) / B) * up : 0;
  const fall = d >= B ? 0.5 * 9000 * (d - B) ** 2 : 0;
  if (fall > 2000) return null;
  return <Tube n="bulb" x={from[0] + d * dx + Math.sin(d * 30) * 12} y={from[1] - rise + fall} w={w} rot={-50 + d * 620} />;
};

export const Beads: React.FC<{t: number; x: number; y: number; scale: number; drift?: number; id?: string}> = ({t, x, y, scale, drift = 0, id = 'hg'}) => {
  if (t < 0) return null;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <defs>
        <radialGradient id={id} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#D8DDE3" />
          <stop offset="80%" stopColor="#7E8792" />
          <stop offset="100%" stopColor="#4C535C" />
        </radialGradient>
      </defs>
      {Array.from({length: 13}, (_, i) => {
        const dir = (i % 2 ? 1 : -1) * (0.4 + ((i * 37) % 10) / 10);
        const dist = (30 + ((i * 53) % 70)) * (1 - Math.exp(-t * 2.4)) * scale;
        const r = (3 + ((i * 29) % 5)) * scale;
        const bx = x + dir * dist * 1.6 - drift * t * (0.6 + ((i * 13) % 7) / 10);
        const by = y + (((i * 17) % 14) - 7) * scale - Math.max(0, Math.sin(t * 9 + i) * 6 * scale * Math.exp(-t * 4));
        return <circle key={i} cx={bx} cy={by} r={r} fill={`url(#${id})`} stroke="#3A3F46" strokeWidth={0.8 * scale} />;
      })}
    </svg>
  );
};

/** A price/number tag that pops on (Micky's math, the GM's tally). */
export const Tag: React.FC<{t: number; at: number; big: string; small: string; bg: string; left: number; top: number; rot: number; strike?: number}> = ({t, at, big, small, bg, left, top, rot, strike}) => {
  const {fps} = useVideoConfig();
  const d = t - at;
  if (d < 0) return null;
  const s = spring({frame: Math.round(d * fps), fps, config: POP});
  const st = strike != null && t >= strike ? interpolate(t - strike, [0, 0.18], [0, 1], {extrapolateRight: 'clamp'}) : 0;
  return (
    <div style={{position: 'absolute', left, top, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 50%', fontFamily: SANS, padding: '16px 26px', borderRadius: RADIUS.lg, background: bg, color: COLOR.paper, boxShadow: '0 16px 36px rgba(0,0,0,0.25)', border: `6px solid ${COLOR.paper}`}}>
      <div style={{fontSize: 62, fontWeight: 900, lineHeight: 1, whiteSpace: 'nowrap'}}>{big}</div>
      <div style={{fontSize: 25, fontWeight: 800, letterSpacing: '0.1em', marginTop: 6, whiteSpace: 'nowrap'}}>{small}</div>
      {st > 0 && <div style={{position: 'absolute', left: -10, top: '50%', height: 12, width: `calc(${st * 100}% + 20px)`, background: CARTOON.ink, borderRadius: 6, transform: 'rotate(-8deg)'}} />}
    </div>
  );
};

/** Hazard tag in the HUD style, slammed on during a freeze-frame (gags.md A7). */
export const HazardTag: React.FC<{t: number; at: number; text: string; x: number; y: number}> = ({t, at, text, x, y}) => {
  const {fps} = useVideoConfig();
  const d = t - at;
  if (d < 0) return null;
  const s = spring({frame: Math.round(d * fps), fps, config: SNAP});
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, -50%) rotate(-6deg) scale(${0.4 + 0.6 * s})`, fontFamily: SANS, padding: '18px 34px', background: '#FFD21F', color: CARTOON.ink, border: `8px solid ${CARTOON.ink}`, borderRadius: RADIUS.sm, fontSize: 76, fontWeight: 900, letterSpacing: '0.04em', whiteSpace: 'nowrap', boxShadow: '0 18px 0 rgba(0,0,0,0.25)'}}>
      {text}
    </div>
  );
};

// ── The tech sheet ──────────────────────────────────────────────────────────────────────────

const CY = COLOR.beam;
export const HudGrade: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{
    background: 'rgba(6,26,52,0.58)',
    backgroundImage: `linear-gradient(${CY}1A 2px, transparent 2px), linear-gradient(90deg, ${CY}1A 2px, transparent 2px)`,
    backgroundSize: '72px 72px',
    backgroundPosition: `0 ${frame * 1.5}px`,
    opacity: interpolate(frame, [0, 4], [0, 1], {extrapolateRight: 'clamp'}),
  }} />
);

const handOnScreen = (spec: CharacterSpec, keys: Key[], a: Actor, g: number, fps: number, side: 'L' | 'R'): V2 => {
  const {p, lift} = bodyAt(keys, g, fps);
  const h = handAt(spec, p, side, lift);
  const kk = sized(spec, a.s);
  return [a.x + h.at[0] * kk, a.floor + h.at[1] * kk];
};

const HudLayer: React.FC<{unit: Unit; actor: Actor; keys: Key[]; callouts: Callout[]; g: number; frame: number}> = ({unit, actor, keys, callouts, g, frame}) => {
  const {fps} = useVideoConfig();
  const t = g / fps;
  const kk = sized(NOLE, actor.s);
  const [hx, hy] = handOnScreen(NOLE, keys, actor, g, fps, 'L');
  const w = unit.w * kk, h = unit.h * kk;
  const box = {x: hx - unit.grip[0] * w, y: hy - unit.grip[1] * h, w, h};
  const inn = spring({frame, fps, config: SNAP});
  const pad = 34;
  const L = 70;
  const corner = (x: number, y: number, sx: number, sy: number) => `M ${x} ${y + sy * L} L ${x} ${y} L ${x + sx * L} ${y}`;
  const bx0 = box.x - pad, by0 = box.y - pad, bx1 = box.x + box.w + pad, by1 = box.y + box.h + pad;
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  const R = Math.max(box.w, box.h) * 0.66;
  const scanY = box.y + ((frame % 36) / 36) * box.h;
  const labelY0 = by1 + 80;
  return (
    <AbsoluteFill style={{fontFamily: SANS}}>
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
        <defs>
          <linearGradient id="scan" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={CY} stopOpacity="0" />
            <stop offset="1" stopColor={CY} stopOpacity="0.45" />
          </linearGradient>
          <clipPath id="unitbox"><rect x={box.x} y={box.y} width={box.w} height={box.h} /></clipPath>
        </defs>
        <g opacity={inn} transform={`translate(${cx} ${cy}) scale(${1.25 - 0.25 * inn}) translate(${-cx} ${-cy})`}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={CY} strokeOpacity={0.45} strokeWidth={4} strokeDasharray="60 26 8 26" transform={`rotate(${frame * 2.2} ${cx} ${cy})`} />
          <circle cx={cx} cy={cy} r={R * 1.08} fill="none" stroke={CY} strokeOpacity={0.25} strokeWidth={2} strokeDasharray="4 14" transform={`rotate(${-frame * 1.1} ${cx} ${cy})`} />
          {[corner(bx0, by0, 1, 1), corner(bx1, by0, -1, 1), corner(bx0, by1, 1, -1), corner(bx1, by1, -1, -1)].map((d, i) => (
            <path key={i} d={d} fill="none" stroke={CY} strokeWidth={7} strokeLinecap="square" />
          ))}
          <rect x={box.x} y={scanY - 70} width={box.w} height={70} fill="url(#scan)" clipPath="url(#unitbox)" />
          <line x1={box.x} x2={box.x + box.w} y1={scanY} y2={scanY} stroke={CY} strokeWidth={3} strokeOpacity={0.8} clipPath="url(#unitbox)" />
        </g>
        {callouts.map((c, i) => {
          const d = t - c.at();
          if (d < 0) return null;
          const ax = box.x + c.anchor[0] * box.w, ay = box.y + c.anchor[1] * box.h;
          const ly = labelY0 + i * 92;
          const grow = interpolate(d, [0, 0.18], [0, 1], {extrapolateRight: 'clamp'});
          const lx = 540 + (ax - 540) * 0.25, lyTop = ly - 38;
          return (
            <g key={i}>
              <circle cx={ax} cy={ay} r={11 + Math.sin(d * 10) * 2} fill={CY} />
              <circle cx={ax} cy={ay} r={22 + d * 30} fill="none" stroke={CY} strokeOpacity={Math.max(0, 0.8 - d * 1.6)} strokeWidth={3} />
              <polyline points={`${ax},${ay} ${ax + (lx - ax) * grow},${ay + (lyTop - ay) * grow}`} fill="none" stroke={CY} strokeWidth={3.5} />
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', left: bx0, top: by0 - 46, opacity: inn, color: CY, fontSize: 24, fontWeight: 800, letterSpacing: '0.14em', whiteSpace: 'nowrap'}}>{unit.label}</div>
      {callouts.map((c, i) => {
        const d = t - c.at();
        if (d < 0) return null;
        const n = Math.min(c.text.length, Math.floor(d * 45) + 1);
        return (
          <div key={i} style={{position: 'absolute', left: 540, transform: 'translateX(-50%)', top: labelY0 + i * 92 - 36, padding: '12px 22px', border: `3px solid ${CY}`, borderRadius: RADIUS.sm, background: 'rgba(4,20,40,0.82)', color: COLOR.paper, fontSize: 34, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', whiteSpace: 'nowrap', boxShadow: `0 0 28px ${CY}55`, opacity: interpolate(d, [0, 0.08], [0, 1], {extrapolateRight: 'clamp'})}}>
            {c.text.slice(0, n)}
            {n < c.text.length && <span style={{color: CY}}>▌</span>}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ── A staged shot ───────────────────────────────────────────────────────────────────────────

export const setOffset = (z: number, fx: number, fy: number): V2 => [
  Math.min(0, Math.max(1080 - 1080 * z, 540 - z * fx)),
  Math.min(0, Math.max(1920 - 1920 * z, 960 - z * fy)),
];

/** Everything an episode hands the engine. Hooks get the shot id and the time in seconds. */
export type EpisodeDef = {
  name: string;
  lines: Record<string, Line>;
  rate: number;
  spec: Record<string, CharacterSpec>;
  keys: Record<string, Key[]>;
  shots: ShotDef[];
  inserts?: {def: ShotDef; from: number; to: number}[];
  tl: ReturnType<typeof timeline>;
  unit: Unit;
  show?: Record<string, string>;
  hold: (who: string, t: number, g0: number) => {L?: HeldProp; R?: HeldProp} | undefined;
  gloved?: (t: number) => boolean;
  /** [time, amplitude px] impact shakes */
  shakes?: [number, number][];
  /** Set-space layer (1080×1920 set coords), drawn over the plate, under the cast. */
  setLayer?: (id: string, t: number) => React.ReactNode;
  /** Screen space, inside the camera, over the cast. Gets the shot's actors' hand positions via `hand`. */
  front?: (id: string, t: number, hand: (who: string, side: 'L' | 'R', at?: number) => V2) => React.ReactNode;
  /** Screen space, outside the camera (cards, tags, flashes). */
  over?: (id: string, t: number) => React.ReactNode;
  /** Move an actor over a shot (walk-ons, backing out a door): returns the overrides at time t. */
  place?: (id: string, a: Actor, t: number) => Partial<Actor> | undefined;
  stride?: (id: string, a: Actor, t: number) => number | undefined;
  /** Vertical frame offset (an RV lurch, a roof slide). */
  lurch?: (id: string, t: number) => number;
  /** Freeze-frame: map a shot's time to the time it shows (gags A7). */
  freeze?: (id: string, t: number) => number;
  gasp?: (who: string, t: number) => boolean;
  iris: {shot: string; who: string; at?: V2};
  sfx: Cue[];
  bedVol?: number;
};
export type Cue = {file: string; at: number; vol: number; len: number};

const Staged: React.FC<{ep: EpisodeDef; id: string; def: ShotDef; from: number; to: number}> = ({ep, id, def, from, to}) => {
  const frame0 = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = def.stage;
  const g0 = f(from);
  const tReal = (frame0 + g0) / fps;
  const tShow = ep.freeze ? ep.freeze(id, tReal) : tReal;
  const frame = Math.round(tShow * fps) - g0;
  const g = frame + g0;
  const t = tShow;
  const len = f(to - from);
  const hud = def.hud;
  const punch = def.punch;
  const push = interpolate(frame, [0, len], [1, 1.035]) * (hud ? interpolate(frame, [0, 6], [1.1, 1], {extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 3}) : 1) * (punch && t >= punch.at() && (!punch.until || t < punch.until()) ? punch.z : 1);
  const origin = punch && st.actors[0] ? `${st.actors[0].x}px 760px` : '540px 1000px';
  let shake = 0;
  for (const [s, amp] of ep.shakes ?? []) {
    const d = g - f(s);
    if (d >= 0 && d < 10) shake = amp * (1 - d / 10);
  }
  const lurch = ep.lurch ? ep.lurch(id, t) : 0;
  const [ox, oy] = setOffset(st.z, st.fx, st.fy);
  const gloved = ep.gloved?.(t) ?? false;
  const hand = (who: string, side: 'L' | 'R', at = t): V2 => {
    const a = st.actors.find((x) => x.who === who)!;
    return handOnScreen(ep.spec[who], ep.keys[who], {...a, ...ep.place?.(id, a, at)}, f(at), fps, side);
  };
  const setLayer = ep.setLayer?.(id, t);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${shake ? Math.sin(frame * 2.7) * shake : 0}px, ${(shake ? Math.cos(frame * 3.3) * shake * 0.8 : 0) + lurch}px) scale(${push})`, transformOrigin: origin}}>
        <Img src={staticFile(`stickman/sets/${st.set}.png`)} style={{position: 'absolute', left: ox, top: oy, width: 1080 * st.z, height: 1920 * st.z, filter: hud ? 'blur(14px) brightness(0.62) saturate(0.6)' : undefined}} />
        {hud && <HudGrade frame={frame} />}
        {setLayer && <div style={{position: 'absolute', left: ox, top: oy, width: 1080, height: 1920, transform: `scale(${st.z})`, transformOrigin: '0 0'}}>{setLayer}</div>}
        {st.actors.map((a0) => ({...a0, ...ep.place?.(id, a0, t)})).map((a) => (
          <Puppet key={a.who} c={ep.spec[a.who]} x={a.x} y={a.floor} scale={a.s} keys={ep.keys[a.who]}
            talk={(gg) => openness(ep, gg, a.who)} from={g0} seed={a.who} flip={a.flip}
            hands={a.who === 'micky' && gloved ? GLOVES : undefined} stride={ep.stride?.(id, a, t)} hold={ep.hold(a.who, t, g0)} gasp={ep.gasp?.(a.who, t)} />
        ))}
        {ep.front?.(id, t, hand)}
        {hud && st.actors[0] && <HudLayer unit={ep.unit} actor={st.actors[0]} keys={ep.keys.nole} callouts={hud} g={g} frame={frame} />}
      </AbsoluteFill>
      {ep.over?.(id, t)}
      {hud && <AbsoluteFill style={{background: COLOR.paper, opacity: interpolate(frame, [0, 4], [0.75, 0], {extrapolateRight: 'clamp'})}} />}
    </AbsoluteFill>
  );
};

const SPEECH = new WeakMap<EpisodeDef, ReturnType<typeof speech>>();
const speechOf = (ep: EpisodeDef) => {
  let s = SPEECH.get(ep);
  if (!s) { s = speech(ep.lines, ep.tl.SAY, ep.show ?? {}); SPEECH.set(ep, s); }
  return s;
};
const openness = (ep: EpisodeDef, g: number, who: string) => speechOf(ep).openness(g, 'all', who);

const IrisOut: React.FC<{ep: EpisodeDef; len: number}> = ({ep, len}) => {
  const frame = useCurrentFrame();
  const a = ep.tl.STAGE[ep.iris.shot].actors.find((x) => x.who === ep.iris.who)!;
  const c = ep.spec[a.who];
  const [kx, ky] = ep.iris.at ?? [a.x, a.floor + (skeleton(c).headTop + c.head.mouth[1]) * sized(c, a.s)];
  const r = interpolate(frame, [0, len], [1400, 0], {extrapolateRight: 'clamp', easing: (x) => x * x});
  return (
    <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>
      <path fillRule="evenodd" fill="#000" d={`M0 0H1080V1920H0Z M ${kx - r} ${ky} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`} />
    </svg>
  );
};

export const endOf = (ep: Pick<EpisodeDef, 'tl' | 'iris'>) => ep.tl.SHOT[ep.iris.shot].to;
export const framesOf = (ep: Pick<EpisodeDef, 'tl' | 'iris'>) => f(endOf(ep));

const span = (a: number, b: number) => ({from: f(a), durationInFrames: Math.max(1, f(b) - f(a))});
const fadeOut = (fr: number, len: number) => interpolate(fr, [f(len) - 5, f(len)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
/** SFX paths: the shared library (ep01r) unless the name says otherwise (e.g. 'wk2/goat'). */
const sfxSrc = (file: string) => staticFile(`stickman/${file.includes('/') ? file.replace('/', '/sfx/') : `ep01r/sfx/${file}`}.mp3`);

/** Standard cues every episode gets: HUD boot + blips, punch-in swishes. */
export const autoCues = (ep: Pick<EpisodeDef, 'shots' | 'inserts' | 'tl'>): Cue[] => {
  const out: Cue[] = [];
  const all = [...ep.shots.map((s) => ({def: s, from: ep.tl.SHOT[s.id].from})), ...(ep.inserts ?? [])];
  for (const {def, from} of all) {
    if (def.hud) {
      out.push({file: 'whoosh-zoom', at: from - 0.04, vol: 0.5, len: 0.65}, {file: 'hud', at: from, vol: 0.45, len: 1.9});
      def.hud.forEach((c, i) => out.push({file: `blip${(i % 3) + 1}`, at: c.at(), vol: 0.5, len: 0.24}));
    }
    if (def.punch) out.push({file: 'whoosh-swish', at: def.punch.at() - 0.03, vol: 0.3, len: 0.45});
  }
  return out;
};

export const Episode: React.FC<{ep: EpisodeDef}> = ({ep}) => {
  const END = endOf(ep);
  const IRIS = {from: END - 0.55, to: END - 0.08};
  const {captionAt} = speechOf(ep);
  const total = f(END);
  const speaking = React.useMemo(() => {
    const on = new Array(total).fill(0);
    for (const {id, at} of ep.tl.SAY) for (let g = f(at); g < f(at + ep.lines[id].dur) && g < total; g++) on[g] = 1;
    return on.map((_, g) => {
      let sum = 0, n = 0;
      for (let d = -6; d <= 6; d++) if (on[g + d] !== undefined) { sum += on[g + d]; n++; }
      return sum / n;
    });
  }, [ep, total]);
  const sfx = [...ep.sfx, ...autoCues(ep), {file: 'boing', at: IRIS.to - 0.12, vol: 0.4, len: 0.69}];
  const bed = ep.bedVol ?? 0.16;
  return (
    <AbsoluteFill style={{background: CARTOON.set, fontFamily: SANS}}>
      {ep.shots.map((def) => (
        <Sequence key={def.id} {...span(ep.tl.SHOT[def.id].from, ep.tl.SHOT[def.id].to)}><Staged ep={ep} id={def.id} def={def} from={ep.tl.SHOT[def.id].from} to={ep.tl.SHOT[def.id].to} /></Sequence>
      ))}
      {(ep.inserts ?? []).map(({def, from, to}) => (
        <Sequence key={def.id} {...span(from, to)}><Staged ep={ep} id={def.id} def={def} from={from} to={to} /></Sequence>
      ))}
      <Sequence from={0} durationInFrames={f(IRIS.from)}><Caption captionAt={captionAt} /></Sequence>
      <Sequence {...span(IRIS.from, END)}><IrisOut ep={ep} len={f(IRIS.to - IRIS.from)} /></Sequence>
      {ep.tl.SAY.map(({id, at}) => (
        <Sequence key={id} from={f(at)} durationInFrames={f(ep.lines[id].dur) + 3}>
          <Audio src={staticFile(ep.lines[id].file)} playbackRate={ep.rate} />
        </Sequence>
      ))}
      {sfx.map(({file, at, vol, len}, i) => (
        <Sequence key={i} from={Math.max(0, f(at))} durationInFrames={f(len)}>
          <Audio src={sfxSrc(file)} volume={(fr) => vol * fadeOut(fr, len)} />
        </Sequence>
      ))}
      <Audio src={staticFile('stickman/ep01r/sfx/bed.mp3')} loop volume={(g) => bed * (1 - 0.6 * (speaking[g] ?? 0)) * interpolate(g, [0, 8, total - 20, total], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
    </AbsoluteFill>
  );
};

/** Shot table for editorial / contact sheets. */
export const shotTable = (ep: Pick<EpisodeDef, 'shots' | 'tl'>) => ep.shots.map((s) => ({id: s.id, from: ep.tl.SHOT[s.id].from, to: ep.tl.SHOT[s.id].to}));
