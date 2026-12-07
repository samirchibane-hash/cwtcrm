/**
 * Stickman · rig motion test — Nole (the H2Overlords tech) as a rigged puppet, ~10 s, 9:16.
 *
 * Proves the format upgrade before re-cutting episodes: a people-free set, the character
 * acting on the words (wave-off on "old lamp systems", finger up on "watch this", shows the
 * part, open palm, thumbs-up + wink on "two years"), idle breath/sway/blinks under every
 * hold, a match cut from wide to medium, and the REAL 2 GPM Light Engine (CAD) in his hand.
 *
 * Voice: two existing Ep01 takes (Brian) — no new credits. His final voice is a separate call.
 */
import React from 'react';
import {HIPPIE, GM, OWNER, PJGIRL, SKIGIRL} from './rig/Puppet';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CARTOON} from '../brand';
import {POP} from '../motion';
import {LightEngine} from '../three/LightEngine';
import {Caption, Product, Sparkles, f, speech, type Line, type Say} from './kit';
import {GripThumb, INSPECTOR, KID, MICKY, NOLE, POSES, Puppet, TONY, bodyAt, handAt, sized, type Key} from './rig/Puppet';
import LINES_JSON from './ep01-lines.json';

const LINES = LINES_JSON as unknown as Record<string, Line>;
const A = 0.5; // l05b "That's the old lamp systems. Watch this."
const B = 3.9; // l12b "This light engine? Well, it has a lifespan of 20,000 hours, so two years."
const CUT = 3.35;
const SHOW = 3.45; // the part comes up
export const RIGTEST_FRAMES = f(9.8);

const SAY: Say[] = [
  {id: 'l05b', at: A, beat: 'rig', who: 'nole'},
  {id: 'l12b', at: B, beat: 'rig', who: 'nole'},
];
const {openness, captionAt} = speech(LINES, SAY);
const talk = (g: number) => openness(g, 'rig', 'nole');

/** word start (s, global) of line `id`'s i-th word — keys land just before the stress. */
const w = (id: string, i: number, at: number) => at + LINES[id].words[i].s;

const KEYS: Key[] = [
  {at: f(w('l05b', 0, A) - 0.08), pose: POSES.dismissWind},
  {at: f(w('l05b', 2, A) - 0.1), pose: POSES.dismiss},
  {at: f(w('l05b', 4, A) + 0.1), pose: {armR: POSES.idle.armR, lean: 0, head: 2, look: [0, 0], mood: 0.3}, stiff: 120},
  {at: f(w('l05b', 5, A) - 0.12), pose: POSES.fingerUp},
  {at: f(SHOW - 0.08), pose: {...POSES.showOff, armR: POSES.idle.armR}},
  {at: f(w('l12b', 3, B) - 0.1), pose: {...POSES.explain, armR: {a: 12, e: 95, hand: 'open'}, look: [0, 0]}},
  {at: f(w('l12b', 9, B) - 0.08), pose: {armR: {a: 20, e: 105, hand: 'open'}, brow: 0.8, head: -2}},
  {at: f(w('l12b', 12, B) - 0.1), pose: {...POSES.thumbsUp, armR: {a: 10, e: 150, hand: 'thumb'}}},
  {at: f(8.9), pose: {wink: 0, head: 3, headY: 0, brow: 0.5, mood: 0.9}, stiff: 110},
];

const WIDE = {x: 540, y: 1665, scale: 0.66};
const MED = {x: 560, y: 2060, scale: 0.9}; // waist-up: both hands stay in frame

const Set: React.FC<{zoom: number; focus: [number, number]}> = ({zoom, focus}) => (
  <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${focus[0]}px ${focus[1]}px`}}>
    <Img src={staticFile('stickman/sets/kitchen-ep01.png')} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
  </AbsoluteFill>
);

const Held: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const g = frame + f(CUT);
  const {p, lift} = bodyAt(KEYS, g, fps);
  if (g < f(SHOW)) return null;
  const h = handAt(NOLE, p, 'L', lift);
  const s = spring({frame: g - f(SHOW), fps, config: POP});
  const size = 520;
  // Seated on the grip, a little above it: held from below, like a part in the palm.
  const k = sized(NOLE, MED.scale);
  const cx = MED.x + h.at[0] * k;
  const cy = MED.y + h.at[1] * k - size * 0.16;
  return (
    <>
      <Product x={cx} y={cy} size={size} halo cam={{pos: [0, 5.5, 10], target: [0, 0, 0], fov: 22}}>
        <LightEngine tilt={0.25} rotationY={interpolate(g, [f(SHOW), RIGTEST_FRAMES], [-0.7, 0.5])} scale={s} />
      </Product>
      <GripThumb c={NOLE} x={MED.x} y={MED.y} scale={MED.scale} pose={p} side="L" lift={lift} />
      <Sparkles x={cx} y={cy} r={120} at={f(SHOW) - f(CUT) + 2} />
    </>
  );
};

export const RigTest: React.FC = () => {
  const frame = useCurrentFrame();
  // a slow push inside each shot so even the holds drift
  const pushA = interpolate(frame, [0, f(CUT)], [1, 1.03]);
  const pushB = interpolate(frame, [f(CUT), RIGTEST_FRAMES], [1, 1.025]);
  return (
    <AbsoluteFill style={{background: CARTOON.set}}>
      <Sequence durationInFrames={f(CUT)}>
        <AbsoluteFill style={{transform: `scale(${pushA})`, transformOrigin: '540px 1200px'}}>
          <Set zoom={1} focus={[540, 1100]} />
          <Puppet c={NOLE} {...WIDE} keys={KEYS} talk={talk} seed="nole" />
        </AbsoluteFill>
      </Sequence>
      <Sequence from={f(CUT)}>
        <AbsoluteFill style={{transform: `scale(${pushB})`, transformOrigin: '600px 1100px'}}>
          <Set zoom={1.5} focus={[620, 1000]} />
          <Puppet c={NOLE} {...MED} keys={KEYS} talk={talk} from={f(CUT)} seed="nole" />
          <Held />
        </AbsoluteFill>
      </Sequence>
      <Caption captionAt={captionAt} />
      {SAY.map((s) => (
        <Sequence key={s.id} from={f(s.at)}>
          <Audio src={staticFile(LINES[s.id].file)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

/**
 * Cast check: Nole and Micky in one two-shot at the same scale, 6 s, no audio. Micky scoffs,
 * shrugs, then does a take; Nole answers with the finger-up and a thumbs-up + wink.
 */
export const CAST_FRAMES = f(6);
const MICKY_KEYS: Key[] = [
  {at: 0, pose: {head: 4, look: [0.8, 0], mood: -0.2}},
  {at: f(0.6), pose: {armR: {a: 45, e: 60, hand: 'open'}, lean: 3, head: 8, brow: -0.6, look: [0.8, 0], mood: -0.6}}, // scoff at Nole
  {at: f(1.6), pose: {...POSES.shrug, look: [0, 0]}},
  {at: f(2.8), pose: {...POSES.idle, look: [0.9, 0.1], brow: 0.3, browTilt: 0.5}},
  {at: f(3.9), pose: {...POSES.takeWind, look: [0.9, 0]}, stiff: 260},
  {at: f(4.15), pose: {...POSES.take, armL: {a: 60, e: 80, hand: 'open'}, armR: {a: 60, e: 80, hand: 'open'}, look: [0.9, 0]}, stiff: 260},
];
const NOLE_KEYS: Key[] = [
  {at: 0, pose: {look: [-0.8, 0], mood: 0.6}},
  {at: f(2.9), pose: {...POSES.fingerUp, look: [-0.8, 0]}},
  {at: f(4.3), pose: {...POSES.thumbsUp, armR: {a: 10, e: 150, hand: 'thumb'}, look: [0, 0]}},
];
export const CastTwoShot: React.FC = () => (
  <AbsoluteFill style={{background: CARTOON.set}}>
    <Set zoom={1} focus={[540, 1100]} />
    <Puppet c={MICKY} x={290} y={1680} scale={0.5} keys={MICKY_KEYS} seed="micky" />
    <Puppet c={NOLE} x={830} y={1680} scale={0.5} keys={NOLE_KEYS} seed="nole" />
  </AbsoluteFill>
);

/** Ep02 cast check (2026-12-04): height order and the new rigs, on the diner set. */
export const CastEp02: React.FC = () => {
  const order = [[KID, 120, 'kid'], [INSPECTOR, 300, 'insp'], [MICKY, 520, 'micky'], [TONY, 740, 'tony'], [NOLE, 960, 'nole']] as const;
  return (
    <AbsoluteFill style={{background: CARTOON.set}}>
      <Img src={staticFile('stickman/sets/diner-counter.png')} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      {order.map(([c, x, id]) => (
        <Puppet key={id} c={c} x={x} y={1780} scale={0.55} keys={[{at: 0, pose: {look: [0, 0], mood: 0.4}}]} talk={id === 'tony' || id === 'insp' ? (g) => (g % 10 < 5 ? 2 : 0) : undefined} seed={id} />
      ))}
    </AbsoluteFill>
  );
};

/** Week of 2026-12-09 guests beside Nole and Micky: heights and faces. */
export const CastWk2: React.FC = () => {
  const order = [[PJGIRL, 110, 'pjgirl'], [SKIGIRL, 290, 'skigirl'], [KID, 450, 'kid'], [GM, 640, 'gm'], [OWNER, 820, 'owner'], [NOLE, 1000, 'nole']] as const;
  return (
    <AbsoluteFill style={{background: CARTOON.set}}>
      <Img src={staticFile('stickman/sets/lodge-great.png')} style={{width: 1080, height: 1920, objectFit: 'cover'}} />
      {order.map(([c, x, id]) => (
        <Puppet key={id} c={c} x={x} y={1780} scale={0.55} keys={[{at: 0, pose: {look: [0, 0], mood: 0.4}}]} talk={id !== 'nole' ? (g) => (g % 10 < 5 ? 2 : 0) : undefined} seed={id} />
      ))}
    </AbsoluteFill>
  );
};
