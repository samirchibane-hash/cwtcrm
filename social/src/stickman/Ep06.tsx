/**
 * Bulb Busters · internal Ep06 "Bedside Manner" (public Ep. 06): a hospital facilities manager upgrades every sink
 * on a patient floor after a Legionella scare across town. 2 GPM C-UV200P under the sinks (Samir 2026-12-06).
 *
 * Flow (switched from Ep04/05): opens on the PATIENT (wheelchair, leg in a cast) at a taped-off fountain; Micky gets
 * the floor first and hedges "...if they fit" (Samir: his long chambers often don't); Nole steps off the elevator
 * mid-pitch and Micky pitches LOUDER (E4); the same patient rolls through Micky's demo for the fountain and makes him
 * drop the bulb; the manager radios in a mercury spill, Micky gloved: "Happens all the time" (A8). HIGHLIGHT: the
 * manager asks about an actual outbreak, where hospitals flush the lines hot. Micky: lamps have temperature limits.
 * Nole: "That's why hospitals love these LED UVs. No matter how hot, flush away." Exit = B2 variant (Micky asks Nole
 * to connect him). Payoff: the patient finally drinks.
 *
 * CLAIMS: mercuryFree, compact, tempIndependent (HUD; Samir-approved spoken heat line VS_LAMP_TALK.hotWater + his own
 * wording, NO temperature figure anywhere), fastService, ledLife2gpm (2 GPM: NO flow switch, NO 5–7 yr, the LED is
 * never shown switching with the tap), EFFICACY.bacteria on the install card.
 */
import React from 'react';
import {AbsoluteFill, Img, interpolate, spring, staticFile, useVideoConfig} from 'remotion';
import {COLOR} from '../brand';
import {Sparkles, f, type Line} from './kit';
import {FM, MICKY, NOLE, PATIENT, POSES, sized, skeleton, type CharacterSpec, type HeldProp, type Key} from './rig/Puppet';
import {EfficacyCard, LowerThird} from './Ep01R';
import {Beads, Bobble, Episode, HazardTag, KIT, KitBox, Tag, Tube, atRate, hudActor, k, stagers, timeline, unitProp, HOLD_UNIT, type Actor, type Cue, type EpisodeDef, type ShotDef, type Stage, type Unit} from './bb';
import WK2 from './wk2-lines.json';

const RATE = 1.22;
const LINES = atRate(WK2 as unknown as Record<string, Line>, RATE);
const SPEC = {nole: NOLE, micky: MICKY, fm: FM, patient: PATIENT};
const {med, on} = stagers(SPEC);

export const UNIT2: Unit = {w: 330, h: 355, grip: [0.45, 0.96], src: 'product/c-uv200p-2gpm.png', label: '◉ C-UV200P · 2 GPM'};
const HUD_NOLE = hudActor(UNIT2);
const NOLE_MED = med('nole', 820, 0.85, 640);
const MICKY_MED = med('micky', 380, 1.0, 620);
const FM_MED = med('fm', 560, 1.15, 620);
const HALL = (fx: number): Omit<Stage, 'actors'> => ({set: 'hosp-hall', z: 1.3, fx, fy: 1150});
const FOUNT = {set: 'hosp-fountain', z: 1.0, fx: 540, fy: 960};
/** The standoff (every episode, Samir 2026-12-06): an extreme close-up on the eye line. */
const EYES = (who: string, c: CharacterSpec): Stage => {
  const a = med(who, 540, 1.0, 600);
  return {set: 'hosp-hall', z: 3.4, fx: 540, fy: a.floor + (skeleton(c).headTop + c.head.eyes[0][1]) * sized(c, 1.0), actors: [a]};
};

// hosp-elevator (set coords): the inner doors.
const LIFT = {L: 453, R: 870, top: 620, bot: 1326};
// hosp-fountain (set coords): the basin and its spout.
const BASIN = {L: 285, R: 675, top: 1005, bot: 1385, spout: [632, 965] as [number, number]};
// hosp-under: the unit mounts on the cabinet's back wall, left of the trap.
const MOUNT = {x: 360, bottom: 1085, w: 210};

let tl: ReturnType<typeof timeline>;
const word = (id: string, i: number) => tl.word(id, i);
const AT = (id: string) => tl.AT[id];

const SHOTS: ShotDef[] = [
  // Frame 1: the patient in her wheelchair beside the taped-off fountain.
  {id: 'open', stage: {...FOUNT, actors: [on('patient', 790, 0.85, 1800)]}, lines: [['h_p1', 0.1]], tail: 0.1, punch: {at: () => word('h_p1', 5) - 0.04, z: 1.15}},
  {id: 'fm', stage: {...HALL(560), actors: [FM_MED]}, lines: [['h_f1b', 0.05]], tail: 0.1},
  // DING: Micky backs out of the elevator with his kit box.
  {id: 'ding', stage: {set: 'hosp-elevator', z: 1.0, fx: 540, fy: 960, actors: [on('micky', 600, 0.8, 1860)]}, lines: [['h_c1a', 0.45]], tail: 0.1},
  {id: 'pitch', stage: {...HALL(380), actors: [med('micky', 330, 0.9, 620)]}, lines: [['h_c1b', 0.05], ['h_c1c', 0.3]], tail: 0.1, punch: {at: () => AT('h_c1c') - 0.04, z: 1.18}},
  // ~0:13 DING again: Nole steps off. The standoff: they both know they're here for the same job.
  {id: 'arrive', stage: {set: 'hosp-elevator', z: 1.0, fx: 540, fy: 960, actors: [on('nole', 560, 0.8, 1820)]}, lines: [], tail: 1.15},
  {id: 'eyesM', stage: EYES('micky', MICKY), lines: [['i_cnole', 0.3]], tail: 0.15},
  {id: 'eyesN', stage: EYES('nole', NOLE), lines: [['i_nmick', 0.1]], tail: 0.2},
  {id: 'reveal', stage: {...HALL(700), actors: [NOLE_MED]}, lines: [], tail: 0.55},
  {id: 'name', stage: {set: 'hosp-hall', z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [['h_n1', 0.1], ['h_n1b', 0.1]], tail: 0.05, hud: [
    {text: 'Canopus LED UV-C', at: () => word('h_n1', 0), anchor: [0.4, 0.15]},
    {text: '2 GPM · C-UV200P', at: () => word('h_n1', 4), anchor: [0.3, 0.6]},
    {text: 'Space-saving design', at: () => word('h_n1b', 0), anchor: [0.7, 0.85]},
  ]},
  {id: 'nomerc', stage: {set: 'hosp-hall', z: 1.2, fx: 560, fy: 1150, actors: [on('fm', 280, 0.62, 1640), on('nole', 830, 0.62, 1640)]}, lines: [['h_f5', 0.1], ['h_n2', 0.1]], tail: 0.1},
  // The demo: holding the bulb up... the patient rolls through for the fountain.
  {id: 'demo', stage: {set: 'hosp-hall', z: 1.1, fx: 560, fy: 1100, actors: [on('micky', 470, 0.82, 1860), on('patient', -600, 0.82, 1860)]}, lines: [['h_c5', 0.15], ['h_c5b', 0.08], ['h_p2', 0.05]], tail: 0.35},
  {id: 'floor', stage: {set: 'hosp-hall', z: 2.6, fx: 540, fy: 1700, actors: []}, lines: [], tail: 0.85},
  {id: 'radio', stage: {...HALL(560), actors: [FM_MED]}, lines: [['h_f6', 0.15]], tail: 0.1},
  {id: 'relax', stage: {...HALL(380), actors: [MICKY_MED]}, lines: [['h_c6', 0.1]], tail: 0.05},
  {id: 'alltime', stage: {...HALL(560), actors: [med('fm', 560, 1.3, 600)]}, lines: [['h_f7', 0.05]], tail: 0.15, punch: {at: () => AT('h_f7') - 0.04, z: 1.18}},
  // Upkeep, now that both systems are on the table.
  {id: 'ask', stage: {...HALL(560), actors: [FM_MED]}, lines: [['h_f3', 0.05]], tail: 0.05},
  {id: 'yearly', stage: {...HALL(380), actors: [MICKY_MED]}, lines: [['h_c3', 0.05], ['h_c3b', 0.12]], tail: 0.05},
  // THE HIGHLIGHT: an actual outbreak, flushing the lines hot.
  {id: 'outbreak', stage: {...HALL(560), actors: [FM_MED]}, lines: [['h_f8b', 0.1]], tail: 0.05},
  {id: 'hot', stage: {...HALL(560), z: 1.6, fy: 1000, actors: [FM_MED]}, lines: [['h_f8c', 0.05], ['h_f8d', 0.15]], tail: 0.1, punch: {at: () => word('h_f8c', 4) - 0.04, z: 1.1}},
  {id: 'limits', stage: {...HALL(380), actors: [MICKY_MED]}, lines: [['h_c7a', 0.15], ['h_c7b', 0.12], ['h_c7c', 0.15]], tail: 0.1},
  {id: 'love', stage: {set: 'hosp-hall', z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [['h_n3', 0.1], ['h_n3b', 0.15]], tail: 0.05, hud: [
    {text: 'Mercury-free LED UV-C', at: () => word('h_n3', 6), anchor: [0.4, 0.2]},
    {text: 'No temperature dependency', at: () => word('h_n3b', 0), anchor: [0.65, 0.6]},
  ]},
  {id: 'more', stage: {set: 'hosp-hall', z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [['h_n4a', 0.1], ['h_n4b', 0.1], ['h_n4c', 0.12]], tail: 0.05, hud: [
    {text: 'LED Light Engine: every 2 years', at: () => word('h_n4b', 3), anchor: [0.4, 0.3]},
    {text: 'External maintenance takes seconds', at: () => word('h_n4b', 6), anchor: [0.6, 0.65]},
  ]},
  {id: 'concede', stage: {...HALL(380), actors: [MICKY_MED]}, lines: [['h_c8a', 0.12], ['h_c8b', 0.15]], tail: 0.05},
  {id: 'order', stage: {...HALL(560), actors: [FM_MED]}, lines: [['h_f10', 0.1]], tail: 0.1, punch: {at: () => word('h_f10', 4) - 0.04, z: 1.15}},
  {id: 'install', stage: {set: 'hosp-under', z: 1.15, fx: 560, fy: 1000, actors: []}, lines: [], tail: 1.15},
  {id: 'sip', stage: {...FOUNT, z: 1.2, fy: 1080, actors: [on('patient', 880, 0.85, 1800)]}, lines: [['h_p5', 0.65]], tail: 0.6},
];
tl = timeline('Ep06', LINES, SHOTS, 0.28);
const {SHOT} = tl;

const T = {
  doors: SHOT.ding.from + 0.05,
  out: SHOT.ding.from + 0.35, // Micky backs out of the car
  outEnd: SHOT.ding.from + 1.1,
  ding2: SHOT.arrive.from,
  walk: SHOT.arrive.from + 0.35,
  walkEnd: SHOT.arrive.from + 1.15,
  reveal: SHOT.reveal.from + 0.15,
  merc: word('h_n2', 0) + 0.05,
  roll: AT('h_p2') - 0.55, // she rolls in from the left
  clip: tl.end('h_p2') + 0.05, // her cast leg clips his knee: the bulb flies
  hit: SHOT.floor.from + 0.28,
  gloves: SHOT.relax.from,
  limits: word('h_c7b', 2) - 0.05,
  install: SHOT.install.from + 0.2,
};

// ── Acting ──────────────────────────────────────────────────────────────────────────────────

const KEYS: Record<string, Key[]> = {
  patient: [
    // grumpy, arms folded in the chair
    k(-1, {armL: {a: -25, e: -70, hand: 'mitt'}, armR: {a: -25, e: -70, hand: 'mitt'}, look: [-0.5, 0], brow: -0.6, browTilt: -0.3, mood: -0.5, head: -4}),
    k(word('h_p1', 5) - 0.05, {armR: {a: 50, e: 60, hand: 'point'}, armL: {a: 20, e: 30, hand: 'open'}, look: [-0.9, 0], brow: 0.6, browTilt: 0.8, mood: -0.7, head: 5}), // "I'm parched"
    // the roll-through: both hands on the wheels, eyes on the fountain
    k(SHOT.demo.from, {armL: {a: 20, e: 25, hand: 'grip'}, armR: {a: 20, e: 25, hand: 'grip'}, look: [0.9, 0], brow: 0.8, browTilt: 0, mood: 0.2, head: -3}),
    k(AT('h_p2') - 0.05, {armR: {a: 130, e: 20, hand: 'open'}, eyes: 'wide', brow: 1, mood: 0.3, head: 4}), // "'Scuse me!"
    // the payoff: leans to the spout, sips
    k(SHOT.sip.from, {armL: POSES.idle.armL, armR: {a: 60, e: 40, hand: 'open'}, look: [-0.9, 0.3], eyes: 'open', brow: 0.4, mood: 0.6, head: -8, lean: -10}),
    k(SHOT.sip.from + 0.55, {eyes: 'happy', mood: 1, head: -12, lean: -14}, 260),
    k(AT('h_p5') - 0.05, {lean: -4, head: 2, look: [0, 0], eyes: 'happy', mood: 1, armR: POSES.idle.armR}),
  ],
  fm: [
    k(-1, {armL: POSES.idle.armL, armR: POSES.idle.armR, look: [0, 0], brow: 0.3, browTilt: 0.5, mood: -0.3}),
    k(AT('h_f1b') - 0.05, {armR: {a: 30, e: 120, hand: 'thumb'}, look: [0, 0], brow: 0.6, browTilt: 0.8, head: 4}), // "called a couple guys"
    k(SHOT.nomerc.from, {lean: 0, look: [0.9, 0], eyes: 'open', brow: 0.8, browTilt: 0, mood: 0.3, head: 4}),
    // the spill: radio up to his mouth, flat
    k(SHOT.radio.from, {armR: {a: 120, e: 140, hand: 'grip'}, look: [-0.3, 0.6], eyes: 'open', brow: -0.5, browTilt: 0.6, mood: -0.6, head: -4}),
    k(SHOT.alltime.from, {armR: {a: 60, e: 30, hand: 'open'}, armL: {a: 60, e: 30, hand: 'open'}, look: [-0.8, 0], eyes: 'wide', brow: 1, browTilt: 1, mood: -0.9, head: 6}),
    k(AT('h_f3') - 0.05, {armL: {a: -25, e: -70, hand: 'mitt'}, armR: {a: -25, e: -70, hand: 'mitt'}, look: [-0.8, 0], brow: 0.5, browTilt: 0.3, mood: -0.2, head: 3}),
    // THE HIGHLIGHT: serious
    k(SHOT.outbreak.from, {armL: POSES.idle.armL, armR: {a: 40, e: 90, hand: 'point'}, look: [-0.7, 0], eyes: 'open', brow: -0.4, browTilt: 0.4, mood: -0.3, head: 0}),
    k(word('h_f8c', 1) - 0.05, {armR: {a: 50, e: 60, hand: 'open'}, brow: 0.3, head: -4}),
    k(AT('h_f8d') - 0.05, {armR: {a: 30, e: 100, hand: 'point'}, look: [-0.9, 0], brow: 0.8, browTilt: 0.2, head: 5}),
    k(SHOT.order.from, {armR: {a: 90, e: 10, hand: 'point'}, look: [0.6, 0], eyes: 'open', brow: 0.7, mood: 0.9, head: -3}), // "every sink"
  ],
  micky: [
    // backing out of the elevator, kit box on his hip
    k(-1, {armR: {a: 25, e: 70, hand: 'grip'}, armL: {a: 140, e: 30, hand: 'open'}, look: [0.3, 0], eyes: 'happy', brow: 0.6, mood: 1}),
    k(SHOT.pitch.from, {armL: {a: 60, e: 60, hand: 'point'}, look: [0.8, 0], eyes: 'open', brow: 0.6, mood: 0.9, head: 4}),
    k(word('h_c1b', 6) - 0.05, {armL: {a: 110, e: 30, hand: 'open'}, head: 6}), // "every sink"
    k(AT('h_c1c') - 0.05, {armL: {a: 40, e: 80, hand: 'open'}, look: [0.3, -0.3], eyes: 'open', brow: 0.9, browTilt: 1, mood: 0.1, head: -6}), // "...if they fit"
    // the standoff: narrowed eyes
    k(SHOT.eyesM.from, {armL: POSES.idle.armL, armR: POSES.idle.armR, look: [0.9, 0], eyes: 'open', brow: -0.9, browTilt: -0.6, mood: -0.3, head: 0}),
    // the demo: bulb up in the right hand
    k(SHOT.demo.from - 0.1, {armR: {a: 130, e: 30, hand: 'grip'}, armL: {a: 40, e: 60, hand: 'open'}, look: [-0.3, -0.5], eyes: 'open', brow: 0.6, mood: 0.9, head: -4}),
    k(AT('h_p2') - 0.1, {look: [-0.9, 0.3], eyes: 'wide', brow: 1}, 160), // sees her coming
    k(T.clip, {armR: {a: 115, e: 10, hand: 'open'}, armL: {a: 100, e: 40, hand: 'open'}, eyes: 'wide', brow: 1, browTilt: 0.7, look: [0.4, -0.8], mood: -0.5, lean: 8}, 340),
    k(T.clip + 0.4, {armR: {a: 50, e: 30, hand: 'open'}, armL: {a: 45, e: 30, hand: 'open'}, look: [0.2, 0.85], browTilt: 1, mood: -0.9, lean: 2}, 260),
    // A8: already in yellow gloves, breezy
    k(SHOT.relax.from, {lean: 0, armL: {a: 40, e: 60, hand: 'open'}, armR: POSES.idle.armR, look: [0.7, 0], eyes: 'happy', brow: 0.4, browTilt: 0, mood: 0.7, head: 5}),
    k(SHOT.yearly.from, {armL: {a: 60, e: 60, hand: 'point'}, armR: POSES.idle.armR, look: [0.8, 0], eyes: 'open', brow: 0.6, browTilt: 0, mood: 0.8, head: -4}), // proud
    k(AT('h_c3b') - 0.05, {armL: {a: 30, e: 120, hand: 'thumb'}, head: 4}),
    // the heat question: winces
    k(AT('h_c7a') - 0.05, {armL: POSES.idle.armL, look: [0.4, -0.3], eyes: 'open', brow: 0.9, browTilt: 1, mood: -0.5, head: -6}),
    k(T.limits, {armL: {a: 40, e: 80, hand: 'open'}, head: 3, mood: -0.7}),
    k(AT('h_c7c') - 0.05, {look: [0.6, 0.4], brow: 1, browTilt: 1, mood: -0.9, head: -9, headY: 6}),
    // concedes, then turns to Nole on "Nole, can you connect me?"
    k(SHOT.concede.from, {headY: 0, armL: {a: 30, e: 90, hand: 'open'}, armR: {a: 30, e: 90, hand: 'open'}, look: [0.6, 0.2], eyes: 'open', brow: 0.6, browTilt: 1, mood: -0.3, head: -4}),
    k(AT('h_c8b') - 0.05, {armL: {a: 50, e: 50, hand: 'open'}, armR: POSES.idle.armR, look: [0.95, 0], eyes: 'happy', brow: 0.9, browTilt: 0.3, mood: 0.7, head: 6}),
  ],
  nole: [
    k(-1, {look: [-0.9, 0], brow: 0.2, mood: 0.4, armL: {a: 22, e: 12, hand: 'grip'}}),
    k(SHOT.eyesN.from, {look: [-0.9, 0], brow: -0.7, browTilt: -0.4, mood: 0.2, head: 0}), // the standoff: dry
    k(SHOT.reveal.from, {armL: {a: 22, e: 12, hand: 'grip'}, look: [-0.5, -0.3], brow: 0.3, mood: 0.7, head: 0}),
    k(T.reveal, {...POSES.showOff, armL: HOLD_UNIT, look: [-0.5, -0.3], brow: 0.3, mood: 0.7}, 220),
    k(SHOT.name.from, {armR: POSES.idle.armR, look: [-0.4, -0.2], brow: 0.3, head: 0, mood: 0.6}),
    k(word('h_n1b', 0) - 0.05, {armR: {a: 40, e: 110, hand: 'thumb'}, head: 4, brow: 0.6}),
    k(SHOT.nomerc.from, {armL: {a: 22, e: 12, hand: 'grip'}, armR: POSES.idle.armR, look: [-0.9, 0], brow: 0.5, mood: 0.7, head: 3}),
    k(AT('h_n2') - 0.05, {armR: {a: 50, e: 50, hand: 'open'}, head: -3, brow: 0.7, mood: 0.8}),
    k(SHOT.love.from, {armL: HOLD_UNIT, armR: POSES.idle.armR, look: [-0.4, -0.2], brow: 0.4, head: 0, mood: 0.8}),
    k(word('h_n3b', 0) - 0.05, {armR: {a: 70, e: 25, hand: 'open'}, head: -3, brow: 0.8, mood: 1}), // "no matter how hot"
    k(word('h_n3b', 4) - 0.05, {armR: {a: 30, e: 115, hand: 'thumb'}, head: 4, mood: 1}), // "flush away"
    k(SHOT.more.from, {armR: {a: 40, e: 55, hand: 'open'}, look: [-0.4, -0.2], brow: 0.6, head: 3}),
    k(word('h_n4b', 6) - 0.05, {armR: {a: 30, e: 100, hand: 'point'}, head: -3, brow: 0.5}),
    k(AT('h_n4c') - 0.05, {armR: {a: 30, e: 115, hand: 'thumb'}, wink: 1, mood: 1, head: 5}, 240),
    k(tl.end('h_n4c') + 0.1, {wink: 0}),
  ],
};

// ── Props ──────────────────────────────────────────────────────────────────────────────────

const RADIO: HeldProp = {src: 'stickman/props/wk2/radio.png', w: 95, h: 294, grip: [0.5, 0.65], upright: true, rot: 0};

const hold = (who: string, t: number, g0: number): {L?: HeldProp; R?: HeldProp} | undefined => {
  if (who === 'micky') {
    if (t < SHOT.pitch.to) return {R: {node: <KitBox />, w: 980, h: 1225, grip: [0.3, 0.86], upright: true, rot: 0}};
    if (t >= SHOT.demo.from - 0.1 && t < T.clip) return {R: {src: KIT('bulb'), w: 560, h: 280, grip: [0.45, 0.5], upright: true, rot: -30}};
  }
  if (who === 'nole') {
    if (t >= T.reveal && t < SHOT.more.to) return {L: unitProp(UNIT2, g0, T.reveal)};
  }
  if (who === 'fm' && t >= SHOT.radio.from && t < SHOT.radio.to) return {R: RADIO};
  return undefined;
};

/** The patient lives in a wheelchair: chair (backrest masked) + cast leg drawn over her legs, from her actor. */
const Chair: React.FC<{a: Actor; t: number; legOut?: 1 | -1}> = ({a, t, legOut = 1}) => {
  const leg = -skeleton(PATIENT).waist[1] * sized(PATIENT, a.s); // waist → sole, screen px
  const H = leg / 0.51, W = H * (702 / 825);
  const left = a.x - W / 2, top = a.floor - H * 0.98;
  const src = staticFile('stickman/props/wk2/wheelchair.png');
  const part = (clip: string) => <Img src={src} style={{position: 'absolute', left, top, width: W, height: H, clipPath: clip}} />;
  const cw = leg * 1.05; // the cast, knee → toes
  return (
    <>
      {part('polygon(0% 0%, 22% 0%, 22% 47%, 0% 47%)')}
      {part('polygon(78% 0%, 100% 0%, 100% 47%, 78% 47%)')}
      {part('polygon(0% 47%, 100% 47%, 100% 100%, 0% 100%)')}
      {/* the casted leg propped straight out on the raised leg rest */}
      <div style={{position: 'absolute', left: a.x, top: a.floor - H * 0.5, width: 0, height: 0, transform: `scaleX(${legOut})`}}>
        <Img src={staticFile('stickman/props/wk2/legcast.png')} style={{position: 'absolute', left: W * 0.12, top: -cw * 0.62, width: cw, transform: 'rotate(-90deg)', transformOrigin: '50% 50%'}} />
      </div>
    </>
  );
};

const place = (id: string, a: Actor, t: number): Partial<Actor> | undefined => {
  if (id === 'ding' && a.who === 'micky') {
    if (t < T.out - 0.05) return {x: 5000};
    const p = interpolate(t, [T.out, T.outEnd], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return {x: interpolate(p, [0, 1], [660, 600]), s: interpolate(p, [0, 1], [0.36, 0.8]), floor: interpolate(p, [0, 1], [1330, 1860])};
  }
  if (id === 'arrive' && a.who === 'nole') {
    if (t < T.walk - 0.05) return {x: 5000};
    const p = interpolate(t, [T.walk, T.walkEnd], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return {x: interpolate(p, [0, 1], [640, 560]), s: interpolate(p, [0, 1], [0.34, 0.8]), floor: interpolate(p, [0, 1], [1330, 1820])};
  }
  // she rolls in from the left, through his knee, out to the right (toward the fountain)
  if (id === 'demo' && a.who === 'patient') return {x: interpolate(t, [T.roll, T.clip, T.clip + 0.9], [-300, 380, 1500], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})};
  if (id === 'demo' && a.who === 'micky') {
    const d = t - (T.clip - 0.05);
    if (d > 0 && d < 0.4) return {x: a.x + Math.sin((d / 0.4) * Math.PI) * 50, floor: a.floor - Math.sin((d / 0.4) * Math.PI) * 60};
  }
  return undefined;
};
const stride = (id: string, a: Actor, t: number) => {
  if (id === 'ding' && a.who === 'micky' && t > T.out && t < T.outEnd) return (t - T.out) * Math.PI * 4.4;
  if (id === 'arrive' && a.who === 'nole' && t > T.walk && t < T.walkEnd) return (t - T.walk) * Math.PI * 4.4;
  return undefined;
};

/** The elevator doors slide open over the plate's closed doors. */
const LiftDoors: React.FC<{t: number; at: number}> = ({t, at}) => {
  const o = interpolate(t, [at, at + 0.35], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const w = (LIFT.R - LIFT.L) / 2;
  return (
    <>
      <div style={{position: 'absolute', left: LIFT.L, top: LIFT.top, width: LIFT.R - LIFT.L, height: LIFT.bot - LIFT.top, background: 'linear-gradient(180deg,#F1EEE4,#D7D2C2)'}} />
      <div style={{position: 'absolute', left: LIFT.L - w * o, top: LIFT.top, width: w, height: LIFT.bot - LIFT.top, background: 'linear-gradient(90deg,#B9BEC4,#D6DADF)', borderRight: '4px solid #1B1B1B'}} />
      <div style={{position: 'absolute', left: LIFT.L + w + w * o, top: LIFT.top, width: w, height: LIFT.bot - LIFT.top, background: 'linear-gradient(90deg,#D6DADF,#B9BEC4)', borderLeft: '4px solid #1B1B1B'}} />
    </>
  );
};

/** OUT OF ORDER: yellow tape X'd across the fountain (no lettering, AI text drifts). Gone after the install. */
const Taped: React.FC = () => {
  const cx = (BASIN.L + BASIN.R) / 2, cy = (BASIN.top + BASIN.bot) / 2;
  const len = Math.hypot(BASIN.R - BASIN.L, BASIN.bot - BASIN.top) * 1.05;
  const ang = Math.atan2(BASIN.bot - BASIN.top, BASIN.R - BASIN.L) * 57.3;
  const strip = (rot: number) => (
    <div style={{position: 'absolute', left: cx - len / 2, top: cy - 30, width: len, height: 60, transform: `rotate(${rot}deg)`, background: 'repeating-linear-gradient(45deg,#FFD21F 0 34px,#1B1B1B 34px 52px)', border: '4px solid #1B1B1B', boxShadow: '0 6px 0 rgba(0,0,0,0.2)'}} />
  );
  return <>{strip(ang)}{strip(-ang)}</>;
};

/** The fountain runs again: a little arc of water off the spout (set coords). */
const Stream: React.FC<{t: number}> = ({t}) => {
  const o = interpolate(t, [SHOT.sip.from + 0.25, SHOT.sip.from + 0.45], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const [x, y] = BASIN.spout;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
      <path d={`M ${x} ${y} Q ${x + 70} ${y - 90} ${x + 160 * o} ${y + 230 * o}`} fill="none" stroke="#9FD6F2" strokeWidth={14} strokeLinecap="round" opacity={o} />
      <path d={`M ${x} ${y} Q ${x + 70} ${y - 90} ${x + 160 * o} ${y + 230 * o}`} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={o * 0.8} />
    </svg>
  );
};

const Installed: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  const s = spring({frame: Math.round((t - T.install) * fps), fps, config: {damping: 11, stiffness: 160}});
  const h = MOUNT.w * (663 / 616);
  return <Img src={staticFile(UNIT2.src)} style={{position: 'absolute', left: MOUNT.x - MOUNT.w / 2, top: MOUNT.bottom - h, width: MOUNT.w, height: h, transform: `scale(${t < T.install ? 0 : s})`, transformOrigin: '50% 100%'}} />;
};

const setLayer = (id: string, t: number) => {
  if (id === 'ding') return <LiftDoors t={t} at={T.doors} />;
  if (id === 'arrive') return <LiftDoors t={t} at={T.ding2 + 0.05} />;
  if (id === 'open') return <Taped />;
  if (id === 'install') return <Installed t={t} />;
  if (id === 'sip') return <Stream t={t} />;
  return null;
};

const actorAt = (id: string, who: string, t: number): Actor => {
  const a = tl.STAGE[id].actors.find((x) => x.who === who)!;
  return {...a, ...place(id, a, t)};
};

const front = (id: string, t: number, hand: (who: string, side: 'L' | 'R', at?: number) => [number, number]) => {
  const chair = tl.STAGE[id]?.actors.some((a) => a.who === 'patient') ? <Chair a={actorAt(id, 'patient', t)} t={t} legOut={id === 'demo' ? 1 : -1} /> : null;
  if (id === 'demo') return (
    <>
      {chair}
      <Bobble at={T.clip} from={hand('micky', 'R', T.clip)} w={560 * sized(MICKY, 0.82)} t={t} up={260} dx={-140} />
    </>
  );
  if (id === 'floor') return (
    <>
      {t < T.hit
        ? <Tube n="bulb" x={560} y={interpolate(t, [SHOT.floor.from, T.hit], [-200, 1580], {easing: (x) => x * x})} w={520} rot={interpolate(t, [SHOT.floor.from, T.hit], [30, -3])} />
        : <Tube n="bulb-cracked" x={560} y={1580} w={520} rot={-3} />}
      <Beads t={t - T.hit} x={560} y={1650} scale={3} id="hgH" />
    </>
  );
  return chair;
};

const over = (id: string, t: number) => {
  if (id === 'arrive') return <LowerThird at={0.9} />;
  if (id === 'nomerc') return <Tag t={t} at={T.merc} big="MERCURY-FREE" small="NO GLASS BULB" bg={COLOR.blue} left={330} top={430} rot={-4} />;
  if (id === 'floor') return t >= T.hit + 0.35 ? <HazardTag t={t} at={T.hit + 0.35} text="☣ MERCURY" x={540} y={1250} /> : null;
  if (id === 'limits') return <HazardTag t={t} at={T.limits} text="⚠ TEMP LIMITS" x={560} y={470} />;
  if (id === 'install') return (
    <>
      <Sparkles x={(MOUNT.x - 560) * 1.15 + 540} y={(MOUNT.bottom - 120 - 1000) * 1.15 + 960} r={170} at={f(0.2) + 4} />
      <EfficacyCard from={f(0.2) + 12} />
    </>
  );
  return null;
};

// ── Sound ──────────────────────────────────────────────────────────────────────────────────

const SFX: Cue[] = [
  {file: 'wk2/ding', at: SHOT.ding.from, vol: 0.7, len: 2.2},
  {file: 'wk2/ding', at: T.ding2, vol: 0.6, len: 2.2},
  {file: 'standoff', at: SHOT.eyesM.from, vol: 0.6, len: 2.2},
  {file: 'pop', at: T.reveal, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: T.reveal + 0.05, vol: 0.35, len: 1},
  {file: 'pop', at: T.merc, vol: 0.45, len: 0.6},
  {file: 'whoosh-swish', at: T.roll + 0.2, vol: 0.45, len: 0.45},
  {file: 'whoosh-swish', at: T.clip, vol: 0.45, len: 0.45},
  {file: 'crack', at: T.hit, vol: 1, len: 1.2},
  {file: 'glove', at: T.gloves + 0.05, vol: 0.45, len: 0.8},
  {file: 'pop', at: T.limits, vol: 0.4, len: 0.6},
  {file: 'pop', at: T.install, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: T.install + 0.1, vol: 0.35, len: 1},
  {file: 'gulp', at: SHOT.sip.from + 0.6, vol: 0.6, len: 0.65},
];
for (let n = 0; T.walk + (0.5 + n) / 4.4 < T.walkEnd; n++) SFX.push({file: n % 2 ? 'step2' : 'step', at: T.walk + (0.5 + n) / 4.4, vol: 0.45, len: 0.3});
for (let n = 0; T.out + (0.5 + n) / 4.4 < T.outEnd; n++) SFX.push({file: n % 2 ? 'step2' : 'step', at: T.out + (0.5 + n) / 4.4, vol: 0.45, len: 0.3});

export const EP06: EpisodeDef = {
  name: 'Ep06', lines: LINES, rate: RATE, spec: SPEC, keys: KEYS, shots: SHOTS, tl, unit: UNIT2,
  show: {'No,': 'NOLE.', 'Mick,': 'MICK.', "Mickey's": "MICKY'S", 'Noel,': 'NOLE,', 'them': "'EM", 'four.': 'FOUR.', 'Canopus.': 'CANOPUS.', 'UVs.': 'UVS.', 'LED': 'LED', '45': '45', 'Excuse': "'SCUSE"},
  hold, gloved: (t) => t >= T.gloves && t < SHOT.install.from, place, stride, setLayer, front, over,
  shakes: [[T.hit, 12]],
  iris: {shot: 'sip', who: 'patient'},
  sfx: SFX,
};
export const Ep06: React.FC = () => <Episode ep={EP06} />;
void AbsoluteFill;
