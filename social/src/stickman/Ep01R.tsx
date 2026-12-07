/**
 * Canopus Stickman · Ep01 remake "Boil Notice" — rigged cast. 9:16, ~50 s.
 *
 * STORY (Samir 2026-12-03): Nole (H2Overlords Water) walks in on his rival Micky already
 * pitching a mercury-lamp system to a mom on a boil notice. Back-and-forth; Micky's demo
 * cracks the sleeve AND the bulb (mercury); Mom picks the 2 GPM under the sink. The kid's
 * blocked drink in frame 1 is the open loop, paid with his sip before the iris.
 *
 * FORMAT: every character is a rig (rig/Puppet.tsx) placed in one people-free set (the
 * "world"); shots are camera framings of that world, so the cast never drifts between shots.
 * Lines are blue-collar (feedback memory), sped up a touch (RATE) for comic pace.
 *
 * WHAT IS REAL: the C-UV200P (2 GPM) is the manufacturer's CAD, live (three/Unit), seated
 * in Nole's hand and in the cabinet. The lamp kit is generic drawn props — no real brand.
 * CLAIMS (products.ts): compact / no mercury / no yearly lamp / fastService / ledLife2gpm
 * ("every couple years") / VS_LAMP_TALK.heat (no Canopus unit heats water — settled).
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CARTOON, COLOR, FPS, GRADIENT, RADIUS, TYPE} from '../brand';
import {SANS} from '../fonts';
import {POP, SNAP, rise} from '../motion';
import {EFFICACY, STICKMAN_CTA} from '../products';
import {Lockup} from '../ui/Lockup';
import {ModelChip} from '../ui/Pill';
import {Label} from '../ui/Text';
import {Studio} from '../three/Studio';
import {Loaded} from '../three/Lineup';
import {Unit} from '../three/Unit';
import {Caption, GL, Product, Sparkles, f, speech, type Line, type Say} from './kit';
import {GripThumb, KID, MICKY, MOM, NOLE, POSES, Puppet, bodyAt, handAt, sized, skeleton, type CharacterSpec, type Key, type Pose} from './rig/Puppet';
import LINES_RAW from './ep01r-lines.json';

const EP = 'ep01r';
const HERO = -0.62;
/** Voice playback rate: a touch quicker reads as comic timing, pitch preserved. */
const RATE = 1.1;
const LINES: Record<string, Line> = Object.fromEntries(
  Object.entries(LINES_RAW as unknown as Record<string, Line>).map(([k, l]) => [k, {...l, dur: l.dur / RATE, words: l.words.map((w) => ({...w, s: w.s / RATE, e: w.e / RATE}))}]),
);

// ── World: one set, one floor line, everybody's mark ─────────────────────────────────────────

const FEET = 1720;
const WS = 0.4; // world scale for every rig
const X = {kid: 175, mom: 385, micky: 655, nole: 885, noleDoor: 1190};
const GLOVES = '#F2C230';

type Frame = {z: number; f: [number, number]; t: [number, number]};
const CAM: Record<string, Frame> = {
  sink: {z: 1.9, f: [285, 1400], t: [540, 1180]},
  wide: {z: 1.15, f: [560, 1450], t: [540, 1270]},
  two: {z: 1.45, f: [770, 1330], t: [540, 1180]},
  micky: {z: 2.0, f: [X.micky, 1300], t: [540, 1150]},
  nole: {z: 2.0, f: [X.nole, 1290], t: [540, 1150]},
  mom: {z: 2.0, f: [X.mom, 1330], t: [540, 1150]},
  beads: {z: 2.6, f: [640, 1690], t: [540, 1200]},
  sip: {z: 1.25, f: [430, 1450], t: [540, 1250]},
};
/** A tight framing on a character's eyes (the standoff). */
const eyesOf = (c: CharacterSpec, x: number): [number, number] => {
  const k = sized(c, WS);
  const sk = skeleton(c);
  return [x + 0 * k, FEET + (sk.headTop + c.head.eyes[0][1]) * k];
};
CAM.eyesM = {z: 4.6, f: eyesOf(MICKY, X.micky), t: [540, 1000]};
CAM.eyesN = {z: 4.6, f: eyesOf(NOLE, X.nole), t: [540, 1000]};

/** The world's offset for a framing, clamped so the camera never looks past the set's edges. */
const offset = (c: Frame): [number, number] => [
  Math.min(0, Math.max(1080 - 1080 * c.z, c.t[0] - c.z * c.f[0])),
  Math.min(0, Math.max(1920 - 1920 * c.z, c.t[1] - c.z * c.f[1])),
];
const toScreen = (c: Frame, p: readonly [number, number]): [number, number] => {
  const [ox, oy] = offset(c);
  return [ox + c.z * p[0], oy + c.z * p[1]];
};
const hand = (c: CharacterSpec, x: number, keys: Key[], g: number, fps: number, side: 'L' | 'R') => {
  const {p, lift} = bodyAt(keys, g, fps);
  const h = handAt(c, p, side, lift);
  const k = sized(c, WS);
  return {at: [x + h.at[0] * k, FEET + h.at[1] * k] as [number, number], angle: h.angle, p, lift};
};

// ── Timeline: shots laid out from the clips, gap by gap ─────────────────────────────────────

const SHOTS: {id: string; cam: string; lines: [string, number][]; tail: number}[] = [
  {id: 'open', cam: 'sink', lines: [['m1', 0.45], ['k1', 0.08]], tail: 0.15},
  {id: 'pitch', cam: 'wide', lines: [['c1', 0.08], ['c2', 0.05]], tail: 0.15},
  {id: 'door', cam: 'two', lines: [], tail: 1.35},
  {id: 'eyesM', cam: 'eyesM', lines: [['c3', 0.3]], tail: 0.25},
  {id: 'eyesN', cam: 'eyesN', lines: [['n1', 0.12]], tail: 0.4},
  {id: 'ask', cam: 'mom', lines: [['m2', 0.08]], tail: 0.08},
  {id: 'back', cam: 'micky', lines: [['c4', 0.08], ['c5', 0.05]], tail: 0.08},
  {id: 'reveal', cam: 'nole', lines: [['n2', 0.12]], tail: 0.45},
  {id: 'little', cam: 'two', lines: [['c6', 0.04], ['n3', 0.22], ['n4', 0.04]], tail: 0.25},
  {id: 'upkeep', cam: 'mom', lines: [['m3', 0.08]], tail: 0.06},
  {id: 'demo', cam: 'micky', lines: [['c7', 0.08], ['c8', 0.04]], tail: 0.85},
  {id: 'beads', cam: 'beads', lines: [['k2', 0.12]], tail: 0.08},
  {id: 'mercury', cam: 'mom', lines: [['m4', 0.04], ['m5', 0.08]], tail: 0.12},
  {id: 'gloves', cam: 'micky', lines: [['c9', 0.25]], tail: 0.3},
  {id: 'pitchN', cam: 'nole', lines: [['n5', 0.08], ['n6', 0.1], ['n7', 0.14]], tail: 0.2},
  {id: 'done', cam: 'mom', lines: [['m6', 0.1], ['m7', 0.14]], tail: 0.08},
  {id: 'jaw', cam: 'micky', lines: [], tail: 0.75},
  {id: 'under', cam: 'under', lines: [], tail: 2.0},
  {id: 'sip', cam: 'sip', lines: [['k3', 0.45], ['c10', 0.12]], tail: 0.45},
];

const SAY: Say[] = [];
const AT: Record<string, number> = {};
const SHOT: Record<string, {from: number; to: number; cam: string}> = {};
{
  let t = 0;
  for (const s of SHOTS) {
    const from = t;
    for (const [id, gap] of s.lines) {
      t += gap;
      AT[id] = t;
      SAY.push({id, at: t, beat: 'all', who: LINES[id].who});
      t += LINES[id].dur;
    }
    t += s.tail;
    SHOT[s.id] = {from, to: t, cam: s.cam};
  }
}
const word = (id: string, i: number) => AT[id] + LINES[id].words[i].s;
const IRIS_T = SHOT.sip.to;
const END_T = IRIS_T + 3.4;
export const EP01R_FRAMES = f(END_T);

const {openness, captionAt} = speech(LINES, SAY, {'No.': 'NOLE.', 'Mick,': 'MICK.', 'Ha!': 'HA!', 'mercury?': 'MERCURY?!', 'not': 'NOT', 'Done.': 'DONE.'});
const talk = (who: string) => (g: number) => openness(g, 'all', who);

// ── Acting: every key lands on a word ───────────────────────────────────────────────────────

const k = (t: number, pose: Partial<Pose>, stiff?: number): Key => ({at: f(t), pose, stiff});
const T = {
  snatch: word('m1', 0) - 0.05,
  swing: word('c2', 2) - 0.1, // "ballast" — the chamber swings over their heads
  walk: SHOT.door.from + 0.1,
  walkEnd: SHOT.door.from + 1.1,
  reveal: word('n2', 0) - 0.05,
  dropSleeve: word('c8', 11) + 0.05, // "quartz"
  dropBulb: word('c8', 11) + 0.45,
  gloves: SHOT.gloves.from,
  exit: AT.c10,
};

const KID_KEYS: Key[] = [
  k(0, {armR: {a: 40, e: 90, hand: 'grip'}, look: [0.6, -0.4], mood: 0.4}), // glass up to the tap
  k(T.snatch + 0.1, {armR: {a: 30, e: 80, hand: 'open'}, look: [0.8, -0.2], brow: 0.6, browTilt: 0.8, mood: -0.5, eyes: 'wide'}),
  k(AT.k1, {armR: POSES.idle.armR, head: -6, look: [0.8, -0.3], browTilt: 1, mood: -0.8}),
  k(T.swing - 0.05, {headY: 160, lean: -6, eyes: 'wide', brow: 0.9}, 260), // duck
  k(T.swing + 0.7, {headY: 0, lean: 0, eyes: 'open', brow: 0.2}),
  k(AT.k2 - 0.1, {eyes: 'wide', brow: 1, look: [0.6, 0.6], mood: 1}),
  k(SHOT.mercury.from, {eyes: 'open', brow: 0.2, look: [0.6, 0], mood: 0.3}),
  k(SHOT.sip.from, {armR: {a: -25, e: -125, hand: 'grip'}, head: -10, look: [0, -0.4], eyes: 'happy', mood: 1}), // sipping
];
const MOM_KEYS: Key[] = [
  k(0, {look: [0.7, 0], mood: 0, brow: -0.3}),
  k(T.snatch, {armL: {a: 45, e: 60, hand: 'grip'}, lean: -4, brow: -0.6, browTilt: -0.4, look: [-0.8, 0], mood: -0.6}, 260),
  k(word('m1', 3) - 0.05, {head: -6, brow: 0.4, browTilt: 0.6, look: [0, 0]}),
  k(SHOT.pitch.from, {armL: POSES.idle.armL, head: 0, look: [0.9, 0], brow: -0.2, mood: -0.1}),
  k(T.swing - 0.05, {headY: 130, lean: -8, eyes: 'wide', brow: 0.9}, 260),
  k(T.swing + 0.7, {headY: 0, lean: 0, eyes: 'open', brow: -0.4, look: [0.9, 0]}),
  k(AT.m2 - 0.05, {armL: {a: -25, e: -70, hand: 'mitt'}, armR: {a: -25, e: -70, hand: 'mitt'}, look: [0.6, 0], brow: -0.4, mood: -0.2}), // arms crossed
  k(AT.m3, {armL: POSES.idle.armL, armR: {a: 26, e: 70, hand: 'open'}, head: 5, brow: 0.5, look: [0.8, 0]}),
  k(AT.m4 - 0.08, {armR: {a: 50, e: 40, hand: 'point'}, lean: 3, brow: -0.8, browTilt: -0.5, look: [0.6, 0.5], mood: -0.8}),
  k(AT.m5 - 0.05, {armR: {a: 30, e: 120, hand: 'open'}, armL: {a: 30, e: 120, hand: 'open'}, eyes: 'wide', brow: 1, browTilt: 0.8, look: [0.6, 0.6], mood: -0.5}, 240),
  k(AT.m6 - 0.05, {armL: POSES.idle.armL, armR: {a: 15, e: 20, hand: 'point'}, eyes: 'open', brow: -0.2, browTilt: 0, look: [0.7, 0.3], mood: 0.3}),
  k(AT.m7 - 0.04, {armR: {a: 40, e: 80, hand: 'thumb'}, head: 6, brow: 0.6, look: [0.9, 0], mood: 1}),
  k(SHOT.sip.from, {armR: POSES.idle.armR, look: [-0.6, 0.3], mood: 0.9, brow: 0.3}),
];
const NOLE_KEYS: Key[] = [
  k(0, {}),
  k(T.walkEnd, {look: [-0.9, 0], brow: -0.2, mood: 0.1}),
  k(AT.n1 - 0.05, {brow: -0.5, look: [-0.9, 0], mood: 0}),
  k(SHOT.ask.from, {brow: 0, look: [-0.7, 0], mood: 0.4}),
  k(T.reveal, {...POSES.showOff, armL: {a: 30, e: 115, hand: 'grip'}, look: [-0.5, -0.3], mood: 0.7}),
  k(SHOT.little.from + 0.2, {look: [-0.9, 0], brow: -0.2, head: 0}),
  k(AT.n4 - 0.05, {brow: 0.6, head: -4, mood: 0.8, look: [-0.9, 0]}),
  k(SHOT.upkeep.from, {look: [-0.6, 0], brow: 0, mood: 0.5}),
  k(SHOT.pitchN.from, {armL: {a: 10, e: 140, hand: 'grip'}, look: [0, 0], brow: 0.3}), // unit held to his chest, clear of Micky
  k(word('n5', 0) - 0.05, {armR: {a: 12, e: 95, hand: 'open'}, look: [0, 0]}),
  k(word('n6', 1) - 0.05, {armR: {a: 18, e: 125, hand: 'point'}, look: [-0.5, -0.3], brow: 0.5}),
  k(AT.n7 - 0.05, {armR: {a: 10, e: 150, hand: 'point'}, look: [0, 0], brow: 0.7, head: 4, mood: 0.8}),
  k(SHOT.done.from, {armR: POSES.idle.armR, look: [-0.8, 0], brow: 0.2, mood: 0.7}),
];
const MICKY_KEYS: Key[] = [
  k(0, {}),
  k(SHOT.pitch.from - 0.2, {armR: {a: 20, e: 70, hand: 'grip'}, armL: {a: 30, e: 60, hand: 'open'}, look: [-0.8, 0], brow: 0.5, mood: 0.9}),
  k(T.swing - 0.1, {armR: {a: 85, e: 25, hand: 'grip'}, lean: -4, head: -6}, 230),
  k(T.swing + 0.55, {armR: {a: 20, e: 70, hand: 'grip'}, lean: 0, head: 0}),
  k(SHOT.door.from + 0.2, {armR: POSES.idle.armR, armL: POSES.idle.armL, look: [0.9, 0], brow: -0.5, mood: -0.3}),
  k(AT.c3 - 0.05, {brow: -0.7, browTilt: -0.4, mood: -0.5}),
  k(SHOT.ask.from, {brow: 0, browTilt: 0, look: [-0.6, 0], mood: 0.6}),
  k(AT.c4 - 0.05, {...POSES.shrug, look: [-0.5, 0], mood: 0.3}),
  k(word('c5', 0) - 0.05, {armL: {a: 60, e: 40, hand: 'point'}, armR: POSES.idle.armR, head: 6, look: [-0.9, 0], browTilt: 0.5, mood: 0}),
  k(AT.c6 - 0.05, {armR: {a: 40, e: 30, hand: 'point'}, armL: POSES.idle.armL, look: [0.9, 0], brow: 0.4, mood: 0.6}),
  k(word('c6', 3) - 0.05, {lean: -5, head: -8, headY: -10, eyes: 'happy', mood: 1}, 240), // "Ha!"
  k(AT.n3, {lean: 0, head: 0, headY: 0, eyes: 'open', brow: -0.4, look: [0.9, 0], mood: -0.2}),
  k(SHOT.demo.from, {armL: {a: 40, e: 75, hand: 'grip'}, armR: {a: 40, e: 75, hand: 'grip'}, look: [-0.6, 0], brow: 0.6, mood: 0.9}),
  k(T.dropSleeve - 0.05, {armL: {a: 25, e: 40, hand: 'open'}, look: [-0.5, 0.6], eyes: 'wide', brow: 1, mood: -0.4}, 260),
  k(T.dropBulb - 0.05, {armR: {a: 25, e: 40, hand: 'open'}, look: [0.3, 0.7], browTilt: 1, mood: -0.9}, 260),
  k(SHOT.gloves.from, {armL: {a: 22, e: 85, hand: 'open'}, armR: {a: 22, e: 85, hand: 'open'}, eyes: 'open', brow: 0.6, browTilt: 0.8, look: [-0.4, 0], mood: -0.2}),
  k(SHOT.pitchN.from, {armL: POSES.idle.armL, armR: POSES.idle.armR, look: [0.9, 0], brow: -0.4, browTilt: 0, mood: -0.5}),
  k(SHOT.jaw.from + 0.05, {...POSES.takeWind, look: [-0.7, 0]}, 280),
  k(SHOT.jaw.from + 0.22, {headY: -12, eyes: 'wide', brow: 1, mood: -1, look: [-0.7, 0]}, 280),
  k(SHOT.sip.from, {headY: 0, eyes: 'open', brow: 0.4, browTilt: 1, mood: -0.7, look: [0.9, 0]}),
];

// Micky's mouth hangs open on the jaw-drop (a silent take still needs a mouth).
const mickyTalk = (g: number) => {
  const o = openness(g, 'all', 'micky');
  if (o < 0 && g >= f(SHOT.jaw.from + 0.22) && g < f(SHOT.jaw.to)) return 3;
  return o;
};

// ── Props ──────────────────────────────────────────────────────────────────────────────────

const KIT = (n: string) => staticFile(`stickman/props/lamp-kit/${n}.png`);
/** An image prop in world px, centred on (x, y), `w` wide, rotated. */
const Prop: React.FC<{n: string; x: number; y: number; w: number; rot?: number; opacity?: number}> = ({n, x, y, w, rot = 0, opacity = 1}) => (
  <Img src={KIT(n)} style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: `translate(0, -50%) rotate(${rot}deg)`, transformOrigin: '50% 50%', opacity}} />
);

/** A drinking glass in world px (water level 0–1), held at its base. */
const Glass: React.FC<{x: number; y: number; water: number; rot?: number}> = ({x, y, water, rot = 0}) => (
  <svg style={{position: 'absolute', left: x - 22, top: y - 50, overflow: 'visible', transform: `rotate(${rot}deg)`, transformOrigin: '22px 50px'}} width={44} height={56}>
    <path d={`M 4 ${56 - 48 * water} L ${4 + 4 * (1 - water)} 54 L 40 54 L 40 ${56 - 48 * water} Z`} fill="#9FD6F2" opacity={water > 0 ? 0.85 : 0} />
    <path d="M 2 4 L 7 54 L 37 54 L 42 4" fill="rgba(255,255,255,0.35)" stroke={CARTOON.ink} strokeWidth={3} strokeLinejoin="round" />
  </svg>
);

/** A falling tube: from the hand to the floor in ~9 frames, then its cracked twin. */
const Drop: React.FC<{n: string; cracked: string; at: number; from: [number, number]; w: number; g: number}> = ({n, cracked, at, from, w, g}) => {
  const t = (g - f(at)) / FPS;
  const fall = 0.3;
  if (t < 0) return <Prop n={n} x={from[0]} y={from[1]} w={w} rot={-20} />;
  const y = Math.min(FEET - 8, from[1] + 0.5 * 9000 * t * t);
  const rot = interpolate(t, [0, fall], [-20, -4], {extrapolateRight: 'clamp'});
  return <Prop n={y >= FEET - 8 ? cracked : n} x={from[0] + t * 40} y={y} w={w} rot={rot} />;
};

/** Mercury beads: silver, specular, rolling out from the bulb's impact and settling. */
const Beads: React.FC<{at: number; x: number; g: number}> = ({at, x, g}) => {
  const t = (g - f(at)) / FPS;
  if (t < 0) return null;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <defs>
        <radialGradient id="hg" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="35%" stopColor="#D8DDE3" />
          <stop offset="80%" stopColor="#7E8792" />
          <stop offset="100%" stopColor="#4C535C" />
        </radialGradient>
      </defs>
      {Array.from({length: 11}, (_, i) => {
        const dir = (i % 2 ? 1 : -1) * (0.4 + ((i * 37) % 10) / 10);
        const dist = (30 + ((i * 53) % 70)) * (1 - Math.exp(-t * 2.4));
        const r = 3 + ((i * 29) % 5);
        const bx = x + dir * dist * 1.6;
        const by = FEET - 4 + ((i * 17) % 14) - Math.max(0, Math.sin(t * 9 + i) * 6 * Math.exp(-t * 4));
        return <circle key={i} cx={bx} cy={by} r={r} fill="url(#hg)" stroke="#3A3F46" strokeWidth={0.8} />;
      })}
    </svg>
  );
};

// ── The world, rendered for one framing ─────────────────────────────────────────────────────

const World: React.FC<{g0: number; cam: Frame; shake?: number}> = ({g0, cam, shake = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const g = frame + g0;
  const t = g / fps;
  // Nole: walks in the side door, then holds his mark.
  const nx = interpolate(t, [T.walk, T.walkEnd], [X.noleDoor, X.nole], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const nStride = t > T.walk && t < T.walkEnd ? (t - T.walk) * Math.PI * 4 : undefined;
  // Micky: lets himself out at the end.
  const mx = interpolate(t, [T.exit + 0.2, T.exit + 2], [X.micky, X.noleDoor + 80], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const mStride = t > T.exit + 0.2 ? (t - T.exit) * Math.PI * 3.6 : undefined;
  const gloved = t >= T.gloves;

  // Hands that hold things.
  const kidR = hand(KID, X.kid, KID_KEYS, g, fps, 'R');
  const momL = hand(MOM, X.mom, MOM_KEYS, g, fps, 'L');
  const mickyR = hand(MICKY, mx, MICKY_KEYS, g, fps, 'R');
  const mickyL = hand(MICKY, mx, MICKY_KEYS, g, fps, 'L');
  const glassAt = t < T.snatch + 0.08 ? kidR.at : t < SHOT.sip.from ? momL.at : kidR.at;
  const glassWater = t >= SHOT.sip.from ? interpolate(t, [SHOT.sip.from, SHOT.sip.from + 0.4], [0, 0.7], {extrapolateRight: 'clamp'}) : 0;

  // The chamber: carried by Micky in the pitch, swung on "ballast", then laid by his box.
  const carrying = t < SHOT.door.from + 0.2;
  const swing = interpolate(t, [T.swing - 0.1, T.swing + 0.25, T.swing + 0.6], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const dx = shake ? Math.sin(frame * 2.7) * shake : 0;
  const dy = shake ? Math.cos(frame * 3.3) * shake * 0.8 : 0;
  const [ox, oy] = offset(cam);
  return (
    <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${ox + dx}px, ${oy + dy}px) scale(${cam.z})`}}>
      <Img src={staticFile('stickman/sets/kitchen-door.png')} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, objectFit: 'cover'}} />
      {/* Micky's box of parts, tubes sticking out */}
      <Prop n="sleeve" x={X.micky + 150} y={FEET - 92} w={150} rot={-58} />
      <Prop n="bulb" x={X.micky + 118} y={FEET - 96} w={140} rot={-70} />
      <Prop n="box" x={X.micky + 135} y={FEET - 44} w={135} />
      {!carrying && <Prop n="chamber" x={X.micky + 255} y={FEET - 22} w={240} rot={-3} />}
      {gloved && <Prop n="hazard" x={X.micky + 60} y={FEET - 30} w={44} opacity={interpolate(t, [T.gloves, T.gloves + 0.2], [0, 1], {extrapolateRight: 'clamp'})} />}

      <Puppet c={KID} x={X.kid} y={FEET} scale={WS} keys={KID_KEYS} talk={talk('kid')} seed="kid" />
      <Puppet c={MOM} x={X.mom} y={FEET} scale={WS} keys={MOM_KEYS} talk={talk('mom')} seed="mom" />
      <Puppet c={MICKY} x={mx} y={FEET} scale={WS} keys={MICKY_KEYS} talk={mickyTalk} seed="micky" hands={gloved ? GLOVES : undefined} stride={mStride} />
      <Puppet c={NOLE} x={nx} y={FEET} scale={WS} keys={NOLE_KEYS} talk={talk('nole')} seed="nole" stride={nStride} />

      {carrying && <Prop n="chamber" x={mickyR.at[0] - 120} y={mickyR.at[1] - 8} w={330} rot={-4 + swing * 22} />}
      {t >= SHOT.demo.from && t < SHOT.gloves.from + 0.1 && (
        <>
          <Drop n="sleeve" cracked="sleeve-cracked" at={T.dropSleeve} from={[mickyL.at[0] - 30, mickyL.at[1]]} w={170} g={g} />
          <Drop n="bulb" cracked="bulb-cracked" at={T.dropBulb} from={[mickyR.at[0] + 20, mickyR.at[1]]} w={160} g={g} />
        </>
      )}
      {t >= SHOT.gloves.from + 0.1 && (
        <>
          <Prop n="sleeve-cracked" x={X.micky - 25} y={FEET - 8} w={170} rot={-4} />
          <Prop n="bulb-cracked" x={X.micky + 60} y={FEET - 8} w={160} rot={-4} />
        </>
      )}
      <Beads at={T.dropBulb + 0.3} x={X.micky + 55} g={g} />
      <Glass x={glassAt[0]} y={glassAt[1]} water={glassWater} rot={t >= SHOT.sip.from ? -35 : 0} />
    </AbsoluteFill>
  );
};

/** One shot = the world in one framing, plus anything that must not be CSS-scaled. */
const Shot: React.FC<{id: string; children?: (g: number, cam: Frame) => React.ReactNode; shakeAt?: number[]}> = ({id, children, shakeAt = []}) => {
  const frame = useCurrentFrame();
  const g0 = f(SHOT[id].from);
  const cam = CAM[SHOT[id].cam];
  const g = frame + g0;
  // slow push so a held framing still drifts
  const push = {...cam, z: cam.z * interpolate(frame, [0, f(SHOT[id].to - SHOT[id].from)], [1, 1.03])};
  let shake = 0;
  for (const s of shakeAt) {
    const d = g - f(s);
    if (d >= 0 && d < 9) shake = 14 * (1 - d / 9);
  }
  return (
    <AbsoluteFill>
      <World g0={g0} cam={push} shake={shake} />
      {children?.(g, push)}
    </AbsoluteFill>
  );
};

/** The 2 GPM in Nole's hand: live CAD, placed in screen space (never CSS-scaled). */
const HeldUnit: React.FC<{g: number; cam: Frame}> = ({g, cam}) => {
  const {fps} = useVideoConfig();
  if (g < f(T.reveal)) return null;
  const h = hand(NOLE, X.nole, NOLE_KEYS, g, fps, 'L');
  const s = spring({frame: g - f(T.reveal), fps, config: POP});
  const size = Math.round(190 * cam.z);
  const [x, y] = toScreen(cam, h.at);
  return (
    <>
      <Product x={x} y={y - size * 0.22} size={size} halo cam={{pos: [0, 6, 31.5], target: [0, 0.37, 0], fov: 22}}>
        <group scale={s}>
          <Unit rotationY={HERO + interpolate(g, [f(T.reveal), f(T.reveal) + 150], [-0.4, 0.25])} shadows={false} />
        </group>
      </Product>
      <GripThumb c={NOLE} x={toScreen(cam, [X.nole, FEET])[0]} y={toScreen(cam, [X.nole, FEET])[1]} scale={WS * cam.z} pose={h.p} side="L" lift={h.lift} />
    </>
  );
};

export const LowerThird: React.FC<{at: number}> = ({at}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame - f(at);
  if (t < 0) return null;
  const r = rise(t, fps, {distance: 40, config: SNAP});
  return (
    <div style={{position: 'absolute', left: 60, bottom: 330, padding: '18px 30px', borderRadius: RADIUS.lg, background: COLOR.paper, boxShadow: '0 18px 40px rgba(19,78,119,0.25)', fontFamily: SANS, ...r}}>
      <div style={{fontSize: 58, fontWeight: 800, color: COLOR.blue, lineHeight: 1}}>Nole</div>
      <div style={{...TYPE.label, color: COLOR.orange, marginTop: 8} as React.CSSProperties}>H2Overlords Water</div>
    </div>
  );
};

export const EfficacyCard: React.FC<{from: number}> = ({from}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < from) return null;
  const r = rise(frame, fps, {delay: from, distance: 60, config: SNAP});
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 1500, padding: '26px 36px', borderRadius: RADIUS.lg, background: COLOR.paper, boxShadow: '0 24px 60px rgba(19,78,119,0.28)', fontFamily: SANS, ...r}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 22}}>
        <div style={{fontSize: 100, fontWeight: 800, color: COLOR.blue, lineHeight: 1, letterSpacing: '-0.02em'}}>99.99%</div>
        <div style={{...TYPE.label, color: COLOR.orange} as React.CSSProperties}>Inactivates at least</div>
      </div>
      <div style={{...TYPE.sub, color: COLOR.ink, marginTop: 10, fontSize: 29} as React.CSSProperties}>
        of the most common waterborne bacteria, including <b>E-coli, Legionella</b> and <b>Salmonella</b>
      </div>
    </div>
  );
};
void EFFICACY.bacteria; // the card above is that sentence; keep them in step

/** Installed: the real 2 GPM under the sink, LED on. */
export const Under: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const on = interpolate(frame, [12, 15], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = spring({frame, fps, config: POP});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `scale(${interpolate(frame, [0, 70], [1, 1.04])})`, transformOrigin: '540px 1000px'}}>
        <Img src={staticFile('stickman/sets/undersink.png')} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      </AbsoluteFill>
      <Product x={540} y={960} size={700} cam={{pos: [0, 3.5, 19.3], target: [0, 0.37, 0], fov: 22}}>
        <group scale={0.8 + 0.2 * s}>
          <Unit rotationY={HERO * 0.8} xray={0.85 * on} glow={on} shadows={false} />
        </group>
      </Product>
      <Sparkles x={540} y={960} r={190} at={14} />
      <EfficacyCard from={20} />
    </AbsoluteFill>
  );
};

// ── End card: iris on the kid's sip → brand card (the Ep02 look, 2 GPM, two-line CTA) ──────

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const g0 = f(IRIS_T);
  const IRIS = 22;
  const cam = CAM.sip;
  const kidHead = toScreen(cam, [X.kid, FEET - 300]);
  const [kx, ky] = kidHead;
  const DISC = {x: 540, y: 880, r: 190};
  const radius = interpolate(frame, [0, IRIS], [1300, DISC.r], {extrapolateRight: 'clamp', easing: (t) => t * t});
  const m = spring({frame: frame - IRIS, fps, config: SNAP});
  const cx = interpolate(m, [0, 1], [kx, DISC.x]);
  const cy = interpolate(m, [0, 1], [ky, DISC.y]);
  const unitIn = interpolate(frame, [IRIS + 4, IRIS + 14], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const t = frame - IRIS;
  return (
    <AbsoluteFill style={{fontFamily: SANS}}>
      <AbsoluteFill style={{background: GRADIENT.groundDeep}} />
      <div style={{position: 'absolute', left: DISC.x - 520, top: DISC.y - 470, width: 1040, height: 1040, background: GRADIENT.beamGlow, opacity: 0.28 * unitIn}} />
      {frame < IRIS ? (
        <AbsoluteFill style={{clipPath: `circle(${radius}px at ${kx}px ${ky}px)`}}>
          <World g0={g0} cam={cam} />
        </AbsoluteFill>
      ) : (
        <div style={{position: 'absolute', left: cx - DISC.r, top: cy - DISC.r, width: DISC.r * 2, height: DISC.r * 2, borderRadius: '50%', background: COLOR.paper, boxShadow: `0 0 0 14px rgba(255,255,255,0.10), 0 0 70px 10px ${COLOR.beam}40, 0 30px 60px rgba(3,20,35,0.45)`}} />
      )}
      {frame >= IRIS && (
        <div style={{position: 'absolute', left: DISC.x - 380, top: DISC.y - 380, opacity: unitIn}}>
          <ThreeCanvas width={760} height={760} gl={GL} camera={{fov: 22, near: 0.1, far: 300, position: [0, 4.5, 26]}} onCreated={({camera}) => camera.lookAt(0, 0.37, 0)}>
            <Loaded>
              <Studio deep />
              <Unit rotationY={interpolate(frame, [IRIS, IRIS + 110], [HERO - 0.4, HERO + 0.5])} glow={1} shadows={false} />
            </Loaded>
          </ThreeCanvas>
        </div>
      )}
      {t >= 0 && (
        <>
          <div style={{position: 'absolute', top: 400, left: 0, right: 0, display: 'flex', justifyContent: 'center', ...rise(t, fps, {delay: 2, config: POP})}}>
            <Lockup width={400} white />
          </div>
          <div style={{position: 'absolute', top: DISC.y + DISC.r + 50, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <ModelChip style={{fontSize: 34, padding: '10px 24px', ...rise(t, fps, {delay: 10})}}>C-UV200P · 2 GPM</ModelChip>
            <Label style={{marginTop: 24, color: COLOR.ice, fontSize: 26, ...rise(t, fps, {delay: 14})}}>Fits under the sink · Residential</Label>
            <div style={{...TYPE.cta, marginTop: 40, padding: '20px 40px', borderRadius: RADIUS.pill, background: COLOR.orange, color: COLOR.paper, fontWeight: 800, ...rise(t, fps, {delay: 18})} as React.CSSProperties}>
              {STICKMAN_CTA.consumer}
            </div>
            <div style={{marginTop: 26, fontSize: 30, color: COLOR.ice, ...rise(t, fps, {delay: 24})}}>
              {STICKMAN_CTA.trade}: <b style={{color: COLOR.paper}}>{STICKMAN_CTA.target}</b>
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ── Sound ──────────────────────────────────────────────────────────────────────────────────

const SFX: {file: string; at: number; vol: number; len: number}[] = [
  {file: 'door', at: SHOT.door.from, vol: 0.8, len: 1.8},
  {file: 'standoff', at: SHOT.eyesM.from, vol: 0.6, len: 2.6},
  {file: 'pop', at: T.reveal, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: T.reveal + 0.05, vol: 0.35, len: 1},
  {file: 'crack', at: T.dropSleeve + 0.3, vol: 0.85, len: 1.4},
  {file: 'crack', at: T.dropBulb + 0.3, vol: 1, len: 1.6},
  {file: 'sparkle', at: SHOT.under.from + 0.45, vol: 0.35, len: 1},
  {file: 'pop', at: IRIS_T + 0.75, vol: 0.5, len: 0.6},
];

const span = (a: number, b: number) => ({from: f(a), durationInFrames: Math.max(1, f(b) - f(a))});

export const Ep01R: React.FC = () => (
  <AbsoluteFill style={{background: CARTOON.set, fontFamily: SANS}}>
    {SHOTS.map(({id}) => (
      <Sequence key={id} {...span(SHOT[id].from, SHOT[id].to)}>
        {id === 'under' ? (
          <Under />
        ) : id === 'reveal' || id === 'little' || id === 'pitchN' ? (
          <Shot id={id}>{(g, cam) => <HeldUnit g={g} cam={cam} />}</Shot>
        ) : id === 'demo' ? (
          <Shot id={id} shakeAt={[T.dropSleeve + 0.3, T.dropBulb + 0.3]} />
        ) : id === 'door' ? (
          <Shot id={id}>{() => <LowerThird at={0.55 * FPS} />}</Shot>
        ) : (
          <Shot id={id} />
        )}
      </Sequence>
    ))}
    <Sequence {...span(IRIS_T, END_T)}><EndCard /></Sequence>
    <Sequence from={0} durationInFrames={f(IRIS_T)}><Caption captionAt={captionAt} /></Sequence>
    {SAY.map(({id, at}) => (
      <Sequence key={id} from={f(at)} durationInFrames={f(LINES[id].dur) + 3}>
        <Audio src={staticFile(LINES[id].file)} playbackRate={RATE} />
      </Sequence>
    ))}
    {SFX.map(({file, at, vol, len}, i) => (
      <Sequence key={i} from={Math.max(0, f(at))} durationInFrames={f(len)}>
        <Audio src={staticFile(`stickman/${EP}/sfx/${file}.mp3`)} volume={(fr) => vol * interpolate(fr, [f(len) - 5, f(len)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
