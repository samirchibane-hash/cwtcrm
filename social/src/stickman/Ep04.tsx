/**
 * Bulb Busters · internal Ep04 "Well, Well, Well" (public Ep. 04): a hippie took over a farm whose well water
 * already runs through an old mercury UV system, and calls two companies. Micky pitches a newer version of the
 * same thing. Nole's 10 GPM C-UV200U wins on what the hippie cares about: no mercury, no hazmat run, and it only
 * runs while water's flowing. Brief: skill references/storylines.md (Samir 2026-12-06).
 *
 * Flow (switched from Ep03): opens on the customer at the OLD system, the customer raises the yearly bulb, the
 * break is Micky fumbling the OLD bulb out of the old unit, disposal is the turn, the CUSTOMER lands the energy
 * line, Micky concedes the burns-all-day point himself, exit B6 (his chamber won't fit back out the door).
 * Gags: E5 (cousin), A9 (the goat), B6, payoff = the hippie's own mug at the tap.
 *
 * v2 (Samir's notes 2026-12-06): the hippie "called a couple guys to get an upgrade"; he asks how often the bulb
 * gets replaced and Micky answers "every year, and I gotta come out 'cause it's got mercury, you don't want that
 * around your animals or your land" — the PLANT. The baby goat crosses behind him on "animals", then darts between
 * his boots and makes him drop the bulb — the PAYOFF (mercury next to the animals, on the land). The disposal
 * exchange is gone; Micky's sheepish glove-snap cutaway replaces it. Nole: "safe enough to throw right in the
 * trash"; "five to seven years, even longer depending how much water you run".
 *
 * v4 (Samir 2026-12-06): the bulb drops on the goat's FIRST pass (~0:20): on "animals" the goat darts between
 * Micky's boots, a bulb bounces out of his kit box and shatters in the dirt; "Or your land." comes out weak over the
 * glass, the goat sniffs it, "Whoa, is that mercury? On my land?". The pump-house pull-out scene and "Bummer" are
 * gone. Nole walks in on the mess for the eyes-eyes standoff ("Nole." / "Mick."). Close: "Dude… why would I NOT
 * go with the LED?" ("Far out" read corny; "pays for itself" is not an approved claim).
 *
 * CLAIMS (products.ts + Samir 2026-12-06): mercuryFree, noLamps, flowSwitch / flowSwitchWhy, ledLife ("or longer
 * depending on usage", products.ts note), EFFICACY.bacteria. Energy said ONLY as "only runs while water's flowing /
 * way less juice". Trash line is Samir-approved, spoken only (not on the HUD). NEVER RoHS, never "energy efficient".
 */
import React from 'react';
import {Img, interpolate, spring, staticFile, useVideoConfig} from 'remotion';
import {COLOR} from '../brand';
import {Sparkles, f, type Line} from './kit';
import {HIPPIE, MICKY, NOLE, POSES, sized, skeleton, type CharacterSpec, type HeldProp, type Key, type Pose} from './rig/Puppet';
import {EfficacyCard, LowerThird} from './Ep01R';
import {Beads, Bobble, Episode, Fall, KIT, KitBox, Tube, atRate, hudActor, k, stagers, timeline, unitProp, HOLD_UNIT, type Actor, type Cue, type EpisodeDef, type ShotDef, type Stage, type Unit} from './bb';
import WK2 from './wk2-lines.json';

const RATE = 1.16;
const LINES = atRate(WK2 as unknown as Record<string, Line>, RATE);
const SPEC = {nole: NOLE, micky: MICKY, hippie: HIPPIE};
const {med, on} = stagers(SPEC);

export const UNIT10: Unit = {w: 400, h: 467, grip: [0.45, 0.96], src: 'product/c-uv200u-10gpm.png', label: '◉ C-UV200U · 10 GPM'};
const HUD_NOLE = hudActor(UNIT10);
const NOLE_MED = med('nole', 820, 0.85, 640);
const MICKY_MED = med('micky', 400, 1.0, 620);
const HIP_MED = (set: string, x = 520): Stage => ({set, z: 1.3, fx: x, fy: 1100, actors: [med('hippie', x, 1.15, 600)]});
/** The eyes-eyes standoff (Ep05's): an extreme close-up framed on the eye line. */
const EYES = (who: string, c: CharacterSpec): Stage => {
  const a = med(who, 540, 1.0, 600);
  return {set: 'farm-yard', z: 3.4, fx: 540, fy: a.floor + (skeleton(c).headTop + c.head.eyes[0][1]) * sized(c, 1.0), actors: [a]};
};
const MICKY_DOWN: Stage = {set: 'farm-yard', z: 1.3, fx: 360, fy: 1150, actors: [med('micky', 330, 0.9, 620)]};

// Old UV tube on the pump-house wall (set coords): Micky pulls the bulb from its left end.
const OLD = {x: 420, y: 790};

/** B6: Micky backs out the door with the chamber crosswise; it's wider than the doorway (pump-door x 190–910). */
const DOOR = {floor: 1395, s: 0.62, from: 1.0};

let tl: ReturnType<typeof timeline>;
const word = (id: string, i: number) => tl.word(id, i);
const AT = (id: string) => tl.AT[id];

const SHOTS: ShotDef[] = [
  // Frame 1: the hippie taps the rusty old UV tube in the pump house.
  {id: 'open', stage: {set: 'pump-house', z: 1.25, fx: 420, fy: 1000, actors: [med('hippie', 300, 1.05, 640)]}, lines: [['f_h1a', 0.1], ['f_h1b', 0.1]], tail: 0.05, punch: {at: () => AT('f_h1b') - 0.04, z: 1.15}},
  {id: 'called', stage: {set: 'farm-yard', z: 1.05, fx: 540, fy: 1250, actors: [on('hippie', 300, 0.78, 1640)]}, lines: [['f_h1c', 0.05]], tail: 0.2},
  // Micky's pitch, kit box on his hip: the new version of the same thing.
  {id: 'pitch', stage: {set: 'farm-yard', z: 1.3, fx: 360, fy: 1150, actors: [med('micky', 330, 0.9, 620)]}, lines: [['f_c1a', 0.05], ['f_c1b', 0.1], ['f_c1c', 0.1]], tail: 0.1, punch: {at: () => word('f_c1c', 2) - 0.04, z: 1.15}},
  {id: 'ask', stage: HIP_MED('farm-yard', 600), lines: [['f_h2', 0.05]], tail: 0.05},
  {id: 'yearly', stage: {set: 'farm-yard', z: 1.3, fx: 360, fy: 1150, actors: [med('micky', 330, 0.9, 620)]}, lines: [['f_c2', 0.05]], tail: 0.1},
  // the plant: "...'cause it's got mercury" — closer
  {id: 'service', stage: {set: 'farm-yard', z: 1.55, fx: 360, fy: 1080, actors: [med('micky', 330, 0.9, 620)]}, lines: [['f_c2b', 0.12]], tail: 0.05},
  // "You don't want that around your animals—" the baby goat darts between his boots; a bulb bounces out of the box.
  {id: 'warn', stage: {set: 'farm-yard', z: 1.05, fx: 540, fy: 1200, actors: [on('micky', 330, 0.8, 1640)]}, lines: [['f_c2c', 0.15]], tail: 0.45},
  {id: 'floor', stage: {set: 'farm-yard', z: 2.6, fx: 540, fy: 1700, actors: []}, lines: [], tail: 0.75},
  // "...Or your land." Weak, over the glass.
  {id: 'land', stage: MICKY_DOWN, lines: [['f_c2d', 0.2]], tail: 0.2},
  // A9: the goat comes back, sniffs it, backs off slowly.
  {id: 'goat', stage: {set: 'farm-yard', z: 1.0, fx: 540, fy: 960, actors: []}, lines: [], tail: 1.95},
  {id: 'whoa', stage: HIP_MED('farm-yard', 560), lines: [['f_h3a', 0.05], ['f_h3b', 0.08]], tail: 0.1, punch: {at: () => word('f_h3b', 4) - 0.04, z: 1.15}},
  // Silent cutaway: Micky, already in yellow gloves, snaps the cuff and grins it off.
  {id: 'gloves', stage: {set: 'farm-yard', z: 1.3, fx: 400, fy: 1050, actors: [med('micky', 380, 0.95, 620)]}, lines: [], tail: 1.0},
  // Nole walks in on the mess. The standoff.
  {id: 'arrive', stage: {set: 'farm-yard', z: 1.0, fx: 540, fy: 960, actors: [on('nole', 640, 0.8, 1820)]}, lines: [], tail: 0.8},
  {id: 'eyesM', stage: EYES('micky', MICKY), lines: [['i_cnole', 0.25]], tail: 0.15},
  {id: 'eyesN', stage: EYES('nole', NOLE), lines: [['i_nmick', 0.1]], tail: 0.25},
  {id: 'reveal', stage: {set: 'farm-yard', z: 1.3, fx: 700, fy: 1100, actors: [NOLE_MED]}, lines: [], tail: 0.6},
  // E5: he knows it... his cousin has one... he likes it.
  {id: 'cousin', stage: {set: 'farm-yard', z: 1.25, fx: 360, fy: 1150, actors: [MICKY_MED]}, lines: [['f_c3a', 0.05], ['f_c3b', 0.1], ['f_c4', 0.55]], tail: 0.2, punch: {at: () => AT('f_c4') - 0.3, z: 1.18}},
  {id: 'smart', stage: {set: 'farm-yard', z: 1.3, fx: 700, fy: 1100, actors: [NOLE_MED]}, lines: [['f_n1', 0.05]], tail: 0.2, punch: {at: () => AT('f_n1') - 0.04, z: 1.12}},
  {id: 'nomerc', stage: {set: 'farm-yard', z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [['f_n2a', 0.08], ['f_n2b', 0.08], ['f_n2c', 0.12], ['f_n2d', 0.1]], tail: 0.05, hud: [
    {text: 'Mercury-free', at: () => word('f_n2b', 1), anchor: [0.35, 0.3]},
    {text: 'No lamp replacements', at: () => word('f_n2b', 4), anchor: [0.65, 0.55]},
  ]},
  {id: 'flow', stage: {set: 'farm-yard', z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [['f_n3', 0.06]], tail: 0.05, hud: [
    {text: 'Instant on/off flow switch', at: () => word('f_n3', 5), anchor: [0.72, 0.4]},
    {text: 'LEDs run only while water flows', at: () => word('f_n3', 11), anchor: [0.4, 0.15]},
  ]},
  // The customer lands the energy point before Micky can.
  {id: 'juice', stage: HIP_MED('farm-yard', 600), lines: [['f_h6a', 0.08], ['f_h6b', 0.1]], tail: 0.05, punch: {at: () => AT('f_h6b') - 0.04, z: 1.15}},
  {id: 'concede', stage: {set: 'farm-yard', z: 1.25, fx: 360, fy: 1150, actors: [MICKY_MED]}, lines: [['f_c7', 0.1]], tail: 0.1, punch: {at: () => word('f_c7', 3) - 0.04, z: 1.15}},
  {id: 'life', stage: {set: 'farm-yard', z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [['f_n4', 0.08], ['f_n4b', 0.1]], tail: 0.1, hud: [
    {text: '5–7 year LED Light Engine life', at: () => word('f_n4', 1), anchor: [0.4, 0.5]},
    {text: 'Or longer, depending on usage', at: () => word('f_n4b', 0), anchor: [0.6, 0.3]},
  ]},
  {id: 'deal', stage: HIP_MED('farm-yard', 600), lines: [['f_h7', 0.1]], tail: 0.05},
  {id: 'install', stage: {set: 'pump-house', z: 1.3, fx: 820, fy: 1050, actors: []}, lines: [], tail: 1.5},
  // B6: the chamber won't fit back out the door. Nole tips it end-on.
  {id: 'stuck', stage: {set: 'pump-door', z: 1.0, fx: 540, fy: 960, actors: [on('micky', 550, DOOR.s, DOOR.floor + 300), on('nole', 990, 0.68, 1900)]}, lines: [['f_c8', 0.7]], tail: 1.25},
  {id: 'sip', stage: {set: 'farm-kitchen', z: 1.3, fx: 520, fy: 1050, actors: [med('hippie', 470, 1.15, 600)]}, lines: [['f_h8', 0.65]], tail: 0.6},
];
tl = timeline('Ep04', LINES, SHOTS, 0.3);
const {SHOT} = tl;

const INSERTS = [
  {def: {id: 'hud1', stage: {set: 'farm-yard', z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [], tail: 0, hud: [
    {text: 'LED-based UV-C', at: () => word('f_c3a', 2) + 0.05, anchor: [0.4, 0.15]},
    {text: '10 GPM · Mercury-free', at: () => word('f_c3a', 5), anchor: [0.35, 0.6]},
  ]} as ShotDef, from: word('f_c3a', 2) - 0.08, to: tl.end('f_c3a') + 0.08},
];

const T = {
  walk: SHOT.arrive.from + 0.05,
  walkEnd: SHOT.arrive.from + 0.75,
  reveal: SHOT.reveal.from + 0.2,
  fumble: word('f_c2c', 6) + 0.1, // "animals": the goat between his boots, he jumps, the bulb pops out
  bulbHit: SHOT.floor.from + 0.25,
  gloves: SHOT.whoa.from,
  snap: SHOT.gloves.from + 0.35, // the cuff snap
  install: SHOT.install.from + 0.2,
  thunk: SHOT.stuck.from + DOOR.from,
  tip: AT('f_c8') + LINES.f_c8.dur + 0.35, // Nole tips the chamber end-on
  out: AT('f_c8') + LINES.f_c8.dur + 0.75,
};
/** The baby goat darts between Micky's boots on "animals". */
const KIDGOAT = {dart: T.fumble - 0.5};
const GOAT = {in: SHOT.goat.from + 0.1, sniff: SHOT.goat.from + 0.85, back: SHOT.goat.from + 1.45, bleat: SHOT.goat.from + 1.25};

// ── Acting ──────────────────────────────────────────────────────────────────────────────────

const lean = (t: number, l: number) => k(t, {lean: l});
const KEYS: Record<string, Key[]> = {
  hippie: [
    // tapping the old tube with a knuckle, peaceful
    k(-1, {armR: {a: 95, e: 70, hand: 'mitt'}, armL: POSES.idle.armL, look: [0.7, -0.2], brow: 0.3, mood: 0.6, head: 6}),
    k(0.35, {armR: {a: 100, e: 55, hand: 'mitt'}}, 380), k(0.6, {armR: {a: 95, e: 70, hand: 'mitt'}}, 380),
    k(word('f_h1a', 9) - 0.05, {armR: POSES.idle.armR, armL: {a: 30, e: 80, hand: 'open'}, look: [0, 0], head: -4, mood: 0.8}),
    k(SHOT.called.from, {armL: {a: 150, e: 20, hand: 'open'}, look: [0.9, 0], brow: 0.5, mood: 0.9, eyes: 'happy'}), // waves the techs in
    k(SHOT.called.from + 0.45, {armL: {a: 130, e: 35, hand: 'open'}}, 360), k(SHOT.called.from + 0.8, {armL: {a: 150, e: 20, hand: 'open'}}, 360),
    // "So how often do you have to replace the bulb, man?" curious squint
    k(AT('f_h2') - 0.06, {armL: {a: 30, e: 85, hand: 'open'}, armR: {a: 30, e: 85, hand: 'open'}, eyes: 'open', look: [-0.8, 0], brow: 0.6, browTilt: 0.7, mood: 0.2, head: -5}),
    k(word('f_h2', 7) - 0.05, {armR: {a: 40, e: 110, hand: 'point'}, head: 4, brow: 0.8}),
    // the mercury: slow horror
    k(SHOT.whoa.from, {armL: {a: 60, e: 40, hand: 'open'}, armR: {a: 60, e: 40, hand: 'open'}, look: [0.2, 0.9], eyes: 'wide', brow: 1, browTilt: 1, mood: -0.8, head: 0}),
    k(word('f_h3b', 4) - 0.05, {armL: {a: 150, e: 30, hand: 'open'}, armR: {a: 150, e: 30, hand: 'open'}, look: [0, 0], head: 4}, 300), // "on my LAND?"
    // the energy line: lights up
    k(AT('f_h6a') - 0.06, {headY: 0, armR: {a: 40, e: 110, hand: 'point'}, armL: POSES.idle.armL, look: [-0.7, -0.1], eyes: 'wide', brow: 0.9, browTilt: 0, mood: 0.9, head: 4}),
    k(AT('f_h6b') - 0.05, {armL: {a: 120, e: 30, hand: 'open'}, armR: {a: 120, e: 30, hand: 'open'}, eyes: 'happy', mood: 1, head: -3, look: [0, -0.3]}),
    // "Dude… why would I NOT go with the LED?" palms-up shrug, then the thumb
    k(AT('f_h7') - 0.05, {armL: {a: 35, e: 95, hand: 'open'}, armR: {a: 35, e: 95, hand: 'open'}, look: [-0.8, 0], eyes: 'open', brow: 0.9, browTilt: 0, mood: 0.8, head: -4}),
    k(word('f_h7', 4) - 0.05, {head: 8, brow: 1, eyes: 'wide'}, 200),
    k(word('f_h7', 8) - 0.08, {armL: POSES.idle.armL, armR: {a: 30, e: 120, hand: 'thumb'}, eyes: 'happy', mood: 1, head: 3}, 240),
    // the payoff: mug at the tap, a sip
    k(SHOT.sip.from, {armL: {a: 22, e: 112, hand: 'grip'}, armR: POSES.idle.armR, look: [-0.4, 0.3], eyes: 'open', brow: 0.3, head: 0, mood: 0.6}),
    k(SHOT.sip.from + 0.45, {armL: {a: 128, e: 138, hand: 'grip'}, head: 10, look: [0, -0.4], eyes: 'happy', mood: 1}, 220),
    k(AT('f_h8') - 0.05, {armL: {a: 22, e: 112, hand: 'grip'}, head: -2, look: [0, 0], eyes: 'happy', mood: 1}),
  ],
  micky: [
    k(-1, {armR: {a: 25, e: 70, hand: 'grip'}, armL: {a: 40, e: 70, hand: 'open'}, look: [0.8, 0], brow: 0.5, mood: 0.9}),
    k(AT('f_c1a') - 0.05, {armL: {a: 140, e: 30, hand: 'open'}, head: 5, eyes: 'happy', mood: 1}), // "Good news."
    k(AT('f_c1b') - 0.05, {armL: {a: 60, e: 60, hand: 'point'}, head: -2, eyes: 'open'}),
    k(word('f_c1c', 0) - 0.05, {armL: {a: 90, e: 40, hand: 'open'}, head: 4, brow: 0.8}),
    k(word('f_c1c', 2) - 0.05, {armL: {a: 110, e: 30, hand: 'open'}, head: 6, brow: 0.9}),
    k(AT('f_c2') - 0.05, {armL: {a: 60, e: 60, hand: 'point'}, eyes: 'open', head: -4, brow: 0.7, mood: 0.8}), // "Every year." proud
    k(AT('f_c2b') - 0.05, {armL: {a: 30, e: 120, hand: 'thumb'}, head: 4, brow: 0.6, mood: 0.7, look: [0.8, 0]}), // "I gotta come out"
    k(word('f_c2b', 11) - 0.05, {armL: {a: 70, e: 50, hand: 'point'}, brow: 1, browTilt: 0.4, mood: 0.2, head: -3}), // "...mercury." grave
    // "around your animals" — waves back at the yard... the goat darts between his boots, he jumps, the bulb pops out
    k(AT('f_c2c') - 0.05, {armL: {a: 40, e: 70, hand: 'open'}, look: [0.9, 0], brow: 0.7, browTilt: 0.5, mood: 0.3, head: 3}),
    k(word('f_c2c', 4) - 0.05, {armL: {a: 100, e: 20, hand: 'open'}, head: 6}, 300),
    k(T.fumble - 0.12, {look: [0.3, 0.9], eyes: 'wide', brow: 1}, 120),
    k(T.fumble, {armL: {a: 110, e: 30, hand: 'open'}, eyes: 'wide', brow: 1, browTilt: 0.6, look: [0.4, -0.8], mood: -0.4, lean: 5}, 300),
    k(T.fumble + 0.45, {armL: {a: 45, e: 30, hand: 'open'}, look: [0.2, 0.85], browTilt: 1, mood: -0.9, lean: 2}, 260),
    // "...Or your land." Weak, staring at the glass.
    k(SHOT.land.from, {lean: 0, armL: {a: 30, e: 50, hand: 'open'}, look: [0.3, 0.9], eyes: 'open', brow: 1, browTilt: 1, mood: -0.9, head: -6}),
    k(AT('f_c2d') + 0.3, {armL: {a: 20, e: 30, hand: 'open'}, head: -9, headY: 6}, 400),
    // the cutaway: already in yellow gloves, snaps the cuff, sheepish grin to camera
    k(SHOT.gloves.from, {headY: 0, armL: {a: 45, e: 125, hand: 'open'}, armR: {a: 40, e: 115, hand: 'grip'}, look: [0, 0], eyes: 'open', brow: 0.9, browTilt: 1, mood: 0.4, head: -5}),
    k(T.snap, {armR: {a: 30, e: 95, hand: 'open'}, eyes: 'happy', mood: 0.8, head: 4}, 160),
    k(T.snap + 0.5, {armL: POSES.idle.armL, armR: POSES.idle.armR, brow: 1, browTilt: 1, mood: 0.6, head: 0}),
    // the standoff: flat
    k(SHOT.eyesM.from, {look: [0.9, 0], eyes: 'open', brow: -0.9, browTilt: -0.6, mood: -0.3, head: 0}),
    // E5: knows it... the cousin... regret
    k(AT('f_c3a') - 0.05, {armR: {a: -20, e: -80, hand: 'mitt'}, armL: {a: -20, e: -80, hand: 'mitt'}, look: [0.9, 0], brow: -0.2, browTilt: -0.3, mood: 0.3, head: -4}),
    k(AT('f_c3b') - 0.05, {armL: {a: 40, e: 70, hand: 'open'}, armR: POSES.idle.armR, look: [0.3, -0.3], brow: 0.5, mood: 0.4, head: 6}),
    k(AT('f_c4') - 0.35, {look: [0, 0.2], brow: 0.3, browTilt: 0.9, mood: -0.2, head: 0}), // the pause: realises
    k(AT('f_c4') - 0.05, {armL: POSES.idle.armL, look: [0.6, 0.4], brow: 0.9, browTilt: 1, mood: -0.7, head: -8, headY: 6}),
    // concedes: mine burns all day
    k(AT('f_c7') - 0.06, {headY: 0, armR: {a: 30, e: 90, hand: 'open'}, armL: {a: 30, e: 90, hand: 'open'}, look: [0.7, 0.3], head: -6, brow: 0.7, browTilt: 1, mood: -0.6}),
    k(word('f_c7', 3) - 0.05, {armR: {a: 60, e: 60, hand: 'open'}, head: 4, brow: 0.9}),
    // B6: backing out the door with the chamber crosswise
    k(SHOT.stuck.from - 0.1, {armL: {a: 55, e: 95, hand: 'grip'}, armR: {a: 55, e: 95, hand: 'grip'}, look: [0, 0], eyes: 'open', brow: 0.4, mood: 0.3, head: 0}),
    k(T.thunk, {headY: 14, eyes: 'wide', brow: 1, mood: -0.4}, 360), k(T.thunk + 0.25, {headY: 0}, 300),
    k(AT('f_c8') - 0.05, {look: [0.9, 0], brow: 0.8, browTilt: 1, mood: -0.3, head: 8}), // "Little help?"
    k(T.tip + 0.2, {look: [0, 0], eyes: 'happy', mood: 0.6, head: 0}),
  ],
  nole: [
    k(-1, {look: [-0.9, 0]}),
    k(T.walkEnd, {look: [-0.9, 0], brow: 0.2, mood: 0.4}),
    k(SHOT.eyesN.from, {look: [-0.9, 0], brow: -0.7, browTilt: -0.4, mood: 0.2, head: 0}), // the standoff: dry
    k(SHOT.reveal.from, {brow: 0.2, browTilt: 0}),
    k(T.reveal, {...POSES.showOff, armL: HOLD_UNIT, look: [-0.5, -0.3], brow: 0.3, mood: 0.7}, 220),
    k(AT('f_n1') - 0.05, {armR: {a: 30, e: 115, hand: 'thumb'}, look: [-0.9, 0], brow: 0.8, wink: 1, mood: 0.9, head: 5}, 240),
    k(tl.end('f_n1') + 0.1, {wink: 0}),
    k(SHOT.nomerc.from, {armR: POSES.idle.armR, look: [-0.4, -0.2], brow: 0.3, head: 0, mood: 0.6}),
    k(word('f_n2b', 0) - 0.05, {armR: {a: 50, e: 50, hand: 'open'}, head: 4, brow: 0.6}),
    k(word('f_n2d', 0) - 0.05, {armR: {a: 70, e: 25, hand: 'open'}, head: -3, brow: 0.7}),
    k(word('f_n2d', 7) - 0.05, {armR: {a: 30, e: 115, hand: 'thumb'}, head: 3, mood: 0.9}),
    k(word('f_n3', 5) - 0.05, {armR: {a: 30, e: 100, hand: 'point'}, look: [-0.5, -0.3], brow: 0.5, head: -3}),
    k(word('f_n4', 1) - 0.05, {armR: {a: 40, e: 110, hand: 'thumb'}, brow: 0.7, mood: 0.9, head: 3}),
    k(word('f_n4b', 0) - 0.05, {armR: {a: 60, e: 40, hand: 'open'}, head: -3, brow: 0.5, mood: 0.8}),
    // B6: steps in, tips the chamber end-on
    k(SHOT.stuck.from, {armL: POSES.idle.armL, armR: POSES.idle.armR, look: [-0.9, 0], brow: 0.3, mood: 0.6}),
    k(T.tip - 0.3, {armL: {a: 85, e: 20, hand: 'open'}, lean: -4}, 280),
    k(T.tip, {armL: {a: 120, e: 10, hand: 'open'}, lean: -2, mood: 0.9, wink: 1}, 260),
    k(T.tip + 0.5, {armL: POSES.idle.armL, lean: 0}),
    k(T.tip + 1.0, {wink: 0}),
  ],
};

// ── Props ──────────────────────────────────────────────────────────────────────────────────

const MugArt: React.FC<{water: number}> = ({water}) => (
  <svg viewBox="0 0 60 56" width="100%" height="100%" style={{overflow: 'visible'}}>
    <path d="M 44 16 Q 58 16 58 28 Q 58 40 44 40" fill="none" stroke="#1B1B1B" strokeWidth="5" />
    <rect x="4" y="6" width="42" height="46" rx="6" fill="#E9A23B" stroke="#1B1B1B" strokeWidth="3" />
    {water > 0 && <rect x="8" y={10 + 30 * (1 - water)} width="34" height={4} rx="2" fill="#9FD6F2" />}
    <circle cx="25" cy="30" r="8" fill="none" stroke="#FFF6E0" strokeWidth="3" />
  </svg>
);
const hold = (who: string, t: number, g0: number): {L?: HeldProp; R?: HeldProp} | undefined => {
  if (who === 'micky') {
    if (t < SHOT.land.to || (t >= SHOT.cousin.from && t < SHOT.cousin.to)) return {R: {node: <KitBox />, w: 980, h: 1225, grip: [0.3, 0.86], upright: true, rot: 0}};
    if (t >= SHOT.stuck.from - 0.1 && t < SHOT.stuck.to) {
      const rot = t < T.tip ? 0 : interpolate(t, [T.tip, T.tip + 0.3], [0, -80], {extrapolateRight: 'clamp'});
      const w = 1320 / sized(MICKY, 1); // wider than the doorway at the threshold
      return {L: {src: KIT('chamber'), w, h: w * 0.25, grip: [0.24, 0.5], upright: true, rot}};
    }
  }
  if (who === 'nole' && t >= T.reveal && t < SHOT.life.to) return {L: unitProp(UNIT10, g0, T.reveal)};
  if (who === 'hippie' && t >= SHOT.sip.from) return {L: {node: <MugArt water={0.6} />, w: 190, h: 180, grip: [0.4, 0.75], upright: true, rot: 0}};
  return undefined;
};

/** Micky backs out: the chamber jams the jambs at DOOR.from, then (tipped) he's through. */
const place = (id: string, a: Actor, t: number): Partial<Actor> | undefined => {
  if (id === 'warn' && a.who === 'micky') {
    const d = t - (T.fumble - 0.12);
    if (d > 0 && d < 0.4) return {floor: a.floor - Math.sin((d / 0.4) * Math.PI) * 110};
  }
  if (id === 'arrive' && a.who === 'nole') return {x: interpolate(t, [T.walk, T.walkEnd], [1300, a.x], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 2})};
  if (id === 'stuck' && a.who === 'micky') {
    const d = t - SHOT.stuck.from;
    // towards the door (away from camera): floor rises to the threshold, he shrinks
    const p = d < DOOR.from ? interpolate(d, [0, DOOR.from], [0, 1], {easing: (x) => 1 - (1 - x) ** 2}) : t < T.out ? 1 - 0.06 * Math.exp(-(d - DOOR.from) * 8) : 1 + interpolate(t, [T.out, T.out + 0.8], [0, 0.6], {extrapolateRight: 'clamp'});
    const s = interpolate(p, [0, 1, 1.6], [DOOR.s * 1.35, DOOR.s, DOOR.s * 0.55]);
    const floor = interpolate(p, [0, 1, 1.6], [DOOR.floor + 300, DOOR.floor, DOOR.floor - 150]);
    return {s, floor};
  }
  return undefined;
};
const stride = (id: string, a: Actor, t: number) => {
  if (id === 'arrive' && a.who === 'nole' && t > T.walk && t < T.walkEnd) return (t - T.walk) * Math.PI * 4.4;
  if (id === 'stuck' && a.who === 'micky' && ((t > SHOT.stuck.from && t < T.thunk) || t > T.out)) return (t - SHOT.stuck.from) * Math.PI * 3.6;
  return undefined;
};

const Goat: React.FC<{t: number}> = ({t}) => {
  // walks in from the doorway to the beads, sniffs, backs out the way it came
  const p = t < GOAT.sniff ? interpolate(t, [GOAT.in, GOAT.sniff], [0, 1], {extrapolateLeft: 'clamp'}) : t < GOAT.back ? 1 : interpolate(t, [GOAT.back, GOAT.back + 0.9], [1, 0], {extrapolateRight: 'clamp', easing: (x) => x * x});
  const x = interpolate(p, [0, 1], [380, 470]);
  const y = interpolate(p, [0, 1], [1420, 1690]);
  const w = interpolate(p, [0, 1], [260, 430]);
  const sniff = t >= GOAT.sniff && t < GOAT.back;
  const bob = !sniff && p > 0 && p < 1 ? Math.abs(Math.sin(t * 14)) * 8 : 0;
  const src = sniff ? 'goat-sniff' : 'goat';
  const ar = sniff ? 687 / 1044 : 954 / 990;
  return (
    <Img src={staticFile(`stickman/props/wk2/${src}.png`)} style={{position: 'absolute', left: x - w / 2, top: y - w * ar - bob, width: w, transform: sniff ? undefined : 'scaleX(-1)'}} />
  );
};

/** The baby goat (goat.png faces left, so running right→left needs no flip). Screen coords. */
const RunGoat: React.FC<{t: number; t0: number; dur: number; x0: number; x1: number; y: number; w: number; hop?: number}> = ({t, t0, dur, x0, x1, y, w, hop = 14}) => {
  if (t < t0 || t > t0 + dur) return null;
  const x = interpolate(t, [t0, t0 + dur], [x0, x1]);
  const bob = Math.abs(Math.sin((t - t0) * 22)) * hop;
  return <Img src={staticFile('stickman/props/wk2/goat.png')} style={{position: 'absolute', left: x - w / 2, top: y - w * (990 / 954) - bob, width: w}} />;
};

const Installed: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  const s = spring({frame: Math.round((t - T.install) * fps), fps, config: {damping: 11, stiffness: 160}});
  const w = 250, h = w * (1067 / 913);
  return <Img src={staticFile(UNIT10.src)} style={{position: 'absolute', left: 900 - w / 2, top: 1230 - h, width: w, height: h, transform: `scale(${t < T.install ? 0 : s})`, transformOrigin: '50% 100%'}} />;
};

const setLayer = (id: string, t: number) => {
  if (id === 'install') return <Installed t={t} />;
  if (id === 'goat') return (
    <>
      <Beads t={t - SHOT.goat.from + 1.5} x={560} y={1720} scale={1.6} id="hgG" />
      <Goat t={t} />
    </>
  );
  return null;
};

const front = (id: string, t: number, hand: (who: string, side: 'L' | 'R', at?: number) => [number, number]) => {
  if (id === 'warn') {
    const kk = sized(MICKY, 0.8);
    return (
      <>
        {/* the baby goat darts between his boots (feet at screen x≈330, y≈1880); a bulb pops out of the kit box */}
        <RunGoat t={t} t0={KIDGOAT.dart} dur={0.95} x0={1300} x1={-350} y={1915} w={280} />
        <Bobble at={T.fumble} from={hand('micky', 'R', T.fumble)} w={560 * kk} t={t} up={260} dx={120} />
      </>
    );
  }
  if (id === 'floor') return (
    <>
      {t < T.bulbHit
        ? <Tube n="bulb" x={560} y={interpolate(t, [SHOT.floor.from, T.bulbHit], [-200, 1580], {easing: (x) => x * x})} w={520} rot={interpolate(t, [SHOT.floor.from, T.bulbHit], [30, -3])} />
        : <Tube n="bulb-cracked" x={560} y={1580} w={520} rot={-3} />}
      <Beads t={t - T.bulbHit} x={560} y={1650} scale={3} id="hgF" />
    </>
  );
  return null;
};

const over = (id: string, t: number) => {
  if (id === 'arrive') return <LowerThird at={0.4} />;
  if (id === 'install') return (
    <>
      <Sparkles x={(900 - 820) * 1.3 + 540} y={(1080 - 1050) * 1.3 + 960} r={190} at={f(0.2) + 4} />
      <EfficacyCard from={f(0.2) + 12} />
    </>
  );
  return null;
};

// ── Sound ──────────────────────────────────────────────────────────────────────────────────

const SFX: Cue[] = [
  {file: 'whoosh-swish', at: SHOT.called.from, vol: 0.3, len: 0.45},
  {file: 'pop', at: T.reveal, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: T.reveal + 0.05, vol: 0.35, len: 1},
  {file: 'slide', at: AT('f_c4') - 0.4, vol: 0.35, len: 0.87},
  {file: 'standoff', at: SHOT.eyesM.from, vol: 0.6, len: 2.2},
  {file: 'whoosh-swish', at: T.fumble + 0.1, vol: 0.45, len: 0.45},
  {file: 'crack', at: T.bulbHit, vol: 1, len: 1.5},
  {file: 'wk2/goat', at: GOAT.bleat, vol: 0.75, len: 1.0},
  {file: 'glove', at: T.snap - 0.05, vol: 0.55, len: 0.8},
  {file: 'wk2/goat', at: T.fumble - 0.2, vol: 0.7, len: 1.0}, // the dart
  {file: 'pop', at: T.install, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: T.install + 0.1, vol: 0.35, len: 1},
  {file: 'wk2/thunk', at: T.thunk, vol: 0.85, len: 1.1},
  {file: 'whoosh-swing', at: T.tip, vol: 0.45, len: 0.6},
  {file: 'wk2/goat', at: tl.end('f_h8') + 0.05, vol: 0.55, len: 0.9},
  {file: 'gulp', at: SHOT.sip.from + 0.5, vol: 0.6, len: 0.65},
];
for (let n = 0; n < 6; n++) SFX.push({file: n % 2 ? 'step2' : 'step', at: KIDGOAT.dart + 0.15 + n * 0.11, vol: 0.28, len: 0.25}); // little hooves
for (let n = 0; T.walk + (0.5 + n) / 4.4 < T.walkEnd; n++) SFX.push({file: n % 2 ? 'step2' : 'step', at: T.walk + (0.5 + n) / 4.4, vol: 0.5, len: 0.3});

export const EP04: EpisodeDef = {
  name: 'Ep04', lines: LINES, rate: RATE, spec: SPEC, keys: KEYS, shots: SHOTS, inserts: INSERTS, tl, unit: UNIT10,
  show: {'No,': 'NOLE.', 'Mick,': 'MICK.', 'Mickey.': 'MICKY.', 'Canopus?': 'CANOPUS?', 'Canopus.': 'CANOPUS.', 'LEDs': 'LEDS', 'juice.': 'JUICE.'},
  hold, gloved: (t) => t >= T.gloves && t < SHOT.stuck.from - 0.2, place, stride, setLayer, front, over,
  shakes: [[T.bulbHit, 14], [T.thunk, 16]],
  iris: {shot: 'sip', who: 'hippie'},
  sfx: SFX,
};
export const Ep04: React.FC = () => <Episode ep={EP04} />;
export {T as EP04_T};
void COLOR;
