/**
 * Canopus Stickman · Ep01 remake "Boil Notice" v2 — staged shot by shot. 9:16, ≤ 45 s.
 *
 * v2 answers Samir's v1 review (skill lessons 2026-12-03):
 *  - Every shot is staged on its own (set angle, who, where): no world line-up, no camera
 *    sliding across it. Singles for speakers; the listener's reaction is its own cut.
 *  - Held things are parented to the hand inside the rig (Puppet `hold`): the chamber, the
 *    sleeve and bulb, the glass, and the unit. Nothing floats.
 *  - More of the house: sink wall, the reverse (stove) wall, the doorway, a floor insert,
 *    under the sink.
 *  - Cut for length: Micky's opener (c1), the upkeep question (m3) and "Easy." (c7). We join
 *    Micky mid-pitch, and he volunteers the yearly routine as a flex, then botches it.
 *
 * WHAT IS REAL: the unit in Nole's hand is the manufacturer's render of the C-UV200P (2 GPM)
 * (public/product, transparent), and the installed shot / end card are the live CAD. The lamp
 * kit is generic drawn props — no real brand. CLAIMS (products.ts): compact / no mercury / no
 * yearly lamp / fastService / ledLife2gpm / VS_LAMP_TALK.heat (no Canopus unit heats water).
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CARTOON, COLOR, FPS, RADIUS} from '../brand';
import {SANS} from '../fonts';
import {POP, SNAP, rise} from '../motion';
import {Caption, f, speech, type Line, type Say} from './kit';
import {KID, MICKY, MOM, NOLE, POSES, Puppet, bodyAt, handAt, sized, skeleton, type CharacterSpec, type HeldProp, type Key, type Pose} from './rig/Puppet';
import {LowerThird, Under} from './Ep01R';
import LINES_RAW from './ep01r-lines.json';

const EP = 'ep01r';
/** Voice playback rate: quicker reads as comic timing (Remotion keeps the pitch). */
const RATE = 1.12;
/** A breath before a reply (Samir 2026-12-04: "speaking back and forth way too fast"). Added
 * whenever the speaker changes, on top of each line's own gap. */
const TURN = 0.28;
const LINES: Record<string, Line> = Object.fromEntries(
  Object.entries(LINES_RAW as unknown as Record<string, Line>).map(([k, l]) => [k, {...l, dur: l.dur / RATE, words: l.words.map((w) => ({...w, s: w.s / RATE, e: w.e / RATE}))}]),
);
const GLOVES = '#F2C230';

// ── Cast and framing helpers ───────────────────────────────────────────────────────────────

type Who = 'nole' | 'micky' | 'mom' | 'kid';
const SPEC: Record<Who, CharacterSpec> = {nole: NOLE, micky: MICKY, mom: MOM, kid: KID};
const height = (c: CharacterSpec) => -skeleton(c).headTop * sized(c, 1);
const NOLE_H = height(NOLE);

type Actor = {who: Who; x: number; s: number; floor: number; flip?: boolean};
/** A single: head top at `top`. Nole and Micky share a floor at the same scale, so the
 * height difference always reads (Nole is taller — non-negotiable). */
const med = (who: Who, x: number, s: number, top = 560): Actor => {
  const h = who === 'micky' || who === 'nole' ? NOLE_H : height(SPEC[who]);
  return {who, x, s, floor: top + h * s};
};
/** Extreme close-up: the eyes at screen y. */
const eyes = (who: Who, x: number, s: number, y = 1000): Actor => {
  const c = SPEC[who];
  const eyeY = (skeleton(c).headTop + c.head.eyes[0][1]) * sized(c, 1);
  return {who, x, s, floor: y - eyeY * s};
};
/** Full figures standing on one floor line. */
const on = (who: Who, x: number, s: number, floor: number): Actor => ({who, x, s, floor});

type Stage = {set: string; z: number; fx: number; fy: number; actors: Actor[]};
const SET = {sink: 'kitchen-ep01', stove: 'kitchen-stove', door: 'kitchen-doorway', under: 'undersink'};

/** Nole framed on his unit for the HUD: the unit centre-left, his face clear of the call-outs. */
const HUD_NOLE = med('nole', 900, 1.08, 600);

// ── Shot list: the staging is the edit ──────────────────────────────────────────────────────

/** A spec call-out on the HUD: `anchor` is a point on the unit image (0–1), `at` seconds. */
type Callout = {text: string; at: () => number; anchor: V2};
type V2 = [number, number];
/** `hud`: the tech-sheet treatment (blurred, graded set; brackets; call-outs) on Nole's unit.
 * `punch`: a cut-in to `punch.z` at `punch.at()` (a held line gets a new framing). */
type ShotDef = {id: string; stage: Stage; lines: [string, number][]; tail: number; hud?: Callout[]; punch?: {at: () => number; z: number; until?: () => number}};
const SHOTS: ShotDef[] = [
  // Frame 1: the kid at the tap, Mom snatches the glass. Open loop: he never gets his drink.
  {id: 'open', stage: {set: SET.sink, z: 1.25, fx: 560, fy: 1150, actors: [on('kid', 270, 0.92, 1830), on('mom', 820, 0.92, 1830)]}, lines: [['m1', 0.25]], tail: 0.08},
  {id: 'kid1', stage: {set: SET.sink, z: 1.7, fx: 420, fy: 1200, actors: [med('kid', 520, 1.55)]}, lines: [['k1', 0.04]], tail: 0.08},
  // Micky, mid-pitch, chamber in hand (reverse angle: the stove wall behind him).
  {id: 'pitch', stage: {set: SET.stove, z: 1.2, fx: 600, fy: 1100, actors: [med('micky', 560, 0.98, 600)]}, lines: [['c2', 0.04]], tail: 0.12},
  // The chamber swings over their heads on "deal": they duck. Reaction cutaway.
  {id: 'duck', stage: {set: SET.sink, z: 1.4, fx: 540, fy: 1150, actors: [on('kid', 380, 1.0, 1900), on('mom', 740, 1.0, 1900)]}, lines: [], tail: 0.6},
  {id: 'door', stage: {set: SET.door, z: 1.0, fx: 540, fy: 960, actors: [on('nole', 640, 0.78, 1830)]}, lines: [], tail: 1.0},
  // The standoff: eyes, eyes (Western sting).
  {id: 'eyesM', stage: {set: SET.stove, z: 2.4, fx: 520, fy: 800, actors: [eyes('micky', 520, 2.5)]}, lines: [['c3', 0.15]], tail: 0.18},
  {id: 'eyesN', stage: {set: SET.door, z: 2.4, fx: 420, fy: 700, actors: [eyes('nole', 560, 2.5)]}, lines: [['n1', 0.08]], tail: 0.28},
  {id: 'ask', stage: {set: SET.sink, z: 1.35, fx: 420, fy: 1050, actors: [med('mom', 430, 1.2, 640)]}, lines: [['m2', 0.04]], tail: 0.06},
  {id: 'reveal', stage: {set: SET.door, z: 1.3, fx: 620, fy: 1050, actors: [med('nole', 620, 1.0)]}, lines: [['n2', 0.08]], tail: 0.25},
  // Micky names it in full ("that little LED-based UV system from Canopus?") — the HUD insert
  // (INSERTS, below) cuts in on the name, then back to him for "Ha!".
  {id: 'laugh', stage: {set: SET.stove, z: 1.3, fx: 440, fy: 1050, actors: [med('micky', 420, 1.05)]}, lines: [['c11', 0.03]], tail: 0.08},
  {id: 'little', stage: {set: SET.door, z: 1.45, fx: 640, fy: 1000, actors: [med('nole', 700, 1.12, 520)]}, lines: [['n3', 0.08], ['n4', 0.03]], tail: 0.2},
  // Maintenance is asked for, not dumped: Mom asks, Micky brags.
  {id: 'upkeep', stage: {set: SET.sink, z: 1.35, fx: 420, fy: 1050, actors: [med('mom', 430, 1.2, 640)]}, lines: [['m3', 0.05]], tail: 0.06},
  {id: 'easy', stage: {set: SET.stove, z: 1.3, fx: 600, fy: 1050, actors: [med('micky', 560, 0.95, 640)]}, lines: [['c8', 0.04]], tail: 0.08},
  // The price as a statement ("I'll be out every year… hundred, hundred fifty… real touchy"),
  // then — waving the bulb to make the point — it slips. He lunges, loses the sleeve too.
  // An ACCIDENT (Samir 2026-12-04: v3 read like he dropped it on purpose). Full figure so the
  // parts have a floor to land on.
  {id: 'demo', stage: {set: SET.stove, z: 1.05, fx: 560, fy: 1100, actors: [on('micky', 560, 0.78, 1790)]}, lines: [['c14', 0.04]], tail: 1.0, punch: {at: () => word('c14', 10) - 0.04, z: 1.3, until: () => word('c14', 13) - 0.04}},
  // Floor insert: the bulb lands, cracks, mercury rolls out. The gag gets its held beat.
  {id: 'floor', stage: {set: SET.sink, z: 2.8, fx: 540, fy: 1330, actors: []}, lines: [], tail: 1.0},
  {id: 'cool', stage: {set: SET.sink, z: 1.7, fx: 620, fy: 1250, actors: [med('kid', 560, 1.55)]}, lines: [['k2', 0.03]], tail: 0.12},
  {id: 'mercury', stage: {set: SET.sink, z: 1.35, fx: 420, fy: 1050, actors: [med('mom', 430, 1.2, 640)]}, lines: [['m4', 0.03], ['m5', 0.05]], tail: 0.12},
  {id: 'gloves', stage: {set: SET.stove, z: 1.3, fx: 640, fy: 1050, actors: [med('micky', 620, 1.05)]}, lines: [['c9', 0.18]], tail: 0.22},
  // Nole on the Canopus: the tech-sheet HUD, call-outs on the words (claims: products.ts).
  {id: 'noMerc', stage: {set: SET.door, z: 1.7, fx: 560, fy: 900, actors: [HUD_NOLE]}, lines: [['n8', 0.05]], tail: 0.04, hud: [
    {text: 'Canopus LED UV-C', at: () => word('n8', 1), anchor: [0.62, 0.12]},
    {text: 'Mercury-free', at: () => word('n8', 4), anchor: [0.35, 0.55]},
    {text: 'No lamp replacements', at: () => word('n8', 6), anchor: [0.5, 0.8]},
  ]},
  {id: 'swap', stage: {set: SET.door, z: 1.7, fx: 560, fy: 900, actors: [HUD_NOLE]}, lines: [['n6', 0.03]], tail: 0.04, hud: [
    {text: 'LED Light Engine', at: () => word('n6', 1), anchor: [0.62, 0.12]},
    {text: 'Swaps from the front', at: () => word('n6', 7), anchor: [0.72, 0.6]},
    {text: 'External maintenance takes seconds', at: () => word('n6', 11), anchor: [0.86, 0.45]},
    {text: 'Every 2 years', at: () => word('n6', 13), anchor: [0.5, 0.82]},
  ]},
  // DIY — but call your guy (the dealer keeps the service). Cut-in on "But hey".
  {id: 'diy', stage: {set: SET.door, z: 1.3, fx: 620, fy: 1050, actors: [med('nole', 620, 1.0)]}, lines: [['n9', 0.06]], tail: 0.06, punch: {at: () => word('n9', 7) - 0.04, z: 1.22}},
  // Heat is asked about before it's answered: Mom asks, Micky admits his runs warm, Nole
  // answers on the HUD (CLAIMS.tempNeutral).
  {id: 'heatQ', stage: {set: SET.sink, z: 1.35, fx: 420, fy: 1050, actors: [med('mom', 430, 1.2, 640)]}, lines: [['m8', 0.06]], tail: 0.08, punch: {at: () => word('m8', 1) - 0.04, z: 1.15}},
  {id: 'warm', stage: {set: SET.stove, z: 1.3, fx: 640, fy: 1050, actors: [med('micky', 620, 1.05)]}, lines: [['c13', 0.06]], tail: 0.2},
  {id: 'cold', stage: {set: SET.door, z: 1.7, fx: 560, fy: 900, actors: [HUD_NOLE]}, lines: [['n10', 0.05]], tail: 0.25, hud: [
    {text: 'Canopus LED UV-C', at: () => word('n10', 1), anchor: [0.62, 0.12]},
    {text: "Doesn't affect water temperature", at: () => word('n10', 5), anchor: [0.35, 0.55]},
  ]},
  {id: 'done', stage: {set: SET.sink, z: 1.35, fx: 420, fy: 1050, actors: [med('mom', 430, 1.2, 640)]}, lines: [['m6', 0.06], ['m7', 0.08]], tail: 0.08},
  {id: 'jaw', stage: {set: SET.stove, z: 1.6, fx: 600, fy: 900, actors: [med('micky', 560, 1.35, 520)]}, lines: [], tail: 0.6},
  {id: 'under', stage: {set: SET.under, z: 1, fx: 540, fy: 960, actors: []}, lines: [], tail: 1.3},
  {id: 'exit', stage: {set: SET.door, z: 1.0, fx: 540, fy: 960, actors: [on('micky', 360, 0.78, 1830)]}, lines: [['c10', 0.08]], tail: 0.45},
  // Payoff: the kid finally drinks — iris on his sip.
  {id: 'sip', stage: {set: SET.sink, z: 1.3, fx: 540, fy: 1150, actors: [on('kid', 320, 1.0, 1880), on('mom', 810, 0.95, 1880)]}, lines: [['k3', 0.6]], tail: 0.75},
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
  // Director's checklist, automated: whoever speaks is in the shot their line plays in.
  for (const s of SHOTS) {
    for (const [id] of s.lines) {
      if (!s.stage.actors.some((a) => a.who === LINES[id].who)) throw new Error(`Ep01R2: ${id} (${LINES[id].who}) is not in shot ${s.id}`);
    }
  }
}
function word(id: string, i: number) {
  return AT[id] + LINES[id].words[i].s;
}
/** Inserts cut over a running line: Micky's voice carries over the HUD on the unit
 * (a deliberate off-screen voice over an insert — the one exception to speaker-on-screen). */
const INSERTS: ShotDef[] = [
  {id: 'hud1', stage: {set: SET.door, z: 1.7, fx: 560, fy: 900, actors: [HUD_NOLE]}, lines: [], tail: 0, hud: [
    {text: 'LED-based UV-C', at: () => word('c11', 3) + 0.05, anchor: [0.62, 0.12]},
    {text: 'Mercury-free', at: () => word('c11', 5), anchor: [0.35, 0.55]},
    {text: 'Fits under the sink', at: () => word('c11', 7), anchor: [0.5, 0.82]},
  ]},
];
SHOT.hud1 = {from: word('c11', 3) - 0.08, to: word('c11', 8) - 0.1};
STAGE.hud1 = INSERTS[0].stage;
const HUD: Record<string, Callout[] | undefined> = Object.fromEntries([...SHOTS, ...INSERTS].map((s) => [s.id, s.hud]));
const PUNCH: Record<string, ShotDef['punch']> = Object.fromEntries(SHOTS.map((s) => [s.id, s.punch]));
/** No brand card (Samir 2026-12-03): the episode ends on the kid's sip, iris out to black. */
const END_T = SHOT.sip.to;
const IRIS = {from: END_T - 0.55, to: END_T - 0.08};
export const EP01R2_FRAMES = f(END_T);

const {openness, captionAt} = speech(LINES, SAY, {'No.': 'NOLE.', 'Mick,': 'MICK.', 'Ha!': 'HA!', 'mercury?': 'MERCURY?!', 'not': 'NOT', 'Done.': 'DONE.', 'touchy.': 'TOUCHY.', 'canopus?': 'CANOPUS?', '100,': '$100,', '150': '$150'});

// ── Acting: every key lands on a word ───────────────────────────────────────────────────────

const k = (t: number, pose: Partial<Pose>, stiff?: number): Key => ({at: f(t), pose, stiff});
const T = {
  snatch: word('m1', 0) - 0.05,
  swing: word('c2', 5) - 0.12, // "deal" — the chamber swings over their heads
  walk: SHOT.door.from + 0.05,
  walkEnd: SHOT.door.from + 0.95,
  reveal: word('n2', 0) - 0.05,
  price: word('c14', 10) - 0.05, // "hundred"
  fumble: AT.c14 + LINES.c14.dur + 0.12, // waving the bulb on the point he just made: it slips
  dropSleeve: AT.c14 + LINES.c14.dur + 0.42, // the lunge for the bulb lets go of the sleeve
  bulbHit: SHOT.floor.from + 0.22,
  gloves: SHOT.gloves.from,
  exit: AT.c10 + 0.25,
};
const FALL = 0.26; // a tube from hand height to the floor
const BOBBLE = 0.42; // the bulb pops up off his fingertips before it falls

const KEYS: Record<Who, Key[]> = {
  kid: [
    k(0, {armR: {a: 150, e: 25, hand: 'grip'}, look: [0.3, -0.8], mood: 0.4}), // glass up to the tap
    k(T.snatch + 0.1, {armR: {a: 60, e: 60, hand: 'open'}, look: [0.9, -0.2], brow: 0.6, browTilt: 0.8, mood: -0.5, eyes: 'wide'}, 240),
    k(AT.k1, {armR: POSES.idle.armR, head: -6, look: [0.6, -0.4], browTilt: 1, mood: -0.8}),
    k(SHOT.duck.from, {headY: 170, lean: -8, eyes: 'wide', brow: 1, look: [0.4, -0.8], armL: {a: 150, e: 40, hand: 'open'}, armR: {a: 150, e: 40, hand: 'open'}, mood: -0.6}, 300),
    k(SHOT.duck.to + 0.2, {headY: 0, lean: 0, eyes: 'open', brow: 0.2, look: [0.7, 0], armL: POSES.idle.armL, armR: POSES.idle.armR, mood: 0}),
    k(AT.k2 - 0.12, {eyes: 'wide', brow: 1, look: [0.2, 0.7], mood: 1, armL: {a: 70, e: 50, hand: 'open'}, armR: {a: 70, e: 50, hand: 'open'}}, 260),
    k(SHOT.cool.to, {eyes: 'open', brow: 0.2, look: [0.6, 0], mood: 0.3, armL: POSES.idle.armL, armR: POSES.idle.armR}),
    k(SHOT.sip.from, {armR: {a: 120, e: 135, hand: 'grip'}, head: -10, look: [0, -0.4], eyes: 'happy', mood: 1}),
  ],
  mom: [
    k(0, {look: [-0.7, -0.2], mood: 0, brow: -0.3}),
    k(T.snatch, {armL: {a: 45, e: 70, hand: 'grip'}, lean: -4, brow: -0.6, browTilt: -0.4, look: [-0.8, 0], mood: -0.6}, 260),
    k(word('m1', 3) - 0.05, {head: -6, brow: 0.4, browTilt: 0.6, look: [-0.4, 0]}),
    k(SHOT.duck.from, {armL: {a: 150, e: -45, hand: 'open'}, headY: 140, lean: 6, eyes: 'wide', brow: 1, look: [-0.3, -0.8], mood: -0.6}, 300),
    k(SHOT.duck.to + 0.2, {armL: POSES.idle.armL, headY: 0, lean: 0, eyes: 'open', brow: -0.4, look: [0.9, 0], mood: -0.2}),
    k(AT.m2 - 0.05, {armL: {a: -25, e: -70, hand: 'mitt'}, armR: {a: -25, e: -70, hand: 'mitt'}, look: [0.8, 0], brow: -0.4, mood: -0.2}), // arms crossed
    k(AT.m3 - 0.05, {armL: POSES.idle.armL, armR: {a: 30, e: 75, hand: 'open'}, head: 5, brow: 0.5, browTilt: 0.3, look: [0.8, 0], mood: 0}),
    k(AT.m4 - 0.08, {armL: POSES.idle.armL, armR: {a: 55, e: 40, hand: 'point'}, lean: 3, brow: -0.8, browTilt: -0.5, look: [0.7, 0.5], mood: -0.8}),
    k(AT.m5 - 0.05, {armR: {a: 30, e: 120, hand: 'open'}, armL: {a: 30, e: 120, hand: 'open'}, eyes: 'wide', brow: 1, browTilt: 0.8, look: [0.6, 0.6], mood: -0.5}, 240),
    k(AT.m8 - 0.05, {armL: POSES.idle.armL, armR: {a: 30, e: 75, hand: 'open'}, head: 5, brow: 0.6, browTilt: 0.3, look: [0.8, 0], mood: 0, eyes: 'open'}),
    k(AT.m6 - 0.05, {armL: POSES.idle.armL, armR: {a: 45, e: 30, hand: 'point'}, eyes: 'open', brow: -0.2, browTilt: 0, look: [0.8, 0], mood: 0.3}),
    k(AT.m7 - 0.04, {armR: {a: 40, e: 80, hand: 'thumb'}, head: 6, brow: 0.6, look: [0.9, 0], mood: 1}),
    k(SHOT.sip.from, {armR: POSES.idle.armR, look: [-0.6, 0.3], mood: 0.9, brow: 0.3}),
  ],
  nole: [
    k(0, {look: [-0.9, 0]}),
    k(T.walkEnd, {look: [-0.9, 0], brow: -0.2, mood: 0.2}),
    k(AT.n1 - 0.05, {brow: -0.5, look: [-0.95, 0], mood: 0}),
    k(T.reveal, {...POSES.showOff, armL: {a: 30, e: 115, hand: 'grip'}, look: [-0.5, -0.3], brow: 0.3, mood: 0.7}, 220),
    k(SHOT.little.from, {look: [-0.9, 0], brow: -0.2, head: 0, mood: 0.3}),
    k(AT.n4 - 0.05, {brow: 0.6, head: -4, mood: 0.8, look: [-0.9, 0]}),
    k(SHOT.noMerc.from, {look: [-0.4, -0.2], brow: 0.3, head: 0, mood: 0.6}),
    k(word('n8', 3) - 0.05, {armR: {a: 30, e: 80, hand: 'open'}, look: [0, 0], brow: 0.4}),
    k(word('n8', 5) - 0.05, {armR: {a: 45, e: 60, hand: 'open'}, head: 4, brow: 0.6}),
    k(word('n6', 1) - 0.05, {armR: {a: 20, e: 60, hand: 'mitt'}, look: [-0.5, -0.3], brow: 0.5, head: -3}),
    k(word('n6', 10) - 0.05, {armR: {a: 40, e: 110, hand: 'thumb'}, look: [0, 0], brow: 0.7, mood: 0.9, head: 3}),
    // DIY, but call me: palm to her, thumb to himself, thumbs-up
    k(word('n9', 0) - 0.05, {armR: {a: 40, e: 55, hand: 'open'}, look: [-0.9, 0], brow: 0.3, head: 0, mood: 0.5}),
    k(word('n9', 7) - 0.05, {armR: {a: -15, e: -110, hand: 'thumb'}, head: 5, brow: 0.8, wink: 1, mood: 0.9}, 230),
    k(word('n9', 11) + 0.05, {wink: 0}),
    k(word('n9', 12) - 0.05, {armR: {a: 40, e: 110, hand: 'thumb'}, head: 0, brow: 0.4, mood: 1}),
    k(SHOT.cold.from, {armR: POSES.idle.armR, look: [-0.5, -0.2], brow: 0.3, head: 0, mood: 0.6}),
    k(word('n10', 2) - 0.05, {armR: {a: 30, e: 70, hand: 'open'}, look: [0, 0], brow: 0.5}),
    k(word('n10', 7) - 0.05, {armR: {a: 40, e: 110, hand: 'thumb'}, head: 4, brow: 0.7, mood: 0.9}),
    k(SHOT.done.from, {armR: POSES.idle.armR, look: [-0.8, 0], brow: 0.2, mood: 0.7}),
  ],
  micky: [
    // mid-pitch: chamber up in the right hand, the left selling it
    k(0, {armR: {a: 55, e: 75, hand: 'grip'}, armL: {a: 40, e: 70, hand: 'open'}, look: [-0.8, 0], brow: 0.5, mood: 0.9}),
    k(word('c2', 0) - 0.05, {armL: {a: 60, e: 60, hand: 'point'}}),
    k(word('c2', 2) - 0.05, {armL: {a: 70, e: 80, hand: 'open'}, head: 5}),
    k(T.swing, {armR: {a: 112, e: 0, hand: 'grip'}, lean: -6, head: -6, eyes: 'happy'}, 230),
    k(T.swing + 0.45, {armR: {a: 55, e: 75, hand: 'grip'}, lean: 0, head: 0, eyes: 'open'}),
    k(SHOT.door.from, {armR: POSES.idle.armR, armL: POSES.idle.armL, look: [0.9, 0], brow: -0.5, mood: -0.3}),
    k(AT.c3 - 0.05, {brow: -0.7, browTilt: -0.4, mood: -0.5, look: [0.95, 0]}),
    k(SHOT.ask.from, {brow: 0, browTilt: 0, look: [-0.6, 0], mood: 0.6}),
    k(AT.c11 - 0.05, {armR: {a: 50, e: 30, hand: 'point'}, armL: POSES.idle.armL, look: [0.9, 0], brow: 0.4, mood: 0.6}),
    k(word('c11', 8) - 0.05, {lean: -5, head: -8, headY: -10, eyes: 'happy', mood: 1, armL: {a: 20, e: 100, hand: 'mitt'}}, 240), // "Ha!"
    k(SHOT.little.from, {lean: 0, head: 0, headY: 0, eyes: 'open', armL: POSES.idle.armL, armR: POSES.idle.armR}),
    // the flex: sleeve and bulb held up like trophies
    k(SHOT.easy.from - 0.1, {armL: {a: 60, e: 70, hand: 'grip'}, armR: {a: 60, e: 70, hand: 'grip'}, look: [-0.6, 0], brow: 0.6, mood: 0.9}),
    k(word('c8', 4) - 0.05, {armL: {a: 45, e: 60, hand: 'grip'}, head: -4}),
    k(word('c8', 7) - 0.05, {armR: {a: 80, e: 60, hand: 'grip'}, head: 4}),
    k(word('c14', 0) - 0.05, {armR: {a: 70, e: 70, hand: 'grip'}, armL: {a: 50, e: 60, hand: 'grip'}, head: 4, brow: 0.6, mood: 0.8}), // "I'll be out every year"
    k(word('c14', 10) - 0.05, {armR: {a: 95, e: 70, hand: 'grip'}, head: 6, brow: 0.9, mood: 0.9}), // the bulb held up on the price
    k(word('c14', 13) - 0.05, {armR: {a: 60, e: 70, hand: 'grip'}, head: -4, lean: 3, brow: 0.5, browTilt: -0.3, mood: 0.7}), // "gotta be me"
    k(word('c14', 17) - 0.05, {armR: {a: 115, e: 45, hand: 'grip'}, lean: -2, head: 3, brow: 0.8, mood: 0.8}), // waving it: "these bulbs are real touchy"
    // the fumble: it slips, he lunges with both hands (the sleeve goes), misses, stares
    k(T.fumble, {armR: {a: 80, e: 15, hand: 'open'}, eyes: 'wide', brow: 1, browTilt: 0.6, look: [0.4, -0.8], mood: -0.4}, 320),
    k(T.fumble + 0.22, {armR: {a: 130, e: 25, hand: 'open'}, armL: {a: 120, e: 40, hand: 'open'}, lean: 7, look: [0.3, -0.5]}, 300),
    k(T.fumble + 0.5, {armR: {a: 60, e: 30, hand: 'open'}, armL: {a: 45, e: 30, hand: 'open'}, lean: 3, look: [0.2, 0.85], browTilt: 1, mood: -0.9}, 260),
    k(SHOT.gloves.from, {armL: {a: 30, e: 95, hand: 'open'}, armR: {a: 30, e: 95, hand: 'open'}, eyes: 'open', brow: 0.6, browTilt: 0.8, look: [-0.5, 0], mood: -0.2}),
    k(SHOT.noMerc.from, {armL: POSES.idle.armL, armR: POSES.idle.armR, look: [0.9, 0], brow: -0.4, browTilt: -0.3, mood: -0.5}),
    // sheepish: scratches his head, can't look at her
    k(AT.c13 - 0.05, {armR: {a: 160, e: 110, hand: 'mitt'}, head: -6, look: [0.5, 0.4], brow: 0.5, browTilt: 1, mood: -0.3}, 220),
    k(word('c13', 5) - 0.05, {armR: POSES.idle.armR, head: 0, look: [-0.6, 0], brow: 0.2, browTilt: 0.5, mood: 0}),
    k(SHOT.cold.from, {look: [0.9, 0], brow: -0.4, browTilt: -0.3, mood: -0.5}),
    k(SHOT.jaw.from + 0.04, {...POSES.takeWind, look: [-0.7, 0]}, 280),
    k(SHOT.jaw.from + 0.2, {headY: -12, eyes: 'wide', brow: 1, mood: -1, look: [-0.7, 0]}, 280),
    k(SHOT.exit.from, {headY: 0, eyes: 'open', brow: 0.4, browTilt: 1, mood: -0.7, look: [0.9, 0], armL: POSES.idle.armL, armR: POSES.idle.armR}),
  ],
};

// Micky's mouth hangs open on the jaw-drop (a silent take still needs a mouth).
const talkOf = (who: Who) => (g: number) => {
  const o = openness(g, 'all', who);
  if (who === 'micky' && o < 0 && g >= f(SHOT.jaw.from + 0.2) && g < f(SHOT.jaw.to)) return 3;
  return o;
};

// ── Props ──────────────────────────────────────────────────────────────────────────────────

const KIT = (n: string) => `stickman/props/lamp-kit/${n}.png`;

/** A drinking glass (water 0–1) as a held-prop node; viewBox 44×56. */
const GlassArt: React.FC<{water: number}> = ({water}) => (
  <svg viewBox="0 0 44 56" width="100%" height="100%" style={{overflow: 'visible'}}>
    {water > 0 && <path d={`M ${4 + 4 * (1 - water)} ${56 - 48 * water} L 7 54 L 37 54 L ${40 - 4 * (1 - water)} ${56 - 48 * water} Z`} fill="#9FD6F2" opacity={0.85} />}
    <path d="M 2 4 L 7 54 L 37 54 L 42 4" fill="rgba(255,255,255,0.35)" stroke={CARTOON.ink} strokeWidth={3} strokeLinejoin="round" />
  </svg>
);
const glass = (water: number, rot = 0): HeldProp => ({node: <GlassArt water={water} />, w: 200, h: 255, grip: [0.5, 0.7], upright: true, rot});

/** The real 2 GPM, popping into Nole's hand on the reveal. */
const UnitInHand: React.FC<{g0: number}> = ({g0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame + g0 - f(T.reveal), fps, config: POP});
  return <Img src={staticFile('product/c-uv200p-2gpm.png')} style={{width: '100%', height: '100%', transform: `scale(${s})`, transformOrigin: '50% 95%'}} />;
};

/** What each character holds at time t (rig units). Swapping props is a cut, not a drift. */
const holdOf = (who: Who, t: number, g0: number): {L?: HeldProp; R?: HeldProp} | undefined => {
  if (who === 'kid') {
    if (t < T.snatch + 0.08) return {R: glass(0)};
    if (t >= SHOT.sip.from) return {R: glass(interpolate(t, [SHOT.sip.from, SHOT.sip.from + 0.5], [0.15, 0.7], {extrapolateRight: 'clamp'}), -35)};
  }
  if (who === 'mom' && t >= T.snatch + 0.08 && t < SHOT.open.to) return {L: glass(0)};
  if (who === 'micky') {
    if (t < SHOT.pitch.to) {
      const swing = interpolate(t, [T.swing - 0.05, T.swing + 0.2, T.swing + 0.5], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
      return {R: {src: KIT('chamber'), w: 1150, h: 570, grip: [0.5, 0.55], upright: true, rot: -6 - swing * 14}};
    }
    if (t >= SHOT.easy.from - 0.1 && t < SHOT.demo.to) {
      return {
        L: t < T.dropSleeve ? {src: KIT('sleeve'), w: 640, h: 321, grip: [0.5, 0.5], upright: true, rot: 50} : undefined,
        R: t < T.fumble ? {src: KIT('bulb'), w: 560, h: 280, grip: [0.45, 0.5], upright: true, rot: -50} : undefined,
      };
    }
  }
  if (who === 'nole' && t >= T.reveal && t < SHOT.done.from) {
    return {L: {node: <UnitInHand g0={g0} />, w: 360, h: 388, grip: [0.45, 0.96], upright: true}};
  }
  return undefined;
};

/** A hand's position on screen (for a prop that leaves it). */
const handOnScreen = (a: Actor, g: number, fps: number, side: 'L' | 'R'): [number, number] => {
  const c = SPEC[a.who];
  const {p, lift} = bodyAt(KEYS[a.who], g, fps);
  const h = handAt(c, p, side, lift);
  const k = sized(c, a.s);
  return [a.x + h.at[0] * k, a.floor + h.at[1] * k];
};

const Tube: React.FC<{n: string; x: number; y: number; w: number; rot?: number}> = ({n, x, y, w, rot = 0}) => (
  <Img src={staticFile(KIT(n))} style={{position: 'absolute', left: x - w / 2, top: y, width: w, transform: `translate(0, -50%) rotate(${rot}deg)`}} />
);

/** A tube let go of at `at`: falls to `floor` and swaps to its cracked twin on impact. */
const Fall: React.FC<{n: string; at: number; from: [number, number]; floor: number; w: number; rot0: number; t: number}> = ({n, at, from, floor, w, rot0, t}) => {
  const d = t - at;
  if (d < 0) return null;
  const y = Math.min(floor, from[1] + (floor - from[1]) * (d / FALL) ** 2);
  const hit = d >= FALL;
  return <Tube n={hit ? `${n}-cracked` : n} x={from[0] + d * 60} y={y} w={w} rot={hit ? -3 : interpolate(d, [0, FALL], [rot0, -3])} />;
};

/** The fumble: the bulb pops up off his fingertips, tumbling, then drops out of frame (it
 * lands in the floor insert). */
const Bobble: React.FC<{at: number; from: [number, number]; w: number; t: number}> = ({at, from, w, t}) => {
  const d = t - at;
  if (d < 0) return null;
  const up = d < BOBBLE ? Math.sin((Math.PI * d) / BOBBLE) * 230 : 0;
  const fall = d >= BOBBLE ? 0.5 * 9000 * (d - BOBBLE) ** 2 : 0;
  return <Tube n="bulb" x={from[0] + d * 140 + Math.sin(d * 30) * 12} y={from[1] - up + fall} w={w} rot={-50 + d * 620} />;
};

/** Mercury beads: silver, specular, rolling out from the impact and settling. */
const Beads: React.FC<{t: number; x: number; y: number; scale: number}> = ({t, x, y, scale}) => {
  if (t < 0) return null;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <defs>
        <radialGradient id="hg2" cx="35%" cy="30%" r="70%">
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
        return <circle key={i} cx={bx} cy={by} r={r} fill="url(#hg2)" stroke="#3A3F46" strokeWidth={0.8 * scale} />;
      })}
    </svg>
  );
};

// ── The tech sheet: Nole's unit, scanned (Samir 2026-12-03: "Jarvis / tech sheet") ─────────

const CY = COLOR.beam;
/** Blue-black grade and a faint blueprint grid over the blurred set. */
const HudGrade: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{
    background: 'rgba(6,26,52,0.58)',
    backgroundImage: `linear-gradient(${CY}1A 2px, transparent 2px), linear-gradient(90deg, ${CY}1A 2px, transparent 2px)`,
    backgroundSize: '72px 72px',
    backgroundPosition: `0 ${frame * 1.5}px`,
    opacity: interpolate(frame, [0, 4], [0, 1], {extrapolateRight: 'clamp'}),
  }} />
);

/** Brackets, a turning reticle, a scan bar and typed call-outs, all locked to the unit in the
 * hand (same maths as the rig's HeldShape, so nothing drifts). */
const HudLayer: React.FC<{actor: Actor; callouts: Callout[]; g: number; frame: number}> = ({actor, callouts, g, frame}) => {
  const {fps} = useVideoConfig();
  const t = g / fps;
  const k = sized(NOLE, actor.s);
  const [hx, hy] = handOnScreen(actor, g, fps, 'L');
  const w = 360 * k, h = 388 * k;
  const box = {x: hx - 0.45 * w, y: hy - 0.96 * h, w, h};
  const inn = spring({frame, fps, config: SNAP});
  const pad = 34;
  const L = 70; // bracket arm
  const corner = (x: number, y: number, sx: number, sy: number) => `M ${x} ${y + sy * L} L ${x} ${y} L ${x + sx * L} ${y}`;
  const bx0 = box.x - pad, by0 = box.y - pad, bx1 = box.x + box.w + pad, by1 = box.y + box.h + pad;
  const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
  const R = Math.max(box.w, box.h) * 0.66;
  const scanY = box.y + ((frame % 36) / 36) * box.h;
  const labelX = 54;
  // the label stack sits under the unit, always inside the frame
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
        ◉ C-UV200P · 2 GPM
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

/** The bulb price, slapped on screen as Micky says it (Samir: $100–$150, a pro does it). */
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

// ── A staged shot ──────────────────────────────────────────────────────────────────────────

/** Set offset for a zoom and focus, clamped so the frame never shows past the set's edges. */
const setOffset = (z: number, fx: number, fy: number): [number, number] => [
  Math.min(0, Math.max(1080 - 1080 * z, 540 - z * fx)),
  Math.min(0, Math.max(1920 - 1920 * z, 960 - z * fy)),
];

const Staged: React.FC<{id: string; g0?: number}> = ({id, g0: g0In}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = STAGE[id];
  const g0 = g0In ?? f(SHOT[id].from);
  const g = frame + g0;
  const t = g / fps;
  const len = f(SHOT[id].to - SHOT[id].from);
  const hud = HUD[id];
  const punch = PUNCH[id];
  // slow push so a held framing still drifts; HUD shots snap in; a cut-in on a held line
  const push = interpolate(frame, [0, len], [1, 1.035]) * (hud ? interpolate(frame, [0, 6], [1.1, 1], {extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 3}) : 1) * (punch && t >= punch.at() && (!punch.until || t < punch.until()) ? punch.z : 1);
  const origin = punch ? `${st.actors[0].x}px 760px` : '540px 1000px';
  let shake = 0;
  for (const s of [T.dropSleeve + FALL, T.bulbHit]) {
    const d = g - f(s);
    if (d >= 0 && d < 9) shake = 14 * (1 - d / 9);
  }
  const [ox, oy] = setOffset(st.z, st.fx, st.fy);
  const gloved = t >= T.gloves;

  const actorX = (a: Actor) => {
    if (id === 'door' && a.who === 'nole') return interpolate(t, [T.walk, T.walkEnd], [1300, a.x], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 2});
    if (id === 'exit' && a.who === 'micky') return interpolate(t, [T.exit, SHOT.exit.to + 0.6], [a.x, 1250], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x});
    return a.x;
  };
  const strideOf = (a: Actor) => {
    if (id === 'door' && a.who === 'nole' && t > T.walk && t < T.walkEnd) return (t - T.walk) * Math.PI * 4.4;
    if (id === 'exit' && a.who === 'micky' && t > T.exit) return (t - T.exit) * Math.PI * 3.6;
    return undefined;
  };
  const demo = st.actors.find((a) => a.who === 'micky');

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${shake ? Math.sin(frame * 2.7) * shake : 0}px, ${shake ? Math.cos(frame * 3.3) * shake * 0.8 : 0}px) scale(${push})`, transformOrigin: origin}}>
        <Img src={staticFile(`stickman/sets/${st.set}.png`)} style={{position: 'absolute', left: ox, top: oy, width: 1080 * st.z, height: 1920 * st.z, filter: hud ? 'blur(14px) brightness(0.62) saturate(0.6)' : undefined}} />
        {hud && <HudGrade frame={frame} />}
        {id === 'demo' && <Tube n="box" x={900} y={1745} w={210} />}
        {id === 'gloves' && <Img src={staticFile(KIT('hazard'))} style={{position: 'absolute', left: 860, top: 1330, width: 130, opacity: interpolate(frame, [4, 9], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}} />}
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
      {id === 'door' && <LowerThird at={0.4} />}
      {id === 'demo' && <PriceTag t={t} />}
      {hud && <AbsoluteFill style={{background: COLOR.paper, opacity: interpolate(frame, [0, 4], [0.75, 0], {extrapolateRight: 'clamp'})}} />}
    </AbsoluteFill>
  );
};

// ── Iris out on the kid's sip: the cartoon close, no brand card ────────────────────────────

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

// ── Sound (sound design + mix: references/sound.md) ─────────────────────────────────────────
// Every SFX file starts on its transient, so `at` is the frame of the hit. Layers: room tone
// (always), music bed (ducked under dialogue), Foley on every physical action, whooshes on
// big moves, cartoon stingers on the gags, HUD boot + a blip per call-out.

type Cue = {file: string; at: number; vol: number; len: number};
const SFX: Cue[] = [
  {file: 'clink', at: T.snatch + 0.04, vol: 0.7, len: 0.45},
  {file: 'whoosh-swing', at: T.swing - 0.06, vol: 0.75, len: 0.85},
  {file: 'whoosh-swish', at: SHOT.duck.from, vol: 0.45, len: 0.45},
  {file: 'door', at: SHOT.door.from, vol: 0.8, len: 1.6},
  {file: 'standoff', at: SHOT.eyesM.from, vol: 0.6, len: 2.2},
  {file: 'pop', at: T.reveal, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: T.reveal + 0.05, vol: 0.35, len: 1},
  {file: 'kaching', at: T.price, vol: 0.7, len: 0.95},
  {file: 'whoosh-swish', at: T.fumble + 0.15, vol: 0.45, len: 0.45},
  {file: 'crack', at: T.dropSleeve + FALL, vol: 0.85, len: 1.2},
  {file: 'crack', at: T.bulbHit, vol: 1, len: 1.5},
  {file: 'glove', at: T.gloves + 0.05, vol: 0.6, len: 0.8},
  {file: 'slide', at: SHOT.jaw.from + 0.08, vol: 0.55, len: 0.87},
  {file: 'sparkle', at: SHOT.under.from + 0.45, vol: 0.35, len: 1},
  {file: 'trombone', at: AT.c10 + LINES.c10.dur + 0.05, vol: 0.5, len: 1.45},
  {file: 'gulp', at: SHOT.sip.from + 0.1, vol: 0.7, len: 0.65},
  {file: 'boing', at: IRIS.to - 0.12, vol: 0.4, len: 0.69},
];
// The HUD: a zoom whoosh + boot as it cuts in, a blip as each call-out locks on.
for (const id of ['hud1', 'noMerc', 'cold']) {
  SFX.push({file: 'whoosh-zoom', at: SHOT[id].from - 0.04, vol: 0.5, len: 0.65}, {file: 'hud', at: SHOT[id].from, vol: 0.45, len: 1.9});
}
[...INSERTS, ...SHOTS].forEach((s) => s.hud?.forEach((c, i) => SFX.push({file: `blip${(i % 3) + 1}`, at: c.at(), vol: 0.5, len: 0.24})));
for (const id of ['diy', 'demo', 'heatQ']) SFX.push({file: 'whoosh-swish', at: PUNCH[id]!.at() - 0.03, vol: 0.3, len: 0.45});
// Footsteps on the footfalls of the rig's walk cycle (stride phase π/2 + nπ).
const steps = (from: number, to: number, rate: number) => {
  for (let n = 0; from + (0.5 + n) / rate < to; n++) SFX.push({file: n % 2 ? 'step2' : 'step', at: from + (0.5 + n) / rate, vol: 0.55, len: 0.25});
};
steps(T.walk, T.walkEnd, 4.4);
steps(T.exit, SHOT.exit.to, 3.6);

/** Music ducking: the bed sits at BED_VOL and drops under any line (smoothed ~0.2 s). */
const BED_VOL = 0.16;
const SPEAKING: number[] = (() => {
  const on = new Array(EP01R2_FRAMES).fill(0);
  for (const {id, at} of SAY) for (let g = f(at); g < f(at + LINES[id].dur) && g < on.length; g++) on[g] = 1;
  return on.map((_, g) => {
    let sum = 0, n = 0;
    for (let d = -6; d <= 6; d++) if (on[g + d] !== undefined) { sum += on[g + d]; n++; }
    return sum / n;
  });
})();

const span = (a: number, b: number) => ({from: f(a), durationInFrames: Math.max(1, f(b) - f(a))});
const fadeOut = (fr: number, len: number) => interpolate(fr, [f(len) - 5, f(len)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const Ep01R2: React.FC = () => (
  <AbsoluteFill style={{background: CARTOON.set, fontFamily: SANS}}>
    {SHOTS.map(({id}) => (
      <Sequence key={id} {...span(SHOT[id].from, SHOT[id].to)}>
        {id === 'under' ? <Under /> : <Staged id={id} />}
      </Sequence>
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
        <Audio src={staticFile(`stickman/${EP}/sfx/${file}.mp3`)} volume={(fr) => vol * fadeOut(fr, len)} />
      </Sequence>
    ))}
    <Audio src={staticFile(`stickman/${EP}/sfx/bed.mp3`)} volume={(g) => BED_VOL * (1 - 0.6 * (SPEAKING[g] ?? 0)) * interpolate(g, [0, 8, f(END_T) - 20, f(END_T)], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
  </AbsoluteFill>
);

/** Shot table for contact sheets: id → [from, to] in seconds. */
export const EP01R2_SHOTS = SHOTS.map((s) => ({id: s.id, from: SHOT[s.id].from, to: SHOT[s.id].to}));
