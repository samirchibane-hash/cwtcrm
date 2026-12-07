/**
 * Bulb Busters · internal Ep07 "Fresh Powder" (public Ep. 07): a ski lodge on well water, forty skiers on a bus,
 * and Micky got there first. Nole's 20 GPM C-UV200: no glass, no mercury, built rugged, LEDs only run while water
 * flows. Brief: skill references/storylines.md (Samir 2026-12-06).
 *
 * Flow (switched from Ep04/Ep05): opens with Micky ALREADY mid-install; the kid's cocoa is the open loop; Nole is
 * late ("Snow."); E6 (Micky doesn't even look up: "Already sold him mine." / "You sold me a quote?"); Micky's
 * brag sets up the break ("long as nothin' bumps 'em") and the roof dumps its snow: WHUMP, the bulb goes;
 * A6 (the kid, sweater over her nose, walks backward out); the owner asks "every year?"; B7 (Micky's phone: a
 * customer wants the LED ones); the bus arrives; the kid gets the first cocoa (the kettle heats it — the unit
 * never heats water).
 *
 * CLAIMS: rugged, mercuryFree, noLamps, flowSwitch / flowSwitchWhy, ledLife (20 GPM has the flow switch),
 * EFFICACY.bacteria. "20 gallons a minute" is the model's rating (C-UV200 20 & 30 GPM) — no lodge-sizing claim.
 */
import React from 'react';
import {Img, interpolate, spring, staticFile, useVideoConfig} from 'remotion';
import {CARTOON} from '../brand';
import {Sparkles, f, type Line} from './kit';
import {SKIGIRL, MICKY, NOLE, OWNER, POSES, sized, type HeldProp, type Key} from './rig/Puppet';
import {EfficacyCard, LowerThird} from './Ep01R';
import {Beads, Bobble, Episode, KIT, KitBox, PhoneArt, Tube, atRate, hudActor, k, stagers, timeline, unitProp, type Actor, type Cue, type EpisodeDef, type ShotDef, type Unit} from './bb';
import WK2 from './wk2-lines.json';

const RATE = 1.12;
const RAW = WK2 as unknown as Record<string, Line>;
const LINES = atRate(RAW, RATE);
const SPEC = {nole: NOLE, micky: MICKY, owner: OWNER, skigirl: SKIGIRL};
const {med, on} = stagers(SPEC);

/** The 20/30 GPM render is landscape: held by its base, out to the side. */
export const UNIT20: Unit = {w: 470, h: 366, grip: [0.5, 0.97], src: 'product/c-uv200-2030gpm.png', label: '◉ C-UV200 · 20 GPM'};
const HOLD20 = {a: 72, e: 28, hand: 'grip' as const};
const HUD_NOLE = hudActor(UNIT20, 540, 820);
const NOLE_MED = med('nole', 840, 0.85, 640);
const MICKY_MED = med('micky', 380, 1.0, 620);
const OWN_MED = (set: string, x = 560) => ({set, z: 1.3, fx: x, fy: 1150, actors: [med('owner', x, 1.1, 640)]});

// Set coords. lodge-mech: empty wall under the pipes. lodge-ext: the roof's snow load and the lot.
const MOUNT = {x: 770, bottom: 1010, w: 400};
const ROOF = {x0: 360, y0: 640, x1: 600, y1: 1010, ground: 1330};

let tl: ReturnType<typeof timeline>;
const word = (id: string, i: number) => tl.word(id, i);
const AT = (id: string) => tl.AT[id];

const SHOTS: ShotDef[] = [
  // Frame 1: Micky already at it in the mechanical room; the owner up front, arms folded.
  {id: 'open', stage: {set: 'lodge-mech', z: 1.0, fx: 540, fy: 960, actors: [on('micky', 330, 0.6, 1480), on('owner', 760, 0.9, 1920)]}, lines: [['l_o1a', 0.1], ['l_o1b', 0.12]], tail: 0.05, punch: {at: () => AT('l_o1b') - 0.04, z: 1.12}},
  {id: 'crate', stage: {set: 'lodge-mech', z: 1.3, fx: 380, fy: 1150, actors: [med('micky', 340, 0.9, 620)]}, lines: [['l_c1a', 0.06], ['l_c1b', 0.1]], tail: 0.05, punch: {at: () => AT('l_c1b') - 0.04, z: 1.15}},
  // The open loop: the kid wants cocoa.
  {id: 'cocoa', stage: {set: 'lodge-great', z: 1.15, fx: 420, fy: 1200, actors: [on('skigirl', 330, 0.95, 1760), on('owner', 760, 0.7, 1760)]}, lines: [['l_k1', 0.1], ['l_o2', 0.08]], tail: 0.1},
  // Nole stomps in out of the snow. Late.
  {id: 'door', stage: {set: 'lodge-door', z: 1.0, fx: 540, fy: 960, actors: [on('nole', 505, 0.8, 1880)]}, lines: [], tail: 1.25},
  {id: 'late', stage: OWN_MED('lodge-great', 600), lines: [['l_o3', 0.05]], tail: 0.05},
  {id: 'snow', stage: {set: 'lodge-door', z: 1.3, fx: 700, fy: 1100, actors: [NOLE_MED]}, lines: [['l_n1', 0.1]], tail: 0.7},
  // E6: doesn't look up from the install.
  {id: 'sold', stage: {set: 'lodge-mech', z: 1.3, fx: 380, fy: 1150, actors: [MICKY_MED]}, lines: [['l_c2', 0.1]], tail: 0.05},
  {id: 'quote', stage: OWN_MED('lodge-mech', 600), lines: [['l_o4', 0.06]], tail: 0.1, punch: {at: () => word('l_o4', 4) - 0.04, z: 1.15}},
  {id: 'gpm', stage: {set: 'lodge-mech', z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [['l_n2a', 0.06], ['l_n2b', 0.08]], tail: 0.08, hud: [
    {text: 'Canopus LED UV-C', at: () => word('l_n2a', 0), anchor: [0.4, 0.2]},
    {text: '20 GPM', at: () => word('l_n2b', 0), anchor: [0.65, 0.65]},
  ]},
  // The brag that sets up the break... and the roof answers.
  {id: 'forever', stage: {set: 'lodge-mech', z: 1.25, fx: 400, fy: 1150, actors: [med('micky', 400, 0.95, 620)]}, lines: [['l_c3a', 0.08], ['l_c3b', 0.08]], tail: 0.12},
  {id: 'roof', stage: {set: 'lodge-ext', z: 1.0, fx: 540, fy: 960, actors: []}, lines: [], tail: 1.0},
  {id: 'jolt', stage: {set: 'lodge-mech', z: 1.25, fx: 400, fy: 1150, actors: [med('micky', 400, 0.95, 620)]}, lines: [], tail: 0.95},
  {id: 'floor', stage: {set: 'lodge-mech', z: 2.4, fx: 540, fy: 1600, actors: []}, lines: [], tail: 0.8},
  // A6: the kid, sweater over her nose, walks backward out of frame.
  {id: 'kid', stage: {set: 'lodge-mech', z: 1.1, fx: 640, fy: 1200, actors: [on('skigirl', 760, 0.9, 1820)]}, lines: [], tail: 1.6},
  {id: 'admit', stage: {set: 'lodge-mech', z: 1.25, fx: 380, fy: 1150, actors: [MICKY_MED]}, lines: [['l_c4a', 0.08], ['l_c4b', 0.1]], tail: 0.08, punch: {at: () => AT('l_c4b') - 0.04, z: 1.15}},
  {id: 'lodge', stage: OWN_MED('lodge-mech', 600), lines: [['l_o5', 0.08]], tail: 0.15, punch: {at: () => AT('l_o5') - 0.02, z: 1.22}},
  {id: 'rugged', stage: {set: 'lodge-mech', z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [['l_n3a', 0.08], ['l_n3b', 0.08], ['l_n3c', 0.08]], tail: 0.08, hud: [
    {text: 'No lamp replacements', at: () => word('l_n3a', 4), anchor: [0.4, 0.3]},
    {text: 'Mercury-free', at: () => word('l_n3b', 1), anchor: [0.65, 0.55]},
    {text: 'Rugged', at: () => word('l_n3c', 1), anchor: [0.35, 0.8]},
  ]},
  {id: 'every', stage: OWN_MED('lodge-mech', 600), lines: [['l_o6', 0.08]], tail: 0.05},
  {id: 'flow', stage: {set: 'lodge-mech', z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [['l_n4a', 0.06], ['l_n4b', 0.08]], tail: 0.08, hud: [
    {text: 'LEDs run only while water flows', at: () => word('l_n4a', 5), anchor: [0.4, 0.3]},
    {text: '5–7 year LED Light Engine life', at: () => word('l_n4b', 0), anchor: [0.6, 0.7]},
  ]},
  {id: 'sorry', stage: OWN_MED('lodge-mech', 600), lines: [['l_o7', 0.08]], tail: 0.15},
  // B7: his phone rings — a customer asking for the LED ones.
  {id: 'ring', stage: {set: 'lodge-mech', z: 1.25, fx: 380, fy: 1150, actors: [MICKY_MED]}, lines: [['l_c5a', 0.75], ['l_c5b', 0.35]], tail: 0.1},
  {id: 'look', stage: {set: 'lodge-mech', z: 1.3, fx: 700, fy: 1100, actors: [med('nole', 820, 0.85, 640)]}, lines: [], tail: 0.75},
  {id: 'callback', stage: {set: 'lodge-mech', z: 1.25, fx: 380, fy: 1150, actors: [MICKY_MED]}, lines: [['l_c5c', 0.05]], tail: 0.15},
  {id: 'install', stage: {set: 'lodge-mech', z: 1.2, fx: MOUNT.x, fy: 900, actors: []}, lines: [], tail: 1.5},
  // The bus rolls in; the owner can breathe.
  {id: 'bus', stage: {set: 'lodge-ext', z: 1.0, fx: 540, fy: 960, actors: [on('owner', 300, 0.85, 1900)]}, lines: [['l_o8', 1.0]], tail: 0.35},
  {id: 'sip', stage: {set: 'lodge-great', z: 1.3, fx: 380, fy: 1150, actors: [on('skigirl', 400, 1.2, 1840)]}, lines: [['l_k4', 1.0]], tail: 0.65},
];
tl = timeline('Ep07', LINES, SHOTS, 0.28);
const {SHOT} = tl;

const T = {
  walk: SHOT.door.from + 0.1,
  walkEnd: SHOT.door.from + 1.05,
  stomp: SHOT.door.from + 1.1,
  reveal: tl.end('l_n1') + 0.15,
  slide: SHOT.roof.from + 0.1,
  whump: SHOT.roof.from + 0.55,
  jolt: SHOT.jolt.from + 0.08,
  bulbHit: SHOT.floor.from + 0.25,
  kidUp: SHOT.kid.from + 0.25,
  kidBack: SHOT.kid.from + 0.7,
  gloves: SHOT.admit.from,
  ring: SHOT.ring.from + 0.05,
  answer: AT('l_c5a') - 0.15,
  install: SHOT.install.from + 0.2,
  bus: SHOT.bus.from + 0.05,
  busStop: SHOT.bus.from + 0.95,
  kettle: SHOT.sip.from + 0.0,
};

// ── Acting ──────────────────────────────────────────────────────────────────────────────────

const KEYS: Record<string, Key[]> = {
  owner: [
    k(-1, {armL: {a: -25, e: -70, hand: 'mitt'}, armR: {a: -25, e: -70, hand: 'mitt'}, look: [0, 0], brow: 0.5, browTilt: 0.6, mood: -0.4}), // arms folded
    k(word('l_o1a', 4) - 0.05, {head: 5, brow: 0.8}),
    k(AT('l_o1b') - 0.05, {armR: {a: 70, e: 70, hand: 'thumb'}, look: [-0.9, 0], head: -4, brow: 0.3, browTilt: 0.2, mood: 0}), // thumb at Micky
    // cocoa: hand on the kid's head, no
    k(SHOT.cocoa.from, {armL: {a: -25, e: -70, hand: 'mitt'}, armR: {a: -25, e: -70, hand: 'mitt'}, look: [-0.9, 0.3], brow: 0.3, mood: 0.2, head: -3}),
    k(AT('l_o2') - 0.05, {armL: {a: 55, e: 40, hand: 'open'}, head: 4, brow: 0.5, browTilt: 0.5}),
    // "You're late."
    k(SHOT.late.from, {armL: {a: -25, e: -70, hand: 'mitt'}, armR: {a: -25, e: -70, hand: 'mitt'}, look: [0.8, 0], brow: -0.6, browTilt: -0.4, mood: -0.5, head: 0}),
    // "You sold me a QUOTE?"
    k(AT('l_o4') - 0.05, {armL: POSES.idle.armL, armR: {a: 50, e: 50, hand: 'point'}, look: [-0.9, 0], brow: 0.6, browTilt: -0.3, mood: -0.4, head: -5}),
    k(word('l_o4', 4) - 0.05, {armR: {a: 80, e: 20, hand: 'point'}, brow: 1, head: 5}),
    // "In my LODGE?!"
    k(AT('l_o5') - 0.06, {armL: {a: 150, e: 30, hand: 'open'}, armR: {a: 150, e: 30, hand: 'open'}, look: [0, 0], eyes: 'wide', brow: 1, browTilt: 1, mood: -1, head: 0}, 320),
    k(AT('l_o6') - 0.06, {armL: {a: 30, e: 90, hand: 'open'}, armR: {a: 30, e: 90, hand: 'open'}, look: [0.8, 0], eyes: 'open', brow: 0.6, browTilt: 0.4, mood: -0.2, head: 4}),
    k(AT('l_o7') - 0.06, {armL: POSES.idle.armL, armR: {a: 40, e: 60, hand: 'open'}, look: [-0.9, 0], brow: 0.6, browTilt: 0.9, mood: -0.3, head: -6}),
    // the bus: relief, both arms up
    k(SHOT.bus.from, {armL: POSES.idle.armL, armR: POSES.idle.armR, look: [0.9, 0], brow: 0.3, mood: 0.4, head: 0}),
    k(T.busStop, {armL: {a: 150, e: 25, hand: 'open'}, armR: {a: 150, e: 25, hand: 'open'}, eyes: 'happy', brow: 0.8, mood: 1, head: 5}, 260),
  ],
  micky: [
    // mid-install: chamber up against the wall
    k(-1, {armL: {a: 62, e: 30, hand: 'grip'}, armR: {a: 55, e: 40, hand: 'grip'}, look: [-0.6, -0.5], brow: 0.4, mood: 0.6, head: -4}),
    // the crate on his hip
    k(SHOT.crate.from, {armL: {a: 40, e: 70, hand: 'open'}, armR: {a: 25, e: 70, hand: 'grip'}, look: [0.8, 0], brow: 0.6, mood: 0.9, head: 4}),
    k(AT('l_c1b') - 0.05, {armL: {a: 60, e: 60, hand: 'point'}, head: -3}),
    k(word('l_c1b', 3) - 0.05, {armL: {a: 80, e: 40, hand: 'point'}, head: 3}),
    // E6: back to the wall, doesn't look round
    k(SHOT.sold.from, {armL: {a: 62, e: 30, hand: 'grip'}, armR: {a: 55, e: 40, hand: 'grip'}, look: [-0.6, -0.5], brow: 0.5, mood: 0.8, head: -4}),
    // the brag: bulb up to the light
    k(SHOT.forever.from, {armL: POSES.idle.armL, armR: {a: 120, e: 40, hand: 'grip'}, look: [0.5, -0.6], brow: 0.8, mood: 1, head: 6, eyes: 'happy'}),
    k(AT('l_c3b') - 0.05, {armL: {a: 50, e: 60, hand: 'point'}, look: [0.8, 0], eyes: 'open', head: -3}),
    // WHUMP: jolts, the bulb pops off his fingers, he grabs at air
    k(T.jolt, {armR: {a: 110, e: 10, hand: 'open'}, armL: {a: 100, e: 30, hand: 'open'}, headY: 16, eyes: 'wide', brow: 1, browTilt: 0.6, look: [0.3, -0.8], mood: -0.5}, 360),
    k(T.jolt + 0.25, {armR: {a: 140, e: 20, hand: 'open'}, headY: 0, lean: 6}, 300),
    k(T.jolt + 0.55, {armR: {a: 55, e: 30, hand: 'open'}, armL: {a: 45, e: 30, hand: 'open'}, lean: 2, look: [0.2, 0.85], browTilt: 1, mood: -0.9}, 260),
    // gloves on: concedes
    k(AT('l_c4a') - 0.06, {lean: 0, armL: POSES.idle.armL, armR: {a: 40, e: 60, hand: 'open'}, head: -6, look: [0.6, 0.4], eyes: 'open', brow: 0.6, browTilt: 1, mood: -0.8}),
    k(AT('l_c4b') - 0.05, {armR: {a: 60, e: 40, hand: 'open'}, head: 4, brow: 0.8}),
    // B7: the phone; "The LED ones?" eyes slide to Nole; "Lemme call you back."
    k(SHOT.ring.from, {armR: POSES.idle.armR, armL: POSES.idle.armL, look: [0, 0.5], brow: 0.6, browTilt: 0.8, mood: -0.5, head: -6}),
    k(T.answer, {armL: {a: 130, e: 150, hand: 'grip'}, look: [0, 0], head: -4, brow: 0.3, mood: 0}, 260), // phone to ear
    k(AT('l_c5b') - 0.05, {look: [0.95, 0], eyes: 'wide', brow: 1, browTilt: 0.4, mood: -0.3, head: 4}),
    k(AT('l_c5c') - 0.05, {look: [0.4, 0.3], eyes: 'open', brow: 0.8, browTilt: 1, mood: -0.5, head: -6}),
  ],
  nole: [
    k(-1, {look: [0, 0], brow: 0.2, mood: 0.4}),
    k(T.stomp, {headY: 10}, 400), k(T.stomp + 0.2, {headY: 0}, 300),
    k(SHOT.snow.from, {look: [-0.9, 0], brow: -0.2, browTilt: -0.3, mood: 0.3, head: 4}),
    k(T.reveal, {armL: HOLD20, armR: POSES.idle.armR, look: [-0.5, -0.3], brow: 0.5, mood: 0.8, head: -4}, 220),
    k(SHOT.gpm.from, {armR: POSES.idle.armR, look: [-0.4, -0.2], brow: 0.3, head: 0, mood: 0.6}),
    k(word('l_n3a', 4) - 0.05, {armR: {a: 50, e: 50, hand: 'open'}, head: 4, brow: 0.6}),
    k(word('l_n3c', 1) - 0.05, {armR: {a: 60, e: 110, hand: 'mitt'}, head: 4, brow: 0.7, mood: 0.9}), // a fist on "rugged"
    k(word('l_n4a', 5) - 0.05, {armR: {a: 30, e: 100, hand: 'point'}, look: [-0.5, -0.3], brow: 0.5, head: -3}),
    k(word('l_n4b', 0) - 0.05, {armR: {a: 40, e: 110, hand: 'thumb'}, brow: 0.7, mood: 0.9, head: 3}),
    // "The LED ones?" — Nole's eyebrow and a slow grin
    k(SHOT.look.from, {armL: POSES.idle.armL, armR: POSES.idle.armR, look: [-0.9, 0], brow: 0.2, browTilt: 0, mood: 0.5, head: 0}),
    k(SHOT.look.from + 0.25, {brow: 0.9, browTilt: -0.6, mood: 0.9, head: -5, wink: 1}, 260),
  ],
  skigirl: [
    // empty mug up: cocoa?
    k(-1, {armL: {a: 40, e: 120, hand: 'grip'}, look: [0.9, -0.3], eyes: 'wide', brow: 0.8, browTilt: 0.8, mood: 0.6}),
    k(AT('l_o2'), {look: [0.9, 0], eyes: 'open', brow: 0.6, browTilt: 1, mood: -0.7, head: -6, headY: 6}, 220), // "not till the water's fixed"
    // A6: hands over the nose and mouth, backs out of frame
    k(SHOT.kid.from, {headY: 0, head: 0, armL: POSES.idle.armL, armR: POSES.idle.armR, look: [-0.9, 0.6], eyes: 'wide', brow: 1, browTilt: 1, mood: -0.6}),
    k(T.kidUp, {armL: {a: 165, e: 12, hand: 'open'}, armR: {a: 165, e: 12, hand: 'open'}}, 300),
    // the payoff: cocoa
    k(SHOT.sip.from, {armL: {a: 40, e: 120, hand: 'grip'}, armR: POSES.idle.armR, look: [0, -0.2], eyes: 'open', brow: 0.3, browTilt: 0, mood: 0.8, head: 0}),
    k(SHOT.sip.from + 0.5, {armL: {a: 110, e: 140, hand: 'grip'}, head: 10, look: [0, -0.4], eyes: 'happy', mood: 1}, 220),
    k(AT('l_k4') - 0.05, {armL: {a: 40, e: 120, hand: 'grip'}, head: 0, look: [0, 0], eyes: 'happy', mood: 1}),
  ],
};

// ── Props ──────────────────────────────────────────────────────────────────────────────────

const EmptyMug: React.FC = () => (
  <svg viewBox="0 0 60 56" width="100%" height="100%" style={{overflow: 'visible'}}>
    <path d="M 44 16 Q 58 16 58 28 Q 58 40 44 40" fill="none" stroke={CARTOON.ink} strokeWidth="5" />
    <rect x="4" y="6" width="42" height="46" rx="6" fill="#B8352E" stroke={CARTOON.ink} strokeWidth="3" />
  </svg>
);
const hold = (who: string, t: number, g0: number): {L?: HeldProp; R?: HeldProp} | undefined => {
  if (who === 'micky') {
    const atWall = t < SHOT.open.to || (t >= SHOT.sold.from && t < SHOT.sold.to);
    if (atWall) return {L: {src: KIT('chamber'), w: 900, h: 225, grip: [0.3, 0.5], upright: true, rot: -4}};
    if (t >= SHOT.crate.from && t < SHOT.crate.to) return {R: {node: <KitBox bulbs={4} />, w: 980, h: 1225, grip: [0.3, 0.86], upright: true, rot: 0}};
    if (t >= SHOT.forever.from && t < T.jolt) return {R: {src: KIT('bulb'), w: 560, h: 280, grip: [0.45, 0.5], upright: true, rot: -55}};
    if (t >= T.answer && t < SHOT.callback.to) return {L: {node: <PhoneArt lit />, w: 110, h: 200, grip: [0.5, 0.6], upright: true, rot: 0}};
  }
  if (who === 'nole' && t >= T.reveal && t < SHOT.flow.to) return {L: unitProp(UNIT20, g0, T.reveal)};
  if (who === 'skigirl') {
    if (t < SHOT.cocoa.to) return {L: {node: <EmptyMug />, w: 170, h: 160, grip: [0.4, 0.75], upright: true}};
    if (t >= SHOT.sip.from) return {L: {src: 'stickman/props/wk2/mug.png', w: 220, h: 300, grip: [0.86, 0.6], upright: true}};
  }
  return undefined;
};

const place = (id: string, a: Actor, t: number): Partial<Actor> | undefined => {
  if (id === 'door' && a.who === 'nole') {
    const p = interpolate(t, [T.walk, T.walkEnd], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 2});
    return {s: interpolate(p, [0, 1], [0.42, 0.8]), floor: interpolate(p, [0, 1], [1290, 1880]), x: interpolate(p, [0, 1], [505, 560])};
  }
  if (id === 'kid' && a.who === 'skigirl') return {x: interpolate(t, [T.kidBack, T.kidBack + 0.9], [a.x, 1350], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x})};
  return undefined;
};
const stride = (id: string, a: Actor, t: number) => {
  if (id === 'door' && a.who === 'nole' && t > T.walk && t < T.walkEnd) return (t - T.walk) * Math.PI * 4.4;
  if (id === 'kid' && a.who === 'skigirl' && t > T.kidBack) return -(t - T.kidBack) * Math.PI * 5; // backwards
  return undefined;
};

/** The roof dumps its snow load (lodge-ext, set coords). */
const SnowSlide: React.FC<{t: number}> = ({t}) => {
  const d = t - T.slide;
  if (d < 0) return null;
  const slideP = Math.min(1, d / 0.3);
  const fallD = Math.max(0, d - 0.3);
  const x = ROOF.x0 + (ROOF.x1 - ROOF.x0) * slideP + fallD * 120;
  const y = Math.min(ROOF.ground - 60, ROOF.y0 + (ROOF.y1 - ROOF.y0) * slideP ** 2 + 0.5 * 5200 * fallD ** 2);
  const landed = y >= ROOF.ground - 60;
  const puff = landed ? Math.min(1, (d - 0.45) / 0.4) : 0;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      {!landed && <path d={`M ${x - 140} ${y} q 30 -60 90 -50 q 40 -40 100 -10 q 60 -10 80 40 q 10 50 -40 60 l -200 0 q -50 -10 -30 -40 Z`} fill="#FFFFFF" stroke={CARTOON.ink} strokeWidth={5} strokeLinejoin="round" />}
      {landed && <path d={`M ${x - 220} ${ROOF.ground} q 40 -90 130 -80 q 60 -60 150 -10 q 90 -10 120 60 q 10 30 -20 30 Z`} fill="#FFFFFF" stroke={CARTOON.ink} strokeWidth={5} strokeLinejoin="round" />}
      {puff > 0 && puff < 1 && Array.from({length: 9}, (_, i) => {
        const a = (i / 9) * Math.PI - Math.PI;
        const r = 40 + puff * 260;
        return <circle key={i} cx={x - 40 + Math.cos(a) * r} cy={ROOF.ground - 40 + Math.sin(a) * r * 0.6} r={30 * (1 - puff) + 8} fill="#FFFFFF" opacity={1 - puff} />;
      })}
    </svg>
  );
};

const Bus: React.FC<{t: number}> = ({t}) => {
  const p = interpolate(t, [T.bus, T.busStop], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 3});
  const w = 700, h = w * (801 / 915);
  const x = interpolate(p, [0, 1], [1500, 720]);
  const rock = p >= 1 ? Math.sin((t - T.busStop) * 18) * 3 * Math.exp(-(t - T.busStop) * 5) : 0;
  return <Img src={staticFile('stickman/props/wk2/bus.png')} style={{position: 'absolute', left: x - w / 2, top: 1440 - h, width: w, transform: `rotate(${rock}deg)`, transformOrigin: '50% 100%'}} />;
};

const Installed: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  const s = spring({frame: Math.round((t - T.install) * fps), fps, config: {damping: 11, stiffness: 160}});
  const h = MOUNT.w * (441 / 566);
  return <Img src={staticFile(UNIT20.src)} style={{position: 'absolute', left: MOUNT.x - MOUNT.w / 2, top: MOUNT.bottom - h, width: MOUNT.w, height: h, transform: `scale(${t < T.install ? 0 : s})`, transformOrigin: '50% 100%'}} />;
};

const setLayer = (id: string, t: number) => {
  if (id === 'roof') return <SnowSlide t={t} />;
  if (id === 'install') return <Installed t={t} />;
  if (id === 'bus') return <Bus t={t} />;
  if (id === 'kid') return <Beads t={t - SHOT.kid.from + 1.4} x={420} y={1500} scale={1.4} id="hgK" />;
  return null;
};

const front = (id: string, t: number, hand: (who: string, side: 'L' | 'R', at?: number) => [number, number]) => {
  if (id === 'jolt') return <Bobble at={T.jolt} from={hand('micky', 'R', T.jolt)} w={560 * sized(MICKY, 0.95)} t={t} />;
  if (id === 'floor') return (
    <>
      {t < T.bulbHit
        ? <Tube n="bulb" x={560} y={interpolate(t, [SHOT.floor.from, T.bulbHit], [-200, 1560], {easing: (x) => x * x})} w={520} rot={interpolate(t, [SHOT.floor.from, T.bulbHit], [30, -3])} />
        : <Tube n="bulb-cracked" x={560} y={1560} w={520} rot={-3} />}
      <Beads t={t - T.bulbHit} x={560} y={1630} scale={3} id="hgF7" />
    </>
  );
  return null;
};

const over = (id: string, t: number) => {
  if (id === 'door') return <LowerThird at={0.5} />;
  if (id === 'install') return (
    <>
      <Sparkles x={540} y={(MOUNT.bottom - 160 - 900) * 1.2 + 960} r={210} at={f(0.2) + 4} />
      <EfficacyCard from={f(0.2) + 12} />
    </>
  );
  return null;
};

/** The roof slide shakes the mechanical room too: the cut to 'jolt' lands on the tail of it. */
const lurch = (id: string, t: number) => (id === 'jolt' && t >= SHOT.jolt.from ? 30 * Math.exp(-(t - SHOT.jolt.from) * 8) * Math.cos((t - SHOT.jolt.from) * 32) : 0);

// ── Sound ──────────────────────────────────────────────────────────────────────────────────

const SFX: Cue[] = [
  {file: 'clink', at: 0.4, vol: 0.3, len: 0.5},
  {file: 'whoosh-swish', at: SHOT.crate.from, vol: 0.3, len: 0.45},
  {file: 'door', at: SHOT.door.from, vol: 0.6, len: 1.2},
  {file: 'step', at: T.stomp, vol: 0.8, len: 0.3},
  {file: 'step2', at: T.stomp + 0.22, vol: 0.8, len: 0.3},
  {file: 'pop', at: T.reveal, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: T.reveal + 0.05, vol: 0.35, len: 1},
  {file: 'wk2/whump', at: T.whump - 0.15, vol: 0.95, len: 2.2},
  {file: 'whoosh-swish', at: T.jolt + 0.1, vol: 0.45, len: 0.45},
  {file: 'crack', at: T.bulbHit, vol: 1, len: 1.5},
  {file: 'slide', at: T.kidBack, vol: 0.4, len: 0.87},
  {file: 'glove', at: T.gloves + 0.05, vol: 0.4, len: 0.8},
  {file: 'wk2/ring', at: T.ring, vol: 0.6, len: 1.3},
  {file: 'pop', at: T.install, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: T.install + 0.1, vol: 0.35, len: 1},
  {file: 'wk2/bus', at: T.bus, vol: 0.7, len: 3.2},
  {file: 'wk2/kettle', at: T.kettle - 0.4, vol: 0.45, len: 1.5},
  {file: 'gulp', at: SHOT.sip.from + 0.6, vol: 0.6, len: 0.65},
];
for (let n = 0; T.walk + (0.5 + n) / 4.4 < T.walkEnd; n++) SFX.push({file: n % 2 ? 'step2' : 'step', at: T.walk + (0.5 + n) / 4.4, vol: 0.45, len: 0.3});
for (let n = 0; n < 4; n++) SFX.push({file: n % 2 ? 'step2' : 'step', at: T.kidBack + 0.1 + n * 0.2, vol: 0.3, len: 0.3});

export const EP07: EpisodeDef = {
  name: 'Ep07', lines: LINES, rate: RATE, spec: SPEC, keys: KEYS, shots: SHOTS, tl, unit: UNIT20,
  show: {'Mercury.': 'MERCURY.', 'Mickey.': 'MICKY.', "Mickey's": "MICKY'S", 'Canopus.': 'CANOPUS.', 'LEDs': 'LEDS', '20': '20', 'quote?': 'QUOTE?', 'lodge?': 'LODGE?!'},
  hold, gloved: (t) => t >= T.gloves, place, stride, setLayer, front, over, lurch,
  shakes: [[T.whump, 24], [T.bulbHit, 14]],
  iris: {shot: 'sip', who: 'skigirl'},
  sfx: SFX,
};
export const Ep07: React.FC = () => <Episode ep={EP07} />;
