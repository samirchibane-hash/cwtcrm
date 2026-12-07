/**
 * Bulb Busters · internal Ep05 "Ice Cold" (public Ep. 05): a hotel fails inspection for E. coli at its floor-9
 * ice machine, and there's one machine on each of 15 floors. The selling point is the TIME and COST math of
 * keeping 15 lamp systems running versus 15 Canopus 4 GPM units (Samir 2026-12-06).
 *
 * v2 (Samir's notes 2026-12-06): Micky no longer counts 15 of everything: "Got fifteen traditional UV systems right
 * on the truck. Ordered 'em online." Nole comes off the elevator into the eyes-eyes STANDOFF ("Nole." / "Mick.",
 * Western sting, as in Ep. 01/02). E3 "Where's the rest of it?" / "That's all of it. It's a fully integrated
 * system." Nole jabs: "Ordered 'em online? How do you even know they work? Mine's an American-made LED UV system,
 * and I got the lab tests right here" (MADE IN USA tag + the efficacy card). The kid RUNS PAST and bumps Micky:
 * that's the fumble (bulb into the ice, A7 freeze), then she peeks in: "...I'm good." The GM runs the math and
 * confronts Micky: "So with yours, that's a hefty bill. Every single year." → "That's why we're going LED."
 * Natural pauses between speakers (bb MIN_TURN). Cut for length: B5, Micky's quartz routine, Nole's spec lines
 * (now HUD-only).
 *
 * NUMBERS: 15 bulbs × $100–150 (VS_LAMP_TALK) = $1,500–2,250 / yr; 15 changes × 45 min (Samir 2026-12-06) =
 * 11.25 h / yr ("11 hours"). The LED side shows NO dollar figure (no Light Engine price given): "no bulbs to
 * change", flow switch, 5–7 yr "or even longer" (4 GPM has the flow switch). American-made = BADGES "Made in USA";
 * lab tests = labValidated / EFFICACY.
 */
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useVideoConfig} from 'remotion';
import {COLOR} from '../brand';
import {Sparkles, f, type Line} from './kit';
import {GM, INSPECTOR, PJGIRL, MICKY, NOLE, POSES, sized, skeleton, type CharacterSpec, type HeldProp, type Key} from './rig/Puppet';
import {EfficacyCard, LowerThird} from './Ep01R';
import {Beads, CLIPBOARD, CardArt, Episode, HazardTag, KIT, KitBox, PhoneArt, Tag, Tube, atRate, hudActor, k, stagers, timeline, unitProp, HOLD_UNIT, type Actor, type Cue, type EpisodeDef, type ShotDef, type Unit} from './bb';
import WK2 from './wk2-lines.json';

const RATE = 1.22;
const LINES = atRate(WK2 as unknown as Record<string, Line>, RATE);
const SPEC = {nole: NOLE, micky: MICKY, gm: GM, insp: INSPECTOR, pjgirl: PJGIRL};
const {med, on} = stagers(SPEC);

export const UNIT4: Unit = {w: 380, h: 425, grip: [0.45, 0.96], src: 'product/c-uv200ps-4gpm.png', label: '◉ C-UV200PS · 4 GPM'};
const HUD_NOLE = hudActor(UNIT4);
const NOLE_MED = med('nole', 820, 0.85, 640);
const MICKY_MED = med('micky', 380, 1.0, 620);
const GM_MED = med('gm', 560, 1.2, 640);
const HALL = (fx: number) => ({set: 'hotel-hall', z: 1.3, fx, fy: 1150});
/** The standoff: an extreme close-up on a character's eyes. */
const EYES = (who: string, c: CharacterSpec, flip?: boolean) => {
  const a = {...med(who, 540, 1.0, 600), flip};
  return {set: 'hotel-hall', z: 3.4, fx: 540, fy: a.floor + (skeleton(c).headTop + c.head.eyes[0][1]) * sized(c, 1.0), actors: [a]};
};

// Set coords (hotel-ice): the open ice bin and the heap of ice inside it.
const BIN = {x: 445, top: 900, ice: 1010};
// hotel-behind: the water line at x≈420; the unit mounts on the wall beside it.
const MOUNT = {x: 640, bottom: 1330, w: 300};

let tl: ReturnType<typeof timeline>;
const word = (id: string, i: number) => tl.word(id, i);
const AT = (id: string) => tl.AT[id];

const SHOTS: ShotDef[] = [
  // Frame 1: the inspector at the open ice machine, report in hand.
  {id: 'open', stage: {set: 'hotel-ice', z: 1.15, fx: 560, fy: 1150, actors: [on('insp', 760, 1.0, 1900)]}, lines: [['i_i1', 0.1]], tail: 0.15, punch: {at: () => word('i_i1', 10) - 0.04, z: 1.18}},
  {id: 'gm', stage: {...HALL(560), actors: [GM_MED]}, lines: [['i_g1a', 0.05], ['i_g1b', 0.15], ['i_g1c', 0.2]], tail: 0.05, punch: {at: () => AT('i_g1b') - 0.04, z: 1.15, until: () => AT('i_g1c') - 0.04}},
  {id: 'ding', stage: {set: 'hotel-elevator', z: 1.0, fx: 540, fy: 960, actors: [on('nole', 560, 0.8, 1820)]}, lines: [], tail: 1.15},
  // The standoff: eyes, eyes (Western sting).
  {id: 'eyesM', stage: EYES('micky', MICKY), lines: [['i_cnole', 0.3]], tail: 0.15},
  {id: 'eyesN', stage: EYES('nole', NOLE), lines: [['i_nmick', 0.1]], tail: 0.2},
  // Micky turns back to the GM: he's already got fifteen of the old kind, ordered online.
  {id: 'fifteen', stage: {...HALL(380), actors: [med('micky', 330, 0.9, 620)]}, lines: [['i_conline', 0.1], ['i_conline2', 0.22]], tail: 0.05, punch: {at: () => AT('i_conline2') - 0.04, z: 1.15}},
  {id: 'reveal', stage: {...HALL(700), actors: [NOLE_MED]}, lines: [], tail: 0.55},
  // E3: squints, leans in, taps it.
  {id: 'rest', stage: {set: 'hotel-hall', z: 1.2, fx: 560, fy: 1150, actors: [on('micky', 250, 0.62, 1640), on('nole', 830, 0.62, 1640)]}, lines: [['i_c2', 0.15]], tail: 0.1},
  {id: 'all', stage: {...HALL(700), actors: [NOLE_MED]}, lines: [['i_n1', 0.05], ['i_ninteg', 0.25]], tail: 0.1, punch: {at: () => AT('i_ninteg') - 0.04, z: 1.12}},
  {id: 'gpm', stage: {set: 'hotel-hall', z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [['i_n2a', 0.15]], tail: 0.35, hud: [
    {text: 'Canopus LED UV-C', at: () => word('i_n2a', 0), anchor: [0.4, 0.15]},
    {text: '4 GPM', at: () => word('i_n2a', 3), anchor: [0.3, 0.6]},
    {text: 'Space-saving design', at: () => tl.end('i_n2a') + 0.1, anchor: [0.7, 0.85]},
  ]},
  // The jab: face-off two-shot, Micky's reaction, then Nole's single with the receipts.
  {id: 'jab', stage: {set: 'hotel-hall', z: 1.2, fx: 560, fy: 1150, actors: [on('micky', 250, 0.62, 1640), on('nole', 830, 0.62, 1640)]}, lines: [['i_jab1', 0.2], ['i_jab2', 0.3]], tail: 0.1},
  {id: 'gulp', stage: {...HALL(380), actors: [MICKY_MED]}, lines: [], tail: 0.6},
  {id: 'usa', stage: {...HALL(860), actors: [NOLE_MED]}, lines: [['i_jab3', 0.1], ['i_jab4', 0.22]], tail: 0.6},
  // The GM asks about upkeep BEFORE Micky gets into it (Samir 2026-12-06).
  {id: 'ask', stage: {...HALL(560), actors: [GM_MED]}, lines: [['i_g2', 0.06]], tail: 0.05},
  {id: 'brag', stage: {...HALL(380), actors: [MICKY_MED]}, lines: [['i_c3a', 0.06]], tail: 0.1},
  // The demo at the floor-9 machine: the kid runs past and bumps him... the bulb goes into the ice.
  {id: 'demo', stage: {set: 'hotel-ice', z: 1.1, fx: 540, fy: 1100, actors: [on('micky', 700, 0.86, 1880), on('pjgirl', 5000, 0.86, 1880, true)]}, lines: [['i_c3d', 0.15]], tail: 0.5},
  {id: 'bin', stage: {set: 'hotel-ice', z: 2.3, fx: BIN.x, fy: 990, actors: []}, lines: [], tail: 2.15},
  // She peeks into the bin, thinks better of it.
  {id: 'kid', stage: {set: 'hotel-ice', z: 1.15, fx: 560, fy: 1250, actors: [on('pjgirl', 720, 0.95, 1880)]}, lines: [['i_k1', 0.65]], tail: 0.4},
  {id: 'admit', stage: {...HALL(380), actors: [MICKY_MED]}, lines: [['i_c4', 0.1]], tail: 0.15, punch: {at: () => word('i_c4', 2) - 0.04, z: 1.18}},
  // The math: the GM runs it, the inspector finishes it.
  {id: 'math1', stage: {...HALL(560), actors: [GM_MED]}, lines: [['i_g3a', 0.1]], tail: 0.3},
  {id: 'math2', stage: {...HALL(560), actors: [med('gm', 560, 1.05, 700)]}, lines: [['i_g3c', 0.15]], tail: 0.4},
  // The GM confronts Micky: the hefty bill, every single year.
  {id: 'bill', stage: {set: 'hotel-hall', z: 1.2, fx: 560, fy: 1150, actors: [on('micky', 330, 0.62, 1640), on('gm', 770, 0.62, 1640)]}, lines: [['i_gbill', 0.1], ['i_gbill2', 0.25], ['i_c5', 0.1]], tail: 0.2, punch: {at: () => AT('i_gbill2') - 0.04, z: 1.12, until: () => AT('i_c5') - 0.04}},
  {id: 'mine', stage: {set: 'hotel-hall', z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [['i_n3a', 0.08], ['i_n3b', 0.15], ['i_n3d', 0.2], ['i_nlonger', 0.12]], tail: 0.1, hud: [
    {text: 'No lamp replacements', at: () => word('i_n3b', 0), anchor: [0.4, 0.2]},
    {text: 'Instant on/off flow switch', at: () => word('i_n3b', 3), anchor: [0.72, 0.45]},
    {text: '5–7 year LED Light Engine life', at: () => word('i_n3d', 3), anchor: [0.35, 0.75]},
    {text: 'Or longer, depending on usage', at: () => word('i_nlonger', 0), anchor: [0.6, 0.6]},
  ]},
  {id: 'today', stage: {...HALL(560), actors: [GM_MED]}, lines: [['i_gled', 0.1], ['i_gtoday', 0.18]], tail: 0.1, punch: {at: () => word('i_gtoday', 3) - 0.04, z: 1.2}},
  {id: 'install', stage: {set: 'hotel-behind', z: 1.15, fx: 560, fy: 1100, actors: []}, lines: [], tail: 1.15},
  {id: 'sip', stage: {set: 'hotel-ice', z: 1.25, fx: 560, fy: 1150, actors: [on('pjgirl', 640, 1.2, 1880)]}, lines: [['i_k2', 0.5]], tail: 0.5},
];
tl = timeline('Ep05', LINES, SHOTS, 0.28);
const {SHOT} = tl;

const T = {
  walk: SHOT.ding.from + 0.35,
  walkEnd: SHOT.ding.from + 1.2,
  reveal: SHOT.reveal.from + 0.15,
  tap: word('i_c2', 3),
  pull: word('i_c3d', 3) - 0.05, // "slides"
  slip: tl.end('i_c3d') - 0.05, // the kid clips his elbow on "like—"
  run: tl.end('i_c3d') - 0.05 - 0.5, // she enters at the left edge
  binHit: SHOT.bin.from + 0.32,
  freeze: SHOT.bin.from + 0.62,
  kidIn: SHOT.kid.from,
  kidTurn: tl.end('i_k1') + 0.2,
  usa: word('i_jab3', 2) - 0.05, // "American-made"
  lab: word('i_jab4', 4) - 0.05, // "lab tests"
  card2: word('i_jab4', 6), // "right here": the card
  gloves: SHOT.admit.from,
  tag1: tl.end('i_g3a') - 0.1,
  tag2: word('i_g3c', 5) - 0.05,
  tag3: word('i_g3c', 8) - 0.05,
  bill: word('i_gbill', 5) - 0.05, // "hefty BILL"
  install: SHOT.install.from + 0.2,
};
const FREEZE = 0.95;

// ── Acting ──────────────────────────────────────────────────────────────────────────────────

const KEYS: Record<string, Key[]> = {
  insp: [
    k(-1, {armR: {a: -10, e: -120, hand: 'grip'}, look: [-0.7, 0], brow: -0.5, mood: -0.3}),
    k(word('i_i1', 7) - 0.05, {armR: {a: 70, e: 40, hand: 'grip'}, lean: 3, brow: -0.9, browTilt: -0.5, mood: -0.7, head: -4}), // "tested POSITIVE"
    k(SHOT.open.to, {armR: {a: -10, e: -120, hand: 'grip'}, lean: 0, head: 0}),
  ],
  gm: [
    k(-1, {armL: {a: 40, e: 90, hand: 'open'}, armR: {a: 40, e: 90, hand: 'open'}, look: [0, 0], eyes: 'wide', brow: 0.9, browTilt: 1, mood: -0.7}),
    k(AT('i_g1b') - 0.05, {armL: {a: 150, e: 30, hand: 'open'}, armR: {a: 150, e: 30, hand: 'open'}, head: 4}), // "FIFTEEN machines"
    k(AT('i_g1c') - 0.05, {armL: POSES.idle.armL, armR: {a: 50, e: 40, hand: 'point'}, look: [-0.9, 0], eyes: 'open', brow: 0.4, browTilt: 0.3, mood: -0.1, head: -3}),
    k(AT('i_g2') - 0.05, {armR: {a: 30, e: 80, hand: 'open'}, armL: {a: 30, e: 80, hand: 'open'}, look: [-0.7, 0], eyes: 'open', brow: 0.6, browTilt: 0.5, mood: -0.2, head: 5}),
    // the math: counts on her fingers, then the total lands
    k(AT('i_g3a') - 0.05, {armR: {a: 40, e: 120, hand: 'point'}, armL: POSES.idle.armL, look: [0.3, -0.5], brow: 0.5, browTilt: 0.2, mood: 0, head: 6}),
    k(AT('i_g3c') - 0.05, {armL: {a: 40, e: 120, hand: 'point'}, armR: POSES.idle.armR, look: [-0.3, -0.5], eyes: 'open', brow: 0.6, browTilt: 0.5, mood: -0.4, head: 5}),
    // the confrontation: arms folded, then a hand out on "hefty bill", "every single year" flat
    k(SHOT.bill.from, {armL: {a: -25, e: -70, hand: 'mitt'}, armR: {a: -25, e: -70, hand: 'mitt'}, look: [-0.9, 0], eyes: 'open', brow: -0.6, browTilt: -0.4, mood: -0.4, head: -4}),
    k(T.bill, {armR: {a: 50, e: 40, hand: 'open'}, armL: POSES.idle.armL, brow: 0.7, browTilt: 0.6, head: 4}, 260),
    k(AT('i_gbill2') - 0.05, {armR: {a: 30, e: 100, hand: 'point'}, brow: -0.7, browTilt: -0.5, mood: -0.5, head: -2}),
    k(SHOT.today.from, {armL: POSES.idle.armL, armR: {a: 30, e: 100, hand: 'point'}, look: [0.5, 0], eyes: 'open', brow: 0.7, browTilt: 0, mood: 0.4, head: 4}),
    k(word('i_gled', 4) - 0.05, {armR: {a: 60, e: 40, hand: 'open'}, mood: 0.8, head: -3}), // "LED."
    k(word('i_gtoday', 3) - 0.05, {armR: {a: 90, e: 10, hand: 'point'}, head: -4, brow: 0.9, mood: 0.9}), // "Today."
  ],
  micky: [
    // the kit box on his hip, counting it off
    k(-1, {armR: {a: 25, e: 70, hand: 'grip'}, armL: {a: 40, e: 70, hand: 'open'}, look: [0.8, 0], brow: 0.5, mood: 0.9}),
    // the standoff: narrowed eyes
    k(SHOT.eyesM.from, {look: [0.9, 0], eyes: 'open', brow: -0.9, browTilt: -0.6, mood: -0.3, head: 0}),
    k(SHOT.fifteen.from, {armL: {a: 40, e: 70, hand: 'open'}, look: [0.8, 0], brow: 0.5, browTilt: 0, mood: 0.9}),
    k(AT('i_conline') - 0.05, {armL: {a: 60, e: 60, hand: 'thumb'}, head: -3, eyes: 'open'}), // thumb over his shoulder: the truck
    k(AT('i_conline2') - 0.05, {armL: {a: 30, e: 110, hand: 'thumb'}, head: 4, eyes: 'happy', mood: 1}), // proud of it
    // E3: squints at it, leans in, taps it
    k(SHOT.rest.from, {armR: POSES.idle.armR, armL: POSES.idle.armL, look: [0.9, 0.1], brow: -0.3, browTilt: -0.5, mood: 0.1, head: 6, lean: 6}),
    k(T.tap - 0.2, {armL: {a: 85, e: 20, hand: 'point'}}, 300),
    k(T.tap, {armL: {a: 80, e: 28, hand: 'point'}}, 400), k(T.tap + 0.15, {armL: {a: 85, e: 20, hand: 'point'}}, 400),
    k(SHOT.rest.to, {armL: POSES.idle.armL, lean: 0}),
    // the jab lands: he leans back, then the gulp single (eyes darting)
    k(AT('i_jab1') - 0.05, {look: [0.9, 0], brow: 0.6, browTilt: 0.5, mood: 0.2, head: 3}),
    k(AT('i_jab2') - 0.05, {lean: -4, eyes: 'wide', brow: 1, browTilt: 0.8, mood: -0.4}, 260),
    k(SHOT.gulp.from, {lean: 0, armL: {a: 20, e: 60, hand: 'open'}, look: [0.6, -0.2], eyes: 'wide', brow: 1, browTilt: 1, mood: -0.6, head: -6}),
    k(SHOT.gulp.from + 0.35, {look: [-0.6, -0.2], head: 4}, 160),
    k(SHOT.gulp.to, {armL: POSES.idle.armL, head: 0}),
    // the brag
    k(AT('i_c3a') - 0.05, {armL: {a: 60, e: 60, hand: 'point'}, armR: POSES.idle.armR, look: [0.8, 0], brow: 0.6, mood: 0.8, head: 4}),
    // the demo: sleeve in one hand, the bulb slides out... and squirts off
    k(SHOT.demo.from - 0.1, {armL: {a: 60, e: 70, hand: 'grip'}, armR: {a: 70, e: 70, hand: 'grip'}, look: [-0.6, -0.2], brow: 0.7, mood: 0.9, head: -4}),
    k(T.pull, {armR: {a: 100, e: 40, hand: 'grip'}}, 260),
    k(T.slip - 0.1, {look: [-0.5, 0.9], eyes: 'wide', brow: 1}, 120), // the kid at his knee
    k(T.slip, {armR: {a: 110, e: 10, hand: 'open'}, eyes: 'wide', brow: 1, browTilt: 0.7, look: [-0.7, -0.6], mood: -0.5, lean: -9}, 360),
    k(T.slip + 0.3, {armR: {a: 60, e: 40, hand: 'open'}, look: [-0.8, 0.5], browTilt: 1, mood: -0.9}, 260),
    // gloves on: flat admission
    k(AT('i_c4') - 0.06, {lean: 0, armL: POSES.idle.armL, armR: {a: 40, e: 60, hand: 'open'}, head: -6, look: [0.6, 0.3], eyes: 'open', brow: 0.6, browTilt: 1, mood: -0.8}),
    k(word('i_c4', 2) - 0.05, {armR: {a: 30, e: 100, hand: 'point'}, eyes: 'wide', brow: 1, browTilt: 0.6}),
    k(SHOT.bill.from, {armR: POSES.idle.armR, armL: POSES.idle.armL, look: [0.9, 0], eyes: 'open', brow: 0.6, browTilt: 0.6, mood: 0.1, head: 0}),
    k(T.bill, {brow: 0.9, browTilt: 1, mood: -0.5, head: -4}, 260),
    k(AT('i_c5') - 0.05, {look: [0.9, 0.3], eyes: 'open', brow: 0.7, browTilt: 1, mood: -0.7, head: -8, headY: 6}), // "Every year." sheepish
  ],
  nole: [
    k(-1, {look: [-0.9, 0]}),
    k(T.walkEnd, {look: [-0.9, 0], brow: 0.2, mood: 0.4}),
    k(SHOT.eyesN.from, {look: [-0.9, 0], brow: -0.7, browTilt: -0.4, mood: 0.2, head: 0}), // the standoff: dry
    k(SHOT.reveal.from, {brow: 0.2, browTilt: 0, mood: 0.4}),
    k(T.reveal, {...POSES.showOff, armL: HOLD_UNIT, look: [-0.5, -0.3], brow: 0.3, mood: 0.7}, 220),
    // unit down at his hip so it doesn't cover Micky
    k(SHOT.rest.from, {armL: {a: 22, e: 12, hand: 'grip'}, look: [-0.9, 0.2], brow: 0.5, browTilt: 0.2, mood: 0.6}),
    k(SHOT.all.from, {armL: HOLD_UNIT}),
    k(AT('i_n1') - 0.05, {armR: {a: 40, e: 55, hand: 'open'}, look: [-0.9, 0], brow: 0.7, mood: 0.9, head: 5}),
    k(AT('i_ninteg') - 0.05, {armR: {a: 30, e: 115, hand: 'thumb'}, head: -3, mood: 0.9}),
    k(SHOT.gpm.from, {armR: POSES.idle.armR, look: [-0.4, -0.2], brow: 0.3, head: 0, mood: 0.6}),
    // the jab: unit down at his hip in the two-shot, a point at Micky's truck, then the receipts
    k(SHOT.jab.from, {armL: {a: 22, e: 12, hand: 'grip'}, armR: POSES.idle.armR, look: [-0.9, 0], brow: 0.5, browTilt: -0.3, mood: 0.5, head: 3}),
    k(AT('i_jab2') - 0.05, {armR: {a: 50, e: 60, hand: 'point'}, brow: 0.8, head: -3}),
    k(SHOT.usa.from, {armL: HOLD_UNIT, armR: POSES.idle.armR, look: [-0.5, -0.2], brow: 0.5, browTilt: 0, mood: 0.8, head: 0}),
    k(T.usa, {armR: {a: 30, e: 115, hand: 'thumb'}, head: 4}, 260),
    k(T.lab, {armR: POSES.idle.armR, head: -2, brow: 0.8, mood: 1}, 260), // the efficacy card pops on "right here"
    k(SHOT.mine.from, {armR: POSES.idle.armR, look: [-0.4, -0.2], brow: 0.3, head: 0, mood: 0.6}),
    k(word('i_n3b', 0) - 0.05, {armR: {a: 60, e: 30, hand: 'open'}, head: -3, brow: 0.6}),
    k(word('i_n3d', 3) - 0.05, {armR: {a: 40, e: 110, hand: 'thumb'}, brow: 0.7, mood: 0.9, head: 3}),
    k(AT('i_nlonger') - 0.05, {armR: {a: 70, e: 30, hand: 'open'}, head: -4, brow: 0.9, mood: 1}),
  ],
  pjgirl: [
    // runs past with her empty ice bucket (clips Micky), later peeks into the bin, decides against it
    k(-1, {armL: {a: 30, e: 40, hand: 'grip'}, armR: {a: 40, e: 60, hand: 'open'}, look: [0.9, 0], brow: 0.5, mood: 1, eyes: 'happy'}),
    k(SHOT.kid.from, {armR: POSES.idle.armR, look: [-0.9, 0.4], eyes: 'wide', brow: 1, browTilt: 0.8, mood: -0.6, head: -4}),
    k(AT('i_k1') - 0.05, {look: [0, 0], eyes: 'open', brow: -0.8, browTilt: -0.2, mood: -0.5, head: -6}),
    // the payoff: scoop of ice, crunch
    k(SHOT.sip.from, {armL: {a: 30, e: 40, hand: 'grip'}, armR: {a: 110, e: 130, hand: 'grip'}, look: [0, -0.2], eyes: 'happy', brow: 0.3, browTilt: 0, mood: 1, head: 8}),
  ],
};

// ── Props ──────────────────────────────────────────────────────────────────────────────────

export const BucketArt: React.FC<{ice: boolean}> = ({ice}) => (
  <svg viewBox="0 0 60 60" width="100%" height="100%" style={{overflow: 'visible'}}>
    <path d="M 10 8 Q 30 -10 50 8" fill="none" stroke="#1B1B1B" strokeWidth="3" />
    {ice && [14, 24, 34, 44].map((x, i) => <rect key={x} x={x - 6} y={6 + (i % 2) * 3} width="12" height="11" rx="2" fill="#E8F7FF" stroke="#1B1B1B" strokeWidth="2" />)}
    <path d="M 6 12 L 54 12 L 48 56 L 12 56 Z" fill="#D0473A" stroke="#1B1B1B" strokeWidth="3" strokeLinejoin="round" />
    <path d="M 10 22 L 50 22" stroke="#FFFFFF" strokeOpacity="0.5" strokeWidth="3" />
  </svg>
);
export const IceArt: React.FC = () => (
  <svg viewBox="0 0 20 20" width="100%" height="100%"><rect x="2" y="2" width="16" height="16" rx="3" fill="#E8F7FF" stroke="#1B1B1B" strokeWidth="2" /></svg>
);

const hold = (who: string, t: number, g0: number): {L?: HeldProp; R?: HeldProp} | undefined => {
  if (who === 'insp') return {R: CLIPBOARD};
  if (who === 'micky') {
    if (t >= SHOT.fifteen.from && t < SHOT.fifteen.to) return {R: {node: <KitBox bulbs={3} />, w: 980, h: 1225, grip: [0.3, 0.86], upright: true, rot: 0}};
    if (t >= SHOT.demo.from - 0.1 && t < SHOT.demo.to) return {
      L: {src: KIT('sleeve'), w: 640, h: 321, grip: [0.5, 0.5], upright: true, rot: 40},
      R: t >= T.pull && t < T.slip ? {src: KIT('bulb'), w: 560, h: 280, grip: [0.45, 0.5], upright: true, rot: -40} : undefined,
    };
  }
  if (who === 'nole') {
    if (t >= T.reveal && t < SHOT.mine.to) return {L: unitProp(UNIT4, g0, T.reveal)};
  }
  if (who === 'pjgirl') {
    if ((t >= SHOT.kid.from && t < SHOT.kid.to) || (t >= SHOT.demo.from && t < SHOT.demo.to)) return {L: {node: <BucketArt ice={false} />, w: 260, h: 260, grip: [0.5, 0.05], upright: true}};
    if (t >= SHOT.sip.from) return {L: {node: <BucketArt ice />, w: 260, h: 260, grip: [0.5, 0.05], upright: true}, R: {node: <IceArt />, w: 70, h: 70, grip: [0.5, 0.5], upright: true}};
  }
  return undefined;
};

const place = (id: string, a: Actor, t: number): Partial<Actor> | undefined => {
  if (id === 'ding' && a.who === 'nole') {
    // revealed by the doors, then walks out of the car toward camera
    if (t < SHOT.ding.from + 0.3) return {x: 5000};
    const p = interpolate(t, [T.walk, T.walkEnd], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return {x: interpolate(p, [0, 1], [518, 640]), s: interpolate(p, [0, 1], [0.34, 0.8]), floor: interpolate(p, [0, 1], [1330, 1880])};
  }
  if (id === 'kid' && a.who === 'pjgirl') {
    if (t < T.kidTurn) return undefined; // standing at the bin
    return {x: interpolate(t, [T.kidTurn + 0.15, T.kidTurn + 0.9], [a.x, 1300], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => x * x}), flip: true};
  }
  // the kid sprints past left to right; she reaches Micky's knee (set x≈700) right as the bulb slips
  if (id === 'demo' && a.who === 'pjgirl') return {x: interpolate(t, [T.run, T.run + 0.85], [-200, 1350], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})};
  if (id === 'demo' && a.who === 'micky') {
    const d = t - (T.slip - 0.08);
    if (d > 0 && d < 0.35) return {x: a.x + Math.sin((d / 0.35) * Math.PI) * 40, floor: a.floor - Math.sin((d / 0.35) * Math.PI) * 30};
  }
  return undefined;
};
const stride = (id: string, a: Actor, t: number) => {
  if (id === 'ding' && a.who === 'nole' && t > T.walk && t < T.walkEnd) return (t - T.walk) * Math.PI * 4.4;
  if (id === 'kid' && a.who === 'pjgirl' && t > T.kidTurn + 0.15) return t * Math.PI * 5;
  if (id === 'demo' && a.who === 'pjgirl' && t > T.run) return t * Math.PI * 8;
  return undefined;
};

/** The elevator doors slide open over the plate's closed doors (hotel-elevator, set coords). */
const ElevatorDoors: React.FC<{t: number}> = ({t}) => {
  const o = interpolate(t, [SHOT.ding.from + 0.05, SHOT.ding.from + 0.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const L = 287, R = 750, top = 875, bot = 1328;
  const w = (R - L) / 2;
  return (
    <>
      <div style={{position: 'absolute', left: L, top, width: R - L, height: bot - top, background: 'linear-gradient(180deg,#F3E9CF,#D9CBA8)'}} />
      <div style={{position: 'absolute', left: L - w * o, top, width: w, height: bot - top, background: 'linear-gradient(90deg,#B9BEC4,#D6DADF)', borderRight: '4px solid #1B1B1B'}} />
      <div style={{position: 'absolute', left: L + w + w * o, top, width: w, height: bot - top, background: 'linear-gradient(90deg,#D6DADF,#B9BEC4)', borderLeft: '4px solid #1B1B1B'}} />
    </>
  );
};

const Installed: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  const s = spring({frame: Math.round((t - T.install) * fps), fps, config: {damping: 11, stiffness: 160}});
  const h = MOUNT.w * (1317 / 1177);
  return <Img src={staticFile(UNIT4.src)} style={{position: 'absolute', left: MOUNT.x - MOUNT.w / 2, top: MOUNT.bottom - h, width: MOUNT.w, height: h, transform: `scale(${t < T.install ? 0 : s})`, transformOrigin: '50% 100%'}} />;
};

const setLayer = (id: string, t: number) => {
  if (id === 'ding') return <ElevatorDoors t={t} />;
  if (id === 'install') return <Installed t={t} />;
  if (id === 'bin') return (
    <>
      {t < T.binHit
        ? <Tube n="bulb" x={BIN.x + 10} y={interpolate(t, [SHOT.bin.from, T.binHit], [560, BIN.ice], {easing: (x) => x * x})} w={150} rot={interpolate(t, [SHOT.bin.from, T.binHit], [-60, -12])} />
        : <Tube n="bulb-cracked" x={BIN.x + 10} y={BIN.ice} w={150} rot={-12} />}
      <Beads t={t - T.binHit} x={BIN.x} y={BIN.ice + 14} scale={0.9} id="hgI" />
    </>
  );
  return null;
};

const over = (id: string, t: number) => {
  if (id === 'ding') return <LowerThird at={1.0} />;
  if (id === 'bin') {
    const frozen = t >= T.freeze && t < T.freeze + FREEZE;
    return (
      <>
        {frozen && <AbsoluteFill style={{background: 'rgba(255,210,31,0.12)', boxShadow: 'inset 0 0 0 18px #1B1B1B'}} />}
        {t >= T.freeze && <HazardTag t={t} at={T.freeze} text="☣ MERCURY" x={540} y={1300} />}
      </>
    );
  }
  if (id === 'math1') return <Tag t={t} at={T.tag1} big="$1,500–2,250" small="IN BULBS, EVERY YEAR" bg={COLOR.orange} left={60} top={430} rot={-6} />;
  if (id === 'math2') return (
    <>
      <Tag t={t} at={0} big="$1,500–2,250" small="IN BULBS, EVERY YEAR" bg={COLOR.orange} left={60} top={430} rot={-6} />
      <Tag t={t} at={T.tag2} big="15 × 45 MIN" small="BULB CHANGES" bg={COLOR.orange} left={560} top={520} rot={5} />
      <Tag t={t} at={T.tag3} big="= 11+ HOURS" small="OF UPKEEP, EVERY YEAR" bg={COLOR.orange} left={260} top={700} rot={-3} />
    </>
  );
  if (id === 'usa') return (
    <>
      <Tag t={t} at={T.usa} big="MADE IN USA" small="AMERICAN-MADE LED UV" bg={COLOR.blue} left={60} top={430} rot={-5} />
      {t >= T.card2 && <EfficacyCard from={f(T.card2 - SHOT.usa.from)} />}
    </>
  );
  if (id === 'bill') return <Tag t={t} at={T.bill} big="$1,500–2,250" small="EVERY. SINGLE. YEAR." bg={COLOR.orange} left={300} top={420} rot={-4} />;

  if (id === 'install') return (
    <>
      <Sparkles x={(MOUNT.x - 560) * 1.15 + 540} y={(MOUNT.bottom - 170 - 1100) * 1.15 + 960} r={190} at={f(0.2) + 4} />
    </>
  );
  return null;
};

/** A7: the bin shot freezes on the mercury for FREEZE s (record scratch), then runs on. */
const freeze = (id: string, t: number) => (id === 'bin' && t >= T.freeze ? (t < T.freeze + FREEZE ? T.freeze : t - FREEZE) : t);

// ── Sound ──────────────────────────────────────────────────────────────────────────────────

const SFX: Cue[] = [
  {file: 'scribble', at: SHOT.open.from + 0.15, vol: 0.35, len: 1.0},
  {file: 'wk2/ding', at: SHOT.ding.from, vol: 0.7, len: 2.2},
  {file: 'standoff', at: SHOT.eyesM.from, vol: 0.6, len: 2.2},
  {file: 'pop', at: T.usa, vol: 0.45, len: 0.6},
  {file: 'whoosh-swish', at: T.lab, vol: 0.35, len: 0.45},
  {file: 'kaching', at: T.bill, vol: 0.55, len: 0.95},
  {file: 'whoosh-swish', at: T.run + 0.25, vol: 0.4, len: 0.45}, // the kid zips past
  {file: 'pop', at: T.reveal, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: T.reveal + 0.05, vol: 0.35, len: 1},
  {file: 'clink', at: T.tap, vol: 0.4, len: 0.5},
  {file: 'whoosh-swish', at: T.slip, vol: 0.45, len: 0.45},
  {file: 'crack', at: T.binHit, vol: 1, len: 1.2},
  {file: 'wk2/scratch', at: T.freeze, vol: 0.85, len: 0.6},
  {file: 'glove', at: T.gloves + 0.05, vol: 0.4, len: 0.8},
  {file: 'kaching', at: T.tag1, vol: 0.6, len: 0.95},
  {file: 'kaching', at: T.tag2, vol: 0.5, len: 0.95},
  {file: 'kaching', at: T.tag3, vol: 0.6, len: 0.95},
  {file: 'pop', at: T.install, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: T.install + 0.1, vol: 0.35, len: 1},
  {file: 'clink', at: SHOT.sip.from + 0.2, vol: 0.45, len: 0.5},
];
for (let n = 0; T.walk + (0.5 + n) / 4.4 < T.walkEnd; n++) SFX.push({file: n % 2 ? 'step2' : 'step', at: T.walk + (0.5 + n) / 4.4, vol: 0.45, len: 0.3});
for (let n = 0; n < 5; n++) SFX.push({file: n % 2 ? 'step2' : 'step', at: T.run + 0.05 + n * 0.14, vol: 0.32, len: 0.25}); // slippers
for (let n = 0; n < 4; n++) SFX.push({file: n % 2 ? 'step2' : 'step', at: T.kidTurn + 0.25 + n * 0.2, vol: 0.3, len: 0.3});

export const EP05: EpisodeDef = {
  name: 'Ep05', lines: LINES, rate: RATE, spec: SPEC, keys: KEYS, shots: SHOTS, tl, unit: UNIT4,
  show: {'No,': 'NOLE.', 'Mick,': 'MICK.', 'them': "'EM", 'online?': 'ONLINE?', 'LED.': 'LED.', 'Mercury.': 'MERCURY.', 'Canopus.': 'CANOPUS.', 'LEDs': 'LEDS', '15': 'FIFTEEN', 'Fifteen?': 'FIFTEEN?', '100,': '$100,', '150': '$150', '1,500': '$1,500', '2,250.': '$2,250.', '45': '45', '11': '11', 'coli.': 'COLI.', 'Floor': 'FLOOR'},
  hold, gloved: (t) => t >= T.gloves && t < SHOT.install.from, place, stride, setLayer, over, freeze,
  shakes: [[T.binHit, 12]],
  iris: {shot: 'sip', who: 'pjgirl'},
  sfx: SFX,
};
export const Ep05: React.FC = () => <Episode ep={EP05} />;
void sized;
