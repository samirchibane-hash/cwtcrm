/**
 * Canopus Stickman · Ep02 remake "E. coli?! In My Soda?!" — a fast-food soda fountain tests
 * positive for E. coli (the inspector ALWAYS reports E. coli — Samir 2026-12-04). Micky wants to bolt a mercury tank to a wall Tony doesn't have; Nole puts a
 * C-UV200PS (4 GPM) on the fountain feed. 9:16, ≤ 75 s. Built on the Ep01R2 template.
 *
 * Standing rules applied (skill lessons + memory, Samir 2026-12-03/04):
 *  - Whenever the unit is pitched or mocked it is named in full ("that little LED-based UV
 *    system from Canopus") and the frame cuts to the tech-sheet HUD on the unit.
 *  - Maintenance is ASKED about (Tony: "how often am I buying new bulbs?"); Micky answers with
 *    a statement — every year, $100–150, gotta be him, real touchy — then the bulb slips by
 *    ACCIDENT. Nole: you could swap it yourself, but call him anyway (dealers keep service).
 *  - Every claim answers a line: no room → space-saving / 4 GPM for the whole fountain;
 *    bulbs? → no bulbs, LEDs only run while you pour, 5–7 years.
 *  - No brand end card: the kid finally drinks, iris out. No room tone.
 *  - Rotating beats (skill references/gags.md): after the break A1+A2 ("I'm not thirsty
 *    anymore" / she writes it up); Micky's bow-out B2 ("actually pretty sleek" → calls Canopus
 *    to start selling them).
 *
 * WHAT IS REAL: the unit in Nole's hand and in the cabinet is the 4 GPM rendered from the
 * manufacturer's CAD (Cutout-c-uv200ps-4gpm → public/product/c-uv200ps-4gpm.png). Its housing
 * is opaque and the CAD has no internals, so "LED on" is light only (cyan spill), and the
 * light follows the flow — the stream and the glow share one signal (`pouring`). CLAIMS:
 * flowSwitch / flowSwitchWhy / ledLife (4 GPM-and-up claims — correct here), compact,
 * mercuryFree, noLamps, EFFICACY.bacteria verbatim. Nobody says the restaurant passed a retest.
 *
 * Voices: new lines in ./ep02r-lines.json; Inspector / Tony / kid reused from ./ep02-lines.json
 * (same Alice / Clyde / Gigi voices); Nole / Micky lines reused from ./ep01r-lines.json.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CARTOON, COLOR, RADIUS} from '../brand';
import {SANS} from '../fonts';
import {POP, SNAP} from '../motion';
import {Caption, Sparkles, f, speech, type Line, type Say} from './kit';
import {INSPECTOR, KID, MICKY, NOLE, POSES, Puppet, TONY, bodyAt, handAt, sized, skeleton, type CharacterSpec, type HeldProp, type Key, type Pose} from './rig/Puppet';
import {EfficacyCard, LowerThird} from './Ep01R';
import NEW_LINES from './ep02r-lines.json';
import EP02_LINES from './ep02-lines.json';
import EP01R_LINES from './ep01r-lines.json';

/** SFX library lives with Ep01R (references/sound.md: reuse across episodes). */
const LIB = 'ep01r';
const RATE = 1.12;
const TURN = 0.28;
const pick = (src: unknown, ids: string[]) => Object.fromEntries(ids.map((id) => [id, (src as Record<string, Line>)[id]]));
const RAW: Record<string, Line> = {
  ...(NEW_LINES as unknown as Record<string, Line>),
  ...pick(EP02_LINES, ['t4', 'k2a', 'k2b', 'k2c', 'k2d', 'k4']),
  ...pick(EP01R_LINES, ['c3', 'n1', 'c11', 'c14', 'n8', 'n9']),
};
const LINES: Record<string, Line> = Object.fromEntries(
  Object.entries(RAW).map(([k, l]) => [k, {...l, dur: l.dur / RATE, words: l.words.map((w) => ({...w, s: w.s / RATE, e: w.e / RATE}))}]),
);
const GLOVES = '#F2C230';

// ── Cast and framing helpers ───────────────────────────────────────────────────────────────

type Who = 'nole' | 'micky' | 'insp' | 'tony' | 'kid';
const SPEC: Record<Who, CharacterSpec> = {nole: NOLE, micky: MICKY, insp: INSPECTOR, tony: TONY, kid: KID};
const height = (c: CharacterSpec) => -skeleton(c).headTop * sized(c, 1);
const NOLE_H = height(NOLE);

type Actor = {who: Who; x: number; s: number; floor: number; flip?: boolean};
const med = (who: Who, x: number, s: number, top = 560): Actor => {
  const h = who === 'micky' || who === 'nole' ? NOLE_H : height(SPEC[who]);
  return {who, x, s, floor: top + h * s};
};
const eyes = (who: Who, x: number, s: number, y = 1000): Actor => {
  const c = SPEC[who];
  const eyeY = (skeleton(c).headTop + c.head.eyes[0][1]) * sized(c, 1);
  return {who, x, s, floor: y - eyeY * s};
};
const on = (who: Who, x: number, s: number, floor: number): Actor => ({who, x, s, floor});

type Stage = {set: string; z: number; fx: number; fy: number; actors: Actor[]};
const SET = {counter: 'diner-counter', fountain: 'diner-fountain', door: 'diner-door', kitchen: 'diner-kitchen', under: 'diner-under'};

/** The 4 GPM in the hand, rig units (CAD cut-out is 1177×1317). */
const UNIT = {w: 380, h: 425, grip: [0.45, 0.96] as [number, number]};
const HUD_NOLE = med('nole', 900, 1.08, 600);

// ── Shot list ───────────────────────────────────────────────────────────────────────────────

type V2 = [number, number];
type Callout = {text: string; at: () => number; anchor: V2};
type ShotDef = {id: string; stage: Stage; lines: [string, number][]; tail: number; hud?: Callout[]; punch?: {at: () => number; z: number; until?: () => number}};
const TONY_MED = (top = 640) => med('tony', 560, 1.08, top);
const INSP_MED = med('insp', 520, 1.22, 700);
const KID_MED = med('kid', 540, 1.5, 860);
const SHOTS: ShotDef[] = [
  // Frame 1: the kid's cup goes up to the fountain — a clipboard slams in front of it.
  {id: 'open', stage: {set: SET.under, z: 1.0, fx: 540, fy: 960, actors: [on('kid', 900, 1.1, 1900), on('insp', 290, 1.15, 1900)]}, lines: [['i1e', 0.35]], tail: 0.15},
  {id: 'what', stage: {set: SET.fountain, z: 1.3, fx: 560, fy: 1050, actors: [TONY_MED()]}, lines: [['t_ecoli', 0.05]], tail: 0.1},
  // Micky's already there, tank on his shoulder, pitching a wall Tony doesn't have.
  {id: 'pitch', stage: {set: SET.kitchen, z: 1.2, fx: 560, fy: 1050, actors: [med('micky', 560, 0.98, 600)]}, lines: [['c_bolt', 0.05]], tail: 0.1},
  {id: 'wall', stage: {set: SET.kitchen, z: 1.35, fx: 640, fy: 1050, actors: [TONY_MED()]}, lines: [['t_wall', 0.05]], tail: 0.15},
  {id: 'door', stage: {set: SET.door, z: 1.0, fx: 540, fy: 960, actors: [on('nole', 640, 0.78, 1830)]}, lines: [['n_call2', 1.0]], tail: 0.15},
  {id: 'eyesM', stage: {set: SET.kitchen, z: 2.4, fx: 520, fy: 800, actors: [eyes('micky', 520, 2.5)]}, lines: [['c3', 0.15]], tail: 0.18},
  {id: 'eyesN', stage: {set: SET.door, z: 2.4, fx: 420, fy: 700, actors: [eyes('nole', 560, 2.5)]}, lines: [['n1', 0.08]], tail: 0.28},
  {id: 'reveal', stage: {set: SET.door, z: 1.3, fx: 620, fy: 1050, actors: [med('nole', 620, 1.0)]}, lines: [['n_flush', 0.06]], tail: 0.2},
  // Micky names it in full — the HUD insert cuts in on the name, back to him for "Ha!".
  {id: 'laugh', stage: {set: SET.kitchen, z: 1.3, fx: 440, fy: 1050, actors: [med('micky', 420, 1.05)]}, lines: [['c11', 0.03]], tail: 0.08},
  // "No room" answered: 4 GPM, the whole fountain, space-saving (tech sheet).
  {id: 'gpm', stage: {set: SET.door, z: 1.7, fx: 560, fy: 900, actors: [HUD_NOLE]}, lines: [['n_gpm', 0.05]], tail: 0.1, hud: [
    {text: 'Canopus LED UV-C', at: () => word('n_gpm', 0), anchor: [0.4, 0.12]},
    {text: '4 GPM · Whole fountain', at: () => word('n_gpm', 1), anchor: [0.3, 0.6]},
    {text: 'Space-saving design', at: () => word('n_gpm', 5), anchor: [0.65, 0.85]},
  ]},
  // Maintenance is asked for: Tony asks, Micky answers (a statement), the bulb slips.
  {id: 'bulbs', stage: {set: SET.fountain, z: 1.3, fx: 560, fy: 1050, actors: [TONY_MED()]}, lines: [['t4', 0.05]], tail: 0.1},
  {id: 'demo', stage: {set: SET.kitchen, z: 1.05, fx: 560, fy: 1100, actors: [on('micky', 560, 0.78, 1790)]}, lines: [['c14', 0.04]], tail: 0.75, punch: {at: () => word('c14', 10) - 0.04, z: 1.3, until: () => word('c14', 13) - 0.04}},
  {id: 'floor', stage: {set: SET.kitchen, z: 2.8, fx: 540, fy: 1500, actors: []}, lines: [], tail: 0.7},
  // After the break (gags.md A1 + A2): the thirsty kid isn't thirsty anymore; the inspector
  // writes it up.
  {id: 'thirst', stage: {set: SET.counter, z: 1.6, fx: 420, fy: 1150, actors: [KID_MED]}, lines: [['k_thirst', 0.1]], tail: 0.1},
  {id: 'merc', stage: {set: SET.counter, z: 1.35, fx: 640, fy: 1050, actors: [med('insp', 540, 0.9, 700)]}, lines: [['i_merc', 0.06]], tail: 0.1},
  {id: 'noMerc', stage: {set: SET.door, z: 1.7, fx: 560, fy: 900, actors: [HUD_NOLE]}, lines: [['n8', 0.05]], tail: 0.04, hud: [
    {text: 'Canopus LED UV-C', at: () => word('n8', 1), anchor: [0.4, 0.12]},
    {text: 'Mercury-free', at: () => word('n8', 4), anchor: [0.3, 0.55]},
    {text: 'No lamp replacements', at: () => word('n8', 6), anchor: [0.6, 0.8]},
  ]},
  {id: 'led', stage: {set: SET.door, z: 1.7, fx: 560, fy: 900, actors: [HUD_NOLE]}, lines: [['n_led', 0.04]], tail: 0.05, hud: [
    {text: 'Instant on/off flow switch', at: () => word('n_led', 3), anchor: [0.75, 0.4]},
    {text: 'LEDs run only while water flows', at: () => word('n_led', 7), anchor: [0.4, 0.12]},
    {text: '5–7 year LED Light Engine life', at: () => word('n_led', 13), anchor: [0.3, 0.7]},
  ]},
  {id: 'diy', stage: {set: SET.door, z: 1.3, fx: 620, fy: 1050, actors: [med('nole', 620, 1.0)]}, lines: [['n9', 0.06]], tail: 0.06, punch: {at: () => word('n9', 7) - 0.04, z: 1.22}},
  {id: 'hook', stage: {set: SET.fountain, z: 1.3, fx: 560, fy: 1050, actors: [TONY_MED()]}, lines: [['t_hook', 0.06]], tail: 0.08},
  // Installed on the fountain feed: the real 4 GPM in the cabinet.
  {id: 'under', stage: {set: SET.under, z: 1.25, fx: 560, fy: 1180, actors: []}, lines: [], tail: 1.3},
  // Micky bows out (gags.md B2): admits it's sleek, then calls Canopus to sell them himself.
  {id: 'sleek', stage: {set: SET.under, z: 1.0, fx: 540, fy: 960, actors: [on('micky', 880, 0.86, 1900)]}, lines: [['c_sleek', 0.15]], tail: 0.2},
  {id: 'exit', stage: {set: SET.door, z: 1.0, fx: 540, fy: 960, actors: [on('micky', 420, 0.78, 1830)]}, lines: [['c_call', 0.55]], tail: 0.4},
  // The gag: the kid strobes the flow switch. The light follows the pour.
  {id: 'strobe', stage: {set: SET.under, z: 1.0, fx: 540, fy: 960, actors: [on('kid', 900, 1.1, 1900)]}, lines: [['k2a', 0.3], ['k2b', 0.16], ['k2c', 0.16], ['k2d', 0.16]], tail: 0.5},
  {id: 'sip', stage: {set: SET.counter, z: 1.5, fx: 300, fy: 900, actors: [on('kid', 330, 1.0, 1890)]}, lines: [['k4', 0.35]], tail: 0.65},
];

const SAY: Say[] = [];
const AT: Record<string, number> = {};
const SHOT: Record<string, {from: number; to: number}> = {};
const STAGE: Record<string, Stage> = {};
{
  let t = 0;
  let prev = '';
  for (const s of SHOTS) {
    const from = t;
    for (const [id, gap] of s.lines) {
      t += gap + (prev && prev !== LINES[id].who ? TURN : 0);
      prev = LINES[id].who;
      AT[id] = t;
      SAY.push({id, at: t, beat: 'all', who: LINES[id].who});
      t += LINES[id].dur;
    }
    t += s.tail;
    SHOT[s.id] = {from, to: t};
    STAGE[s.id] = s.stage;
  }
  for (const s of SHOTS) {
    for (const [id] of s.lines) {
      if (!s.stage.actors.some((a) => a.who === LINES[id].who)) throw new Error(`Ep02R: ${id} (${LINES[id].who}) is not in shot ${s.id}`);
    }
  }
}
function word(id: string, i: number) {
  return AT[id] + LINES[id].words[i].s;
}
const INSERTS: ShotDef[] = [
  {id: 'hud1', stage: {set: SET.door, z: 1.7, fx: 560, fy: 900, actors: [HUD_NOLE]}, lines: [], tail: 0, hud: [
    {text: 'LED-based UV-C', at: () => word('c11', 3) + 0.05, anchor: [0.4, 0.12]},
    {text: 'Mercury-free', at: () => word('c11', 5), anchor: [0.3, 0.55]},
    {text: 'Space-saving design', at: () => word('c11', 7), anchor: [0.6, 0.82]},
  ]},
];
SHOT.hud1 = {from: word('c11', 3) - 0.08, to: word('c11', 8) - 0.1};
STAGE.hud1 = INSERTS[0].stage;
const HUD: Record<string, Callout[] | undefined> = Object.fromEntries([...SHOTS, ...INSERTS].map((s) => [s.id, s.hud]));
const PUNCH: Record<string, ShotDef['punch']> = Object.fromEntries(SHOTS.map((s) => [s.id, s.punch]));
const END_T = SHOT.sip.to;
const IRIS = {from: END_T - 0.55, to: END_T - 0.08};
export const EP02R_FRAMES = f(END_T);

const {openness, captionAt} = speech(LINES, SAY, {
  'No.': 'NOLE.', 'Mick,': 'MICK.', 'Ha!': 'HA!', 'coli?': 'COLI?!', 'soda?': 'SODA?!', 'wall?': 'WALL?!', 'Canopus?': 'CANOPUS?',
  'touchy.': 'TOUCHY.', '100,': '$100,', '150': '$150', 'mercury,': 'MERCURY.', 'LEDs': 'LEDS', 'coli.': 'COLI.',
});

// ── Acting ─────────────────────────────────────────────────────────────────────────────────

const k = (t: number, pose: Partial<Pose>, stiff?: number): Key => ({at: f(t), pose, stiff});

/** The flow switch: the pour (stream) and the LED share this one signal. */
const POURS: [number, number][] = [
  [word('k2a', 0) - 0.04, word('k2b', 0) - 0.04],
  [word('k2c', 0) - 0.04, word('k2d', 0) - 0.04],
];
const pouring = (t: number) => POURS.some(([a, b]) => t >= a && t < b);
const poured = (t: number) => POURS.reduce((s, [a, b]) => s + Math.max(0, Math.min(t, b) - a), 0);

const T = {
  slam: 0.2,
  swing: word('c_bolt', 3) - 0.1, // "bolt" — the tank swings toward the wall
  walk: SHOT.door.from + 0.05,
  walkEnd: SHOT.door.from + 0.95,
  reveal: word('n_flush', 11) - 0.05, // "this"
  price: word('c14', 10) - 0.05,
  fumble: AT.c14 + LINES.c14.dur + 0.12,
  dropSleeve: AT.c14 + LINES.c14.dur + 0.42,
  bulbHit: SHOT.floor.from + 0.22,
  gloves: SHOT.merc.from, // he's gloved up off-screen while she says it
  exit: SHOT.exit.from + 0.15, // walks out dialling
  scribble: word('i_merc', 1) + 0.35, // she writes it up in the pause
  install: SHOT.under.from + 0.15,
};
const FALL = 0.26;
const BOBBLE = 0.42;

const KEYS: Record<Who, Key[]> = {
  kid: [
    k(-1, {armL: {a: 170, e: 0, hand: 'grip'}, look: [-0.5, -0.9], mood: 0.8, eyes: 'happy'}), // on tiptoe, cup up under the red nozzle (handAt-solved: 739,1075)
    k(T.slam + 0.05, {armL: {a: 160, e: 10, hand: 'grip'}, lean: 2, eyes: 'wide', brow: 1, look: [-0.8, -0.3], mood: -0.4}, 300),
    k(AT.i1e + 1, {look: [-0.9, -0.3], brow: 0.6, browTilt: 0.8, mood: -0.7, eyes: 'open', lean: 0}),
    // staring at the mercury, the cup goes down slowly
    k(SHOT.thirst.from, {armL: {a: 60, e: 70, hand: 'grip'}, armR: POSES.idle.armR, eyes: 'wide', brow: 0.8, browTilt: 0.9, look: [0.2, 0.8], mood: -0.4, head: 0, headY: 0}),
    k(word('k_thirst', 1), {armL: {a: 20, e: 20, hand: 'grip'}, head: -5, mood: -0.7}, 120),
    k(word('k_thirst', 3), {look: [0.7, 0], brow: 0.4, browTilt: 1}),
    // strobe: cup under the nozzle (left), the other hand on the lever
    k(SHOT.strobe.from, {armL: {a: 170, e: 0, hand: 'grip'}, // cup at full stretch under the red nozzle: the pour reads (739,1075)
       armR: POSES.idle.armR, look: [-0.8, -0.7], eyes: 'open', brow: 0.6, mood: 0.8, head: 0}),
    ...POURS.flatMap(([a, b]) => [
      k(a, {head: -4, eyes: 'happy', mood: 1}, 300),
      k(b, {head: 4, eyes: 'wide', mood: 0.5}, 300),
    ]),
    k(SHOT.strobe.to, {eyes: 'open', mood: 0.2, head: 0}),
    k(SHOT.sip.from, {armL: {a: 120, e: 135, hand: 'grip'}, armR: POSES.idle.armR, head: 10, look: [0, -0.4], eyes: 'happy', mood: 1}),
  ],
  insp: [
    k(-1, {armR: {a: -10, e: -120, hand: 'grip'}, look: [0.8, 0], brow: -0.5, mood: -0.3}),
    // the slam: clipboard out in front of the cup
    k(T.slam, {armR: {a: 150, e: 0, hand: 'grip'}, lean: 6, brow: -0.9, browTilt: -0.5, look: [0.9, -0.2], mood: -0.7}, 360),
    k(word('i1e', 4), {head: -4}),
    k(SHOT.open.to, {armR: {a: -10, e: -120, hand: 'grip'}, lean: 0, head: 0, look: [0.7, 0], brow: -0.6, browTilt: -0.4, mood: -0.5}),
    k(AT.i_merc - 0.06, {armL: {a: 60, e: 30, hand: 'point'}, armR: {a: -10, e: -120, hand: 'grip'}, lean: -3, brow: -1, browTilt: -0.6, look: [-0.6, 0.7], mood: -0.8}, 300),
    // writes it up: eyes on the board, the pen hand scribbling over it
    ...[0, 1, 2, 3, 4, 5].map((i) => k(T.scribble + i * 0.16, {armL: {a: 55 - (i % 2) * 8, e: -135 + (i % 2) * 10, hand: 'point'}, look: [0.1, 0.9], head: -6, brow: -0.6}, 400)), // pen on the board (handAt-solved a55 e-135)
    k(T.scribble + 1.1, {armL: POSES.idle.armL, look: [-0.6, 0.2], head: 0}),
  ],
  tony: [
    k(0, {look: [-0.6, 0], brow: 0.2, mood: 0}),
    k(AT.t_ecoli - 0.08, {armL: {a: 150, e: 40, hand: 'open'}, armR: {a: 150, e: 40, hand: 'open'}, eyes: 'wide', brow: 1, browTilt: 0.6, headY: -10, mood: -0.6, look: [-0.8, 0]}, 280),
    k(word('t_ecoli', 2) - 0.04, {head: 6, armL: {a: 60, e: 60, hand: 'point'}, armR: POSES.idle.armR}),
    k(SHOT.what.to, {armL: POSES.idle.armL, armR: POSES.idle.armR, headY: 0, head: 0}),
    // "What wall?!" — arms out at the cramped kitchen
    k(AT.t_wall - 0.06, {armL: {a: 100, e: 20, hand: 'open'}, armR: {a: 100, e: 20, hand: 'open'}, brow: 0.8, browTilt: 0.8, look: [0.7, 0], mood: -0.7, eyes: 'wide'}, 260),
    k(word('t_wall', 2), {armL: {a: 40, e: 60, hand: 'point'}, armR: POSES.idle.armR, head: -5, eyes: 'open', look: [0.9, 0]}),
    k(AT.t4 - 0.06, {armL: POSES.idle.armL, armR: {a: 30, e: 80, hand: 'open'}, brow: 0.3, browTilt: 0.3, head: 4, look: [-0.7, 0], mood: 0}),
    k(AT.t_hook - 0.06, {armR: {a: 50, e: 100, hand: 'thumb'}, head: -4, brow: 0.2, browTilt: 0, look: [0.8, 0], mood: 0.6}, 240),
  ],
  nole: [
    k(0, {look: [-0.9, 0]}),
    k(T.walkEnd, {look: [-0.9, 0], brow: 0.2, mood: 0.4}),
    k(AT.n_call2 - 0.05, {armR: {a: 30, e: 80, hand: 'open'}, head: 4, brow: 0.5, mood: 0.7}),
    k(AT.n1 - 0.05, {armR: POSES.idle.armR, head: 0, brow: -0.5, look: [-0.95, 0], mood: 0}),
    k(AT.n_flush - 0.05, {armR: {a: 35, e: 60, hand: 'open'}, look: [-0.8, 0], brow: 0.2, mood: 0.4}),
    k(T.reveal, {...POSES.showOff, armL: {a: 30, e: 115, hand: 'grip'}, look: [-0.5, -0.3], brow: 0.3, mood: 0.7}, 220),
    k(SHOT.gpm.from, {armR: POSES.idle.armR, look: [-0.4, -0.2], brow: 0.3, head: 0, mood: 0.6}),
    k(word('n_gpm', 0) - 0.05, {armR: {a: 40, e: 90, hand: 'open'}, look: [0, 0], brow: 0.5}),
    k(word('n_gpm', 4) - 0.05, {armR: {a: 50, e: 50, hand: 'open'}, head: 4, brow: 0.6, mood: 0.8}),
    k(SHOT.noMerc.from, {armR: POSES.idle.armR, look: [-0.4, -0.2], brow: 0.3, head: 0, mood: 0.6}),
    k(word('n8', 3) - 0.05, {armR: {a: 30, e: 80, hand: 'open'}, look: [0, 0], brow: 0.4}),
    k(word('n8', 5) - 0.05, {armR: {a: 45, e: 60, hand: 'open'}, head: 4, brow: 0.6}),
    k(word('n_led', 2) - 0.05, {armR: {a: 30, e: 100, hand: 'point'}, look: [-0.5, -0.3], brow: 0.5, head: -3}),
    k(word('n_led', 7) - 0.05, {armR: {a: 50, e: 40, hand: 'open'}, look: [0, 0], head: 0}),
    k(word('n_led', 13) - 0.05, {armR: {a: 40, e: 110, hand: 'thumb'}, brow: 0.7, mood: 0.9, head: 3}),
    k(word('n9', 0) - 0.05, {armR: {a: 40, e: 55, hand: 'open'}, look: [-0.9, 0], brow: 0.3, head: 0, mood: 0.5}),
    k(word('n9', 7) - 0.05, {armR: {a: -15, e: -110, hand: 'thumb'}, head: 5, brow: 0.8, wink: 1, mood: 0.9}, 230),
    k(word('n9', 11) + 0.05, {wink: 0}),
    k(word('n9', 12) - 0.05, {armR: {a: 40, e: 110, hand: 'thumb'}, head: 0, brow: 0.4, mood: 1}),
  ],
  micky: [
    // the tank on his shoulder, the other hand selling it
    k(0, {armR: {a: 55, e: 75, hand: 'grip'}, armL: {a: 40, e: 70, hand: 'open'}, look: [0.8, 0], brow: 0.5, mood: 0.9}),
    k(word('c_bolt', 0) - 0.05, {armL: {a: 60, e: 60, hand: 'point'}}),
    k(T.swing, {armR: {a: 112, e: 0, hand: 'grip'}, lean: 6, head: 6, eyes: 'happy'}, 230),
    k(word('c_bolt', 11) + 0.3, {armR: {a: 55, e: 75, hand: 'grip'}, lean: 0, head: 0, eyes: 'open'}),
    k(SHOT.eyesM.from, {armR: POSES.idle.armR, armL: POSES.idle.armL, brow: -0.7, browTilt: -0.4, mood: -0.5, look: [0.95, 0]}),
    k(AT.c11 - 0.05, {armR: {a: 50, e: 30, hand: 'point'}, armL: POSES.idle.armL, look: [0.9, 0], brow: 0.4, browTilt: 0, mood: 0.6}),
    k(word('c11', 8) - 0.05, {lean: -5, head: -8, headY: -10, eyes: 'happy', mood: 1, armL: {a: 20, e: 100, hand: 'mitt'}}, 240),
    k(SHOT.gpm.from, {lean: 0, head: 0, headY: 0, eyes: 'open', armL: POSES.idle.armL, armR: POSES.idle.armR}),
    k(SHOT.demo.from - 0.1, {armL: {a: 50, e: 60, hand: 'grip'}, armR: {a: 70, e: 70, hand: 'grip'}, look: [-0.6, 0], brow: 0.6, mood: 0.8, head: 4}),
    k(word('c14', 10) - 0.05, {armR: {a: 95, e: 70, hand: 'grip'}, head: 6, brow: 0.9, mood: 0.9}),
    k(word('c14', 13) - 0.05, {armR: {a: 60, e: 70, hand: 'grip'}, head: -4, lean: 3, brow: 0.5, browTilt: -0.3, mood: 0.7}),
    k(word('c14', 17) - 0.05, {armR: {a: 115, e: 45, hand: 'grip'}, lean: -2, head: 3, brow: 0.8, mood: 0.8}),
    k(T.fumble, {armR: {a: 80, e: 15, hand: 'open'}, eyes: 'wide', brow: 1, browTilt: 0.6, look: [0.4, -0.8], mood: -0.4}, 320),
    k(T.fumble + 0.22, {armR: {a: 130, e: 25, hand: 'open'}, armL: {a: 120, e: 40, hand: 'open'}, lean: 7, look: [0.3, -0.5]}, 300),
    k(T.fumble + 0.5, {armR: {a: 60, e: 30, hand: 'open'}, armL: {a: 45, e: 30, hand: 'open'}, lean: 3, look: [0.2, 0.85], browTilt: 1, mood: -0.9}, 260),
    // already gloved by the next time we see him (the Ep01 running gag)
    k(SHOT.noMerc.from, {armL: POSES.idle.armL, armR: POSES.idle.armR, look: [0.9, 0], brow: -0.4, browTilt: -0.3, mood: -0.5, eyes: 'open'}),
    // sleek: bends in, hand to chin, studying the installed unit — grudging respect
    k(SHOT.sleek.from, {lean: -8, head: -6, armR: {a: -60, e: -130, hand: 'mitt'} /* hand to chin, handAt-solved */, armL: POSES.idle.armL, look: [-0.8, 0.7], brow: 0.3, browTilt: 0.5, mood: -0.2, eyes: 'open'}),
    k(word('c_sleek', 2) - 0.05, {brow: 0.9, browTilt: 0, mood: 0.4, head: 4}),
    // exit: phone to his ear (handAt-solved a140 e40), walking out
    k(SHOT.exit.from, {lean: 0, head: 3, armR: {a: 140, e: 40, hand: 'grip'}, armL: POSES.idle.armL, look: [0.8, -0.2], brow: 0.5, browTilt: 0.3, mood: 0.3}),
    k(word('c_call', 7) - 0.05, {brow: 1, mood: 0.8, head: -3}),
  ],
};

const talkOf = (who: Who) => (g: number) => {
  const o = openness(g, 'all', who);
  return o;
};

// ── Props ──────────────────────────────────────────────────────────────────────────────────

const KIT = (n: string) => `stickman/props/lamp-kit/${n}.png`;
const SODA = '#6B3A1E';

/** A paper soda cup (fill 0–1); viewBox 44×60. */
const CupArt: React.FC<{fill: number}> = ({fill}) => {
  const y = 58 - 50 * fill;
  const half = (yy: number) => 4 + ((yy - 4) / 54) * 4; // the cup tapers
  return (
    <svg viewBox="0 0 44 60" width="100%" height="100%" style={{overflow: 'visible'}}>
      {fill > 0 && <path d={`M ${half(y)} ${y} L 8 58 L 36 58 L ${44 - half(y)} ${y} Z`} fill={SODA} />}
      <path d="M 2 4 L 8 58 L 36 58 L 42 4 Z" fill={fill > 0 ? 'rgba(255,255,255,0.15)' : '#FFFFFF'} stroke={CARTOON.ink} strokeWidth={3} strokeLinejoin="round" />
      <path d="M 4.6 24 L 39.4 24 L 38.2 36 L 5.8 36 Z" fill="#D8463A" opacity={0.9} />
    </svg>
  );
};
const cup = (fill: number, rot = 0): HeldProp => ({node: <CupArt fill={fill} />, w: 190, h: 260, grip: [0.5, 0.6], upright: true, rot});

/** The inspector's clipboard (the report); viewBox 60×80. */
const ClipboardArt: React.FC = () => (
  <svg viewBox="0 0 60 80" width="100%" height="100%" style={{overflow: 'visible'}}>
    <rect x="2" y="4" width="56" height="74" rx="4" fill="#B98552" stroke={CARTOON.ink} strokeWidth="3" />
    <rect x="8" y="12" width="44" height="60" fill="#FFFFFF" stroke={CARTOON.ink} strokeWidth="2" />
    {[24, 32, 40, 48].map((y) => <line key={y} x1="13" x2="47" y1={y} y2={y} stroke="#9AA3AD" strokeWidth="2" />)}
    <rect x="12" y="54" width="36" height="13" rx="2" fill="none" stroke="#D8463A" strokeWidth="3" transform="rotate(-8 30 60)" />
    <text x="30" y="64" fontSize="8.5" fontWeight="900" fill="#D8463A" textAnchor="middle" fontFamily="sans-serif" transform="rotate(-8 30 60)">POSITIVE</text>
    <rect x="20" y="0" width="20" height="10" rx="2" fill="#8E969F" stroke={CARTOON.ink} strokeWidth="2.5" />
  </svg>
);
const CLIPBOARD: HeldProp = {node: <ClipboardArt />, w: 300, h: 400, grip: [0.5, 0.25], upright: true};

/** Micky's phone; viewBox 30×56. */
const PhoneArt: React.FC = () => (
  <svg viewBox="0 0 30 56" width="100%" height="100%" style={{overflow: 'visible'}}>
    <rect x="2" y="2" width="26" height="52" rx="5" fill="#2A2D33" stroke={CARTOON.ink} strokeWidth="3" />
    <rect x="6" y="8" width="18" height="36" rx="2" fill="#5E7FA3" />
  </svg>
);

const UnitInHand: React.FC<{g0: number}> = ({g0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame + g0 - f(T.reveal), fps, config: POP});
  return <Img src={staticFile('product/c-uv200ps-4gpm.png')} style={{width: '100%', height: '100%', transform: `scale(${s})`, transformOrigin: '50% 95%'}} />;
};

const holdOf = (who: Who, t: number, g0: number): {L?: HeldProp; R?: HeldProp} | undefined => {
  if (who === 'kid') {
    if (t < SHOT.open.to || (t >= SHOT.thirst.from && t < SHOT.thirst.to)) return {L: cup(0)};
    if (t >= SHOT.strobe.from && t < SHOT.strobe.to) return {L: cup(Math.min(1, poured(t) / 1.0))};
    if (t >= SHOT.sip.from) return {L: cup(interpolate(t, [SHOT.sip.from, SHOT.sip.from + 0.6], [0.9, 0.45], {extrapolateRight: 'clamp'}), 35)};
  }
  if (who === 'insp') return {R: CLIPBOARD};
  if (who === 'micky') {
    if (t < SHOT.pitch.to) {
      const swing = interpolate(t, [T.swing - 0.05, T.swing + 0.2, T.swing + 0.5], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      return {R: {src: KIT('chamber'), w: 1150, h: 570, grip: [0.5, 0.55], upright: true, rot: -6 + swing * 14}};
    }
    if (t >= SHOT.demo.from - 0.1 && t < SHOT.demo.to) {
      return {
        L: t < T.dropSleeve ? {src: KIT('sleeve'), w: 640, h: 321, grip: [0.5, 0.5], upright: true, rot: 50} : undefined,
        R: t < T.fumble ? {src: KIT('bulb'), w: 560, h: 280, grip: [0.45, 0.5], upright: true, rot: -50} : undefined,
      };
    }
  }
  if (who === 'micky' && t >= SHOT.exit.from && t < SHOT.exit.to) return {R: {node: <PhoneArt />, w: 90, h: 168, grip: [0.5, 0.55], upright: true, rot: -12}};
  if (who === 'nole' && t >= T.reveal && t < SHOT.diy.to) {
    return {L: {node: <UnitInHand g0={g0} />, w: UNIT.w, h: UNIT.h, grip: UNIT.grip, upright: true}};
  }
  return undefined;
};

const handOnScreen = (a: Actor, g: number, fps: number, side: 'L' | 'R'): [number, number] => {
  const c = SPEC[a.who];
  const {p, lift} = bodyAt(KEYS[a.who], g, fps);
  const h = handAt(c, p, side, lift);
  const kk = sized(c, a.s);
  return [a.x + h.at[0] * kk, a.floor + h.at[1] * kk];
};

const Tube: React.FC<{n: string; x: number; y: number; w: number; rot?: number}> = ({n, x, y, w, rot = 0}) => (
  <Img src={staticFile(KIT(n))} style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: `translate(0, -50%) rotate(${rot}deg)`}} />
);

const Fall: React.FC<{n: string; at: number; from: [number, number]; floor: number; w: number; rot0: number; t: number}> = ({n, at, from, floor, w, rot0, t}) => {
  const d = t - at;
  if (d < 0) return null;
  const y = Math.min(floor, from[1] + (floor - from[1]) * (d / FALL) ** 2);
  const hit = d >= FALL;
  return <Tube n={hit ? `${n}-cracked` : n} x={from[0] + d * 60} y={y} w={w} rot={hit ? -3 : interpolate(d, [0, FALL], [rot0, -3])} />;
};

const Bobble: React.FC<{at: number; from: [number, number]; w: number; t: number}> = ({at, from, w, t}) => {
  const d = t - at;
  if (d < 0) return null;
  const up = d < BOBBLE ? Math.sin((Math.PI * d) / BOBBLE) * 230 : 0;
  const fall = d >= BOBBLE ? 0.5 * 9000 * (d - BOBBLE) ** 2 : 0;
  return <Tube n="bulb" x={from[0] + d * 140 + Math.sin(d * 30) * 12} y={from[1] - up + fall} w={w} rot={-50 + d * 620} />;
};

const Beads: React.FC<{t: number; x: number; y: number; scale: number}> = ({t, x, y, scale}) => {
  if (t < 0) return null;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <defs>
        <radialGradient id="hg3" cx="35%" cy="30%" r="70%">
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
        const bx = x + dir * dist * 1.6;
        const by = y + (((i * 17) % 14) - 7) * scale - Math.max(0, Math.sin(t * 9 + i) * 6 * scale * Math.exp(-t * 4));
        return <circle key={i} cx={bx} cy={by} r={r} fill="url(#hg3)" stroke="#3A3F46" strokeWidth={0.8 * scale} />;
      })}
    </svg>
  );
};

// ── The tech sheet ─────────────────────────────────────────────────────────────────────────

const CY = COLOR.beam;
const HudGrade: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{
    background: 'rgba(6,26,52,0.58)',
    backgroundImage: `linear-gradient(${CY}1A 2px, transparent 2px), linear-gradient(90deg, ${CY}1A 2px, transparent 2px)`,
    backgroundSize: '72px 72px',
    backgroundPosition: `0 ${frame * 1.5}px`,
    opacity: interpolate(frame, [0, 4], [0, 1], {extrapolateRight: 'clamp'}),
  }} />
);

const HudLayer: React.FC<{actor: Actor; callouts: Callout[]; g: number; frame: number}> = ({actor, callouts, g, frame}) => {
  const {fps} = useVideoConfig();
  const t = g / fps;
  const kk = sized(NOLE, actor.s);
  const [hx, hy] = handOnScreen(actor, g, fps, 'L');
  const w = UNIT.w * kk, h = UNIT.h * kk;
  const box = {x: hx - UNIT.grip[0] * w, y: hy - UNIT.grip[1] * h, w, h};
  const inn = spring({frame, fps, config: SNAP});
  const pad = 34;
  const L = 70;
  const corner = (x: number, y: number, sx: number, sy: number) => `M ${x} ${y + sy * L} L ${x} ${y} L ${x + sx * L} ${y}`;
  const bx0 = box.x - pad, by0 = box.y - pad, bx1 = box.x + box.w + pad, by1 = box.y + box.h + pad;
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  const R = Math.max(box.w, box.h) * 0.66;
  const scanY = box.y + ((frame % 36) / 36) * box.h;
  const labelX = 54;
  const labelY0 = Math.min(by1 + 70, 1890 - callouts.length * 92);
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
          const ex = labelX + 30 + (ax - labelX - 30) * 0.35;
          const pts = `${ax},${ay} ${ax + (ex - ax) * grow},${ay + (ly - ay) * grow} ${ex + (labelX + 30 - ex) * grow},${ly}`;
          return (
            <g key={i}>
              <circle cx={ax} cy={ay} r={11 + Math.sin(d * 10) * 2} fill={CY} />
              <circle cx={ax} cy={ay} r={22 + d * 30} fill="none" stroke={CY} strokeOpacity={Math.max(0, 0.8 - d * 1.6)} strokeWidth={3} />
              <polyline points={pts} fill="none" stroke={CY} strokeWidth={3.5} />
            </g>
          );
        })}
      </svg>
      <div style={{position: 'absolute', left: bx0, top: by0 - 46, opacity: inn, color: CY, fontSize: 24, fontWeight: 800, letterSpacing: '0.14em', whiteSpace: 'nowrap'}}>
        ◉ C-UV200PS · 4 GPM
      </div>
      {callouts.map((c, i) => {
        const d = t - c.at();
        if (d < 0) return null;
        const n = Math.min(c.text.length, Math.floor(d * 45) + 1);
        return (
          <div key={i} style={{position: 'absolute', left: labelX, top: labelY0 + i * 92 - 36, padding: '12px 22px', border: `3px solid ${CY}`, borderRadius: RADIUS.sm, background: 'rgba(4,20,40,0.82)', color: COLOR.paper, fontSize: 34, fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', whiteSpace: 'nowrap', boxShadow: `0 0 28px ${CY}55`, opacity: interpolate(d, [0, 0.08], [0, 1], {extrapolateRight: 'clamp'})}}>
            {c.text.slice(0, n)}
            {n < c.text.length && <span style={{color: CY}}>▌</span>}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const PriceTag: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  const d = t - T.price;
  if (d < 0 || t > T.fumble) return null;
  const s = spring({frame: Math.round(d * fps), fps, config: POP});
  return (
    <div style={{position: 'absolute', left: 40, top: 470, transform: `rotate(-8deg) scale(${s})`, transformOrigin: '30% 50%', fontFamily: SANS, padding: '18px 30px', borderRadius: RADIUS.lg, background: COLOR.orange, color: COLOR.paper, boxShadow: '0 16px 36px rgba(0,0,0,0.25)', border: `6px solid ${COLOR.paper}`}}>
      <div style={{fontSize: 78, fontWeight: 900, lineHeight: 1}}>$100–150</div>
      <div style={{fontSize: 30, fontWeight: 800, letterSpacing: '0.1em', marginTop: 6}}>EVERY. SINGLE. YEAR.</div>
    </div>
  );
};

// ── The fountain cabinet (set coords of diner-under, 1080×1920) ─────────────────────────────

/** The 4 GPM on the feed line inside the cabinet, and the pour from the yellow nozzle. */
const CAB = {x: 590, bottom: 1488, w: 230};
const NOZZLE: V2 = [744, 736]; // the red nozzle's tip (set pixels ×1.406)
const Installed: React.FC<{t: number; lit: boolean; popAt: number}> = ({t, lit, popAt}) => {
  const {fps} = useVideoConfig();
  const s = spring({frame: Math.round((t - popAt) * fps), fps, config: POP});
  const h = CAB.w * (1317 / 1177);
  return (
    <>
      {lit && <div style={{position: 'absolute', left: CAB.x - 260, top: CAB.bottom - h / 2 - 260, width: 520, height: 520, borderRadius: '50%', background: `radial-gradient(circle, ${CY}AA 0%, ${CY}44 35%, transparent 70%)`}} />}
      <Img src={staticFile('product/c-uv200ps-4gpm.png')} style={{position: 'absolute', left: CAB.x - CAB.w / 2, top: CAB.bottom - h, width: CAB.w, height: h, transform: `scale(${t < popAt ? 0 : s})`, transformOrigin: '50% 100%', filter: lit ? `drop-shadow(0 0 18px ${CY})` : undefined}} />
    </>
  );
};
const Stream: React.FC<{to: number}> = ({to}) => (
  <div style={{position: 'absolute', left: NOZZLE[0] - 7, top: NOZZLE[1], width: 14, height: Math.max(0, to - NOZZLE[1]), borderRadius: 7, background: SODA, opacity: 0.95, boxShadow: `0 0 0 3px ${CARTOON.ink}`}} />
);

// ── A staged shot ──────────────────────────────────────────────────────────────────────────

const setOffset = (z: number, fx: number, fy: number): [number, number] => [
  Math.min(0, Math.max(1080 - 1080 * z, 540 - z * fx)),
  Math.min(0, Math.max(1920 - 1920 * z, 960 - z * fy)),
];

const Staged: React.FC<{id: string}> = ({id}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = STAGE[id];
  const g0 = f(SHOT[id].from);
  const g = frame + g0;
  const t = g / fps;
  const len = f(SHOT[id].to - SHOT[id].from);
  const hud = HUD[id];
  const punch = PUNCH[id];
  const push = interpolate(frame, [0, len], [1, 1.035]) * (hud ? interpolate(frame, [0, 6], [1.1, 1], {extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 3}) : 1) * (punch && t >= punch.at() && (!punch.until || t < punch.until()) ? punch.z : 1);
  const origin = punch ? `${st.actors[0].x}px 760px` : '540px 1000px';
  let shake = 0;
  for (const s of [T.dropSleeve + FALL, T.bulbHit, T.slam + 0.06]) {
    const d = g - f(s);
    if (d >= 0 && d < 9) shake = (s === T.slam + 0.06 ? 8 : 14) * (1 - d / 9);
  }
  const [ox, oy] = setOffset(st.z, st.fx, st.fy);
  const gloved = t >= T.gloves;

  const actorX = (a: Actor) => {
    if (id === 'door' && a.who === 'nole') return interpolate(t, [T.walk, T.walkEnd], [1300, a.x], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 2});
    if (id === 'exit' && a.who === 'micky') return interpolate(t, [T.exit, SHOT.exit.to + 0.4], [a.x, 1300], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x});
    if (id === 'open' && a.who === 'insp') return interpolate(t, [0, T.slam], [-350, a.x], {extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 3});
    return a.x;
  };
  const strideOf = (a: Actor) => {
    if (id === 'door' && a.who === 'nole' && t > T.walk && t < T.walkEnd) return (t - T.walk) * Math.PI * 4.4;
    if (id === 'exit' && a.who === 'micky' && t > T.exit) return (t - T.exit) * Math.PI * 3.6;
    return undefined;
  };
  const demo = st.actors.find((a) => a.who === 'micky');
  const cab = id === 'under' || id === 'strobe' || id === 'sleek';
  const kidA = st.actors.find((a) => a.who === 'kid');
  // set coords → screen (for the cabinet layer, drawn in set space)
  const setLayer = {position: 'absolute' as const, left: ox, top: oy, width: 1080, height: 1920, transform: `scale(${st.z})`, transformOrigin: '0 0'};

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${shake ? Math.sin(frame * 2.7) * shake : 0}px, ${shake ? Math.cos(frame * 3.3) * shake * 0.8 : 0}px) scale(${push})`, transformOrigin: origin}}>
        <Img src={staticFile(`stickman/sets/${st.set}.png`)} style={{position: 'absolute', left: ox, top: oy, width: 1080 * st.z, height: 1920 * st.z, filter: hud ? 'blur(14px) brightness(0.62) saturate(0.6)' : undefined}} />
        {hud && <HudGrade frame={frame} />}
        {cab && (
          <div style={setLayer}>
            <Installed t={t} lit={pouring(t)} popAt={id === 'under' ? T.install : -1} />
            {id === 'strobe' && pouring(t) && kidA && <Stream to={handOnScreen(kidA, g, fps, 'L')[1] - 0.6 * 260 * sized(KID, kidA.s) + 12} />}
          </div>
        )}
        {id === 'demo' && <Tube n="box" x={900} y={1745} w={210} />}
        {st.actors.map((a) => (
          <Puppet key={a.who} c={SPEC[a.who]} x={actorX(a)} y={a.floor} scale={a.s} keys={KEYS[a.who]} talk={talkOf(a.who)} from={g0} seed={a.who}
            hands={a.who === 'micky' && gloved ? GLOVES : undefined} stride={strideOf(a)} hold={holdOf(a.who, t, g0)} flip={a.flip} />
        ))}
        {id === 'demo' && demo && (
          <>
            <Fall n="sleeve" at={T.dropSleeve} from={handOnScreen(demo, f(T.dropSleeve), fps, 'L')} floor={demo.floor - 18} w={640 * sized(MICKY, demo.s)} rot0={50} t={t} />
            <Bobble at={T.fumble} from={handOnScreen(demo, f(T.fumble), fps, 'R')} w={560 * sized(MICKY, demo.s)} t={t} />
          </>
        )}
        {hud && <HudLayer actor={st.actors[0]} callouts={hud} g={g} frame={frame} />}
        {id === 'floor' && (
          <>
            <Tube n="sleeve-cracked" x={330} y={1500} w={560} rot={-4} />
            {t < T.bulbHit
              ? <Tube n="bulb" x={700} y={interpolate(t, [SHOT.floor.from, T.bulbHit], [-200, 1530], {easing: (x) => x * x})} w={500} rot={interpolate(t, [SHOT.floor.from, T.bulbHit], [30, -3])} />
              : <Tube n="bulb-cracked" x={700} y={1530} w={500} rot={-3} />}
            <Beads t={t - T.bulbHit} x={700} y={1600} scale={3} />
          </>
        )}
      </AbsoluteFill>
      {id === 'under' && <Sparkles x={CAB.x * st.z + ox} y={(CAB.bottom - 130) * st.z + oy} r={190} at={f(T.install - SHOT.under.from) + 4} />}
      {id === 'under' && <EfficacyCard from={f(T.install - SHOT.under.from) + 12} />}
      {id === 'door' && <LowerThird at={0.4} />}
      {id === 'demo' && <PriceTag t={t} />}
      {hud && <AbsoluteFill style={{background: COLOR.paper, opacity: interpolate(frame, [0, 4], [0.75, 0], {extrapolateRight: 'clamp'})}} />}
    </AbsoluteFill>
  );
};

const IrisOut: React.FC = () => {
  const frame = useCurrentFrame();
  const kid = STAGE.sip.actors[0];
  const kx = kid.x, ky = kid.floor + (skeleton(KID).headTop + KID.head.mouth[1]) * sized(KID, kid.s);
  const r = interpolate(frame, [0, f(IRIS.to - IRIS.from)], [1400, 0], {extrapolateRight: 'clamp', easing: (x) => x * x});
  return (
    <svg style={{position: 'absolute', left: 0, top: 0}} width={1080} height={1920}>
      <path fillRule="evenodd" fill="#000" d={`M0 0H1080V1920H0Z M ${kx - r} ${ky} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`} />
    </svg>
  );
};

// ── Sound ──────────────────────────────────────────────────────────────────────────────────

type Cue = {file: string; at: number; vol: number; len: number};
const SFX: Cue[] = [
  {file: 'whoosh-swish', at: T.slam - 0.12, vol: 0.5, len: 0.45},
  {file: 'glove', at: T.slam + 0.04, vol: 0.85, len: 0.6}, // the clipboard slap
  {file: 'whoosh-swing', at: T.swing - 0.06, vol: 0.75, len: 0.85},
  {file: 'door', at: SHOT.door.from, vol: 0.8, len: 1.6},
  {file: 'standoff', at: SHOT.eyesM.from, vol: 0.6, len: 2.2},
  {file: 'pop', at: T.reveal, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: T.reveal + 0.05, vol: 0.35, len: 1},
  {file: 'kaching', at: T.price, vol: 0.7, len: 0.95},
  {file: 'whoosh-swish', at: T.fumble + 0.15, vol: 0.45, len: 0.45},
  {file: 'crack', at: T.dropSleeve + FALL, vol: 0.85, len: 1.2},
  {file: 'crack', at: T.bulbHit, vol: 1, len: 1.5},
  {file: 'scribble', at: T.scribble, vol: 0.6, len: 1.1},
  {file: 'dial', at: SHOT.exit.from + 0.05, vol: 0.55, len: 0.7},
  {file: 'kaching', at: AT.c_call + LINES.c_call.dur + 0.08, vol: 0.55, len: 0.95}, // he's going to sell them
  {file: 'pop', at: T.install, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: T.install + 0.1, vol: 0.35, len: 1},
  {file: 'gulp', at: SHOT.sip.from + 0.1, vol: 0.7, len: 0.65},
  {file: 'boing', at: IRIS.to - 0.12, vol: 0.4, len: 0.69},
];
// The flow switch: a click up as the LED comes on, a click down as it stops.
for (const [a, b] of POURS) SFX.push({file: 'blip1', at: a, vol: 0.55, len: 0.24}, {file: 'blip3', at: b, vol: 0.45, len: 0.24});
for (const id of ['hud1', 'gpm', 'noMerc']) {
  SFX.push({file: 'whoosh-zoom', at: SHOT[id].from - 0.04, vol: 0.5, len: 0.65}, {file: 'hud', at: SHOT[id].from, vol: 0.45, len: 1.9});
}
[...INSERTS, ...SHOTS].forEach((s) => s.hud?.forEach((c, i) => SFX.push({file: `blip${(i % 3) + 1}`, at: c.at(), vol: 0.5, len: 0.24})));
for (const id of ['diy', 'demo']) SFX.push({file: 'whoosh-swish', at: PUNCH[id]!.at() - 0.03, vol: 0.3, len: 0.45});
const steps = (from: number, to: number, rate: number) => {
  for (let n = 0; from + (0.5 + n) / rate < to; n++) SFX.push({file: n % 2 ? 'step2' : 'step', at: from + (0.5 + n) / rate, vol: 0.55, len: 0.25});
};
steps(T.walk, T.walkEnd, 4.4);
steps(T.exit, SHOT.exit.to, 3.6);

const BED_VOL = 0.16;
const SPEAKING: number[] = (() => {
  const onA = new Array(EP02R_FRAMES).fill(0);
  for (const {id, at} of SAY) for (let g = f(at); g < f(at + LINES[id].dur) && g < onA.length; g++) onA[g] = 1;
  return onA.map((_, g) => {
    let sum = 0, n = 0;
    for (let d = -6; d <= 6; d++) if (onA[g + d] !== undefined) { sum += onA[g + d]; n++; }
    return sum / n;
  });
})();

const span = (a: number, b: number) => ({from: f(a), durationInFrames: Math.max(1, f(b) - f(a))});
const fadeOut = (fr: number, len: number) => interpolate(fr, [f(len) - 5, f(len)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const Ep02R: React.FC = () => (
  <AbsoluteFill style={{background: CARTOON.set, fontFamily: SANS}}>
    {SHOTS.map(({id}) => (
      <Sequence key={id} {...span(SHOT[id].from, SHOT[id].to)}><Staged id={id} /></Sequence>
    ))}
    {INSERTS.map(({id}) => (
      <Sequence key={id} {...span(SHOT[id].from, SHOT[id].to)}><Staged id={id} /></Sequence>
    ))}
    <Sequence from={0} durationInFrames={f(IRIS.from)}><Caption captionAt={captionAt} /></Sequence>
    <Sequence {...span(IRIS.from, END_T)}><IrisOut /></Sequence>
    {SAY.map(({id, at}) => (
      <Sequence key={id} from={f(at)} durationInFrames={f(LINES[id].dur) + 3}>
        <Audio src={staticFile(LINES[id].file)} playbackRate={RATE} />
      </Sequence>
    ))}
    {SFX.map(({file, at, vol, len}, i) => (
      <Sequence key={i} from={Math.max(0, f(at))} durationInFrames={f(len)}>
        <Audio src={staticFile(`stickman/${LIB}/sfx/${file}.mp3`)} volume={(fr) => vol * fadeOut(fr, len)} />
      </Sequence>
    ))}
    <Audio src={staticFile(`stickman/${LIB}/sfx/bed.mp3`)} loop volume={(g) => BED_VOL * (1 - 0.6 * (SPEAKING[g] ?? 0)) * interpolate(g, [0, 8, f(END_T) - 20, f(END_T)], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
  </AbsoluteFill>
);

export const EP02R_SHOTS = SHOTS.map((s) => ({id: s.id, from: SHOT[s.id].from, to: SHOT[s.id].to}));
