/**
 * Stickman series — cutout puppet rig.
 *
 * Why: the first episodes were held plates with drawn mouths, and every plate redrew the
 * characters (proportions drifted shot to shot). A rigged character is drawn once and acts:
 * it breathes, blinks, looks, gestures on the words, and takes, in any set.
 *
 * Built like a South Park / Moho cutout: raster pieces from art (head with a BLANK face,
 * torso, hips, two legs; scripts/stickman/rig-parts.mjs → rig-cut.py) pegged at joints, and
 * everything that must bend or change drawn live in SVG — the stick arms (rubber-hose curve
 * through the elbow), mitten hands, eyes, brows, mouth. The format's arms are thin ink sticks,
 * which is exactly what makes them free to rig.
 *
 * Units: "rig units" = the head image's pixels. Origin = between the boot soles, y up is
 * negative. A Puppet is placed by its feet (x, y in frame px) and a scale.
 *
 * Poses are keyed on a timeline; each key springs from wherever the body is now (so keys can
 * land mid-move and the arm overshoots and settles: follow-through for free). An idle layer
 * (breath, weight sway, blinks) always runs underneath, so a held pose is never a still.
 */
import React from 'react';
import {Img, random, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CARTOON} from '../../brand';

// ── Character spec ──────────────────────────────────────────────────────────────────────────

export type Side = 'L' | 'R'; // viewer's left / right
type V2 = readonly [number, number];

export type CharacterSpec = {
  dir: string; // public/ path of the parts
  /** Height factor on top of the shot's scale, so the cast keeps its pecking order in any shot. */
  size?: number;
  skin: string;
  brow: string; // brow colour
  head: {w: number; h: number; neck: V2; eyes: [V2, V2]; eyeR: number; mouth: V2; mouthW: number; browY: number};
  torso: {w: number; h: number; scale: number; neck: V2; waist: V2; shoulders: [V2, V2]};
  trousers: {scale: number; beltX: number; soleY: number; beltTopY: number; hipsH: number; legTop: number; splitX: number; w: number; legW: [number, number]; legH: number; hips: [V2, V2]};
  arm: {upper: number; fore: number; width: number; hand: number};
  /** Drawn glasses (the inspector): frames around the rig's eyes, so they blink and look
   * under real lenses instead of being painted over by the eyes. */
  glasses?: {color: string};
};

/** Nole — the H2Overlords tech (character E, approved 2026-12-03). Measured from his parts. */
export const NOLE: CharacterSpec = {
  dir: 'stickman/cast/nole',
  skin: '#F8D2AA',
  brow: '#7A3E1C',
  head: {w: 780, h: 796, neck: [390, 690], eyes: [[292, 352], [488, 352]], eyeR: 80, mouth: [390, 566], mouthW: 150, browY: 250},
  torso: {w: 696, h: 632, scale: 0.72, neck: [346, 85], waist: [347, 600], shoulders: [[86, 300], [608, 300]]},
  trousers: {scale: 0.8, beltX: 170, soleY: 678, beltTopY: 20, hipsH: 170, legTop: 122, splitX: 190, w: 384, legW: [190, 194], legH: 562, hips: [[102, 40], [67, 40]]},
  arm: {upper: 255, fore: 238, width: 34, hand: 52},
};

/**
 * Micky — the rival mercury-lamp dealer (cast B, shaved: moustache only; approved 2026-12-03).
 * Lanky build, but Nole is ALWAYS a bit taller (Samir): `size` lands Micky at ~94% of Nole's
 * height at any shared scale. The mouth sits under the moustache tips.
 */
export const MICKY: CharacterSpec = {
  dir: 'stickman/cast/micky',
  size: 0.8,
  skin: '#FAD4A7',
  brow: '#8C8A84',
  head: {w: 868, h: 744, neck: [434, 700], eyes: [[329, 318], [539, 318]], eyeR: 76, mouth: [434, 648], mouthW: 140, browY: 212},
  torso: {w: 608, h: 660, scale: 0.8, neck: [303, 70], waist: [303, 640], shoulders: [[66, 300], [542, 300]]},
  trousers: {scale: 0.85, beltX: 253, soleY: 838, beltTopY: 18, hipsH: 187, legTop: 139, splitX: 258, w: 516, legW: [258, 258], legH: 705, hips: [[173, 40], [80, 40]]},
  arm: {upper: 272, fore: 252, width: 34, hand: 52},
};

/**
 * Mom and the kid — the Ep01 family, re-drawn as rigs from their original design (family.png).
 * Numbers from scripts/stickman/rig-measure.py, face points nudged by eye (Mom's ponytail made
 * her head box tall, so her mouth and neck are set from the chin, not the box).
 * Heights against Nole: Mom ~90%, the kid ~62%.
 */
export const MOM: CharacterSpec = {
  dir: 'stickman/cast/mom',
  size: 0.667,
  skin: '#F1DAB5',
  brow: '#6B4A2E',
  head: {w: 832, h: 1148, neck: [407, 765], eyes: [[284, 522], [530, 522]], eyeR: 95, mouth: [407, 690], mouthW: 165, browY: 388},
  torso: {w: 504, h: 748, scale: 0.85, neck: [249, 93], waist: [249, 694], shoulders: [[56, 413], [443, 414]]},
  trousers: {scale: 0.8, beltX: 240, soleY: 778, beltTopY: 7, hipsH: 123, legTop: 75, splitX: 242, w: 488, legW: [242, 246], legH: 709, hips: [[157, 40], [83, 40]]},
  arm: {upper: 250, fore: 232, width: 48, hand: 68},
};

export const KID: CharacterSpec = {
  dir: 'stickman/cast/kid',
  size: 0.51,
  skin: '#F1D8B4',
  brow: '#6B4A2E',
  head: {w: 848, h: 820, neck: [420, 735], eyes: [[290, 508], [550, 508]], eyeR: 100, mouth: [420, 665], mouthW: 170, browY: 372},
  torso: {w: 508, h: 692, scale: 0.95, neck: [253, 90], waist: [253, 641], shoulders: [[53, 391], [447, 392]]},
  trousers: {scale: 0.95, beltX: 210, soleY: 730, beltTopY: 6, hipsH: 412, legTop: 364, splitX: 210, w: 424, legW: [210, 214], legH: 372, hips: [[127, 40], [82, 40]]},
  arm: {upper: 262, fore: 240, width: 60, hand: 84},
};

/** The health inspector (Ep02, rigged 2026-12-04): grey bun, beige blazer, lanyard, glasses. */
export const INSPECTOR: CharacterSpec = {
  dir: 'stickman/cast/inspector',
  size: 0.84,
  skin: '#F7DCB9',
  brow: '#6E6E6E',
  head: {w: 772, h: 780, neck: [383, 677], eyes: [[259, 470], [507, 470]], eyeR: 88, mouth: [383, 612], mouthW: 150, browY: 392},
  torso: {w: 576, h: 680, scale: 0.75, neck: [286, 88], waist: [286, 629], shoulders: [[62, 438], [507, 441]]},
  trousers: {scale: 0.8, beltX: 166, soleY: 677, beltTopY: 1, hipsH: 60, legTop: 0, splitX: 168, w: 334, legW: [168, 166], legH: 683, hips: [[20, 40], [146, 40]]},
  arm: {upper: 255, fore: 238, width: 34, hand: 52},
  glasses: {color: '#1E1E22'},
};

/** Big Tony, the burger-joint manager (Ep02, rigged 2026-12-04): red visor, black moustache. */
export const TONY: CharacterSpec = {
  dir: 'stickman/cast/tony',
  size: 0.81,
  skin: '#F5DAB4',
  brow: '#1E1E22',
  head: {w: 896, h: 796, neck: [447, 691], eyes: [[312, 410], [582, 410]], eyeR: 92, mouth: [447, 662], mouthW: 175, browY: 318},
  torso: {w: 660, h: 772, scale: 0.75, neck: [327, 97], waist: [327, 714], shoulders: [[50, 435], [578, 435]]},
  trousers: {scale: 0.8, beltX: 298, soleY: 819, beltTopY: 1, hipsH: 60, legTop: 0, splitX: 299, w: 599, legW: [299, 300], legH: 825, hips: [[89, 40], [208, 40]]},
  arm: {upper: 255, fore: 238, width: 34, hand: 52},
};

/** Week of 2026-12-09 guests (rigged 2026-12-06). Ep. 04 farm: the hippie. */
export const HIPPIE: CharacterSpec = {
  dir: 'stickman/cast/hippie',
  size: 0.84,
  skin: '#F6DDB3',
  brow: '#5A3A22',
  head: {w: 796, h: 828, neck: [396, 717], eyes: [[312, 358], [480, 358]], eyeR: 70, mouth: [396, 590], mouthW: 104, browY: 271},
  torso: {w: 588, h: 700, scale: 0.75, neck: [290, 90], waist: [290, 648], shoulders: [[49, 393], [520, 395]]},
  trousers: {scale: 0.8, beltX: 199, soleY: 729, beltTopY: 1, hipsH: 60, legTop: 0, splitX: 199, w: 399, legW: [199, 200], legH: 735, hips: [[93, 40], [105, 40]]},
  arm: {upper: 255, fore: 238, width: 34, hand: 52},
};

/** Ice Cold: the hotel general manager. */
export const GM: CharacterSpec = {
  dir: 'stickman/cast/gm',
  size: 0.8,
  skin: '#E7C797',
  brow: '#3A2618',
  head: {w: 740, h: 664, neck: [366, 574], eyes: [[247, 376], [485, 376]], eyeR: 91, mouth: [366, 520], mouthW: 154, browY: 253},
  torso: {w: 576, h: 620, scale: 0.75, neck: [285, 78], waist: [285, 572], shoulders: [[40, 364], [509, 364]]},
  trousers: {scale: 0.8, beltX: 214, soleY: 706, beltTopY: 7, hipsH: 399, legTop: 351, splitX: 176, w: 432, legW: [176, 256], legH: 361, hips: [[115, 40], [136, 40]]},
  arm: {upper: 255, fore: 238, width: 34, hand: 52},
};

/** Bedside Manner: the hospital facilities manager (grey crew cut, moustache, radio on the belt). */
export const FM: CharacterSpec = {
  dir: 'stickman/cast/fm',
  size: 0.83,
  skin: '#F7DDB4',
  brow: '#5A3A22',
  head: {w: 844, h: 720, neck: [420, 624], eyes: [[283, 345], [557, 345]], eyeR: 92, mouth: [420, 605], mouthW: 140, browY: 225},
  torso: {w: 656, h: 760, scale: 0.75, neck: [325, 95], waist: [325, 706], shoulders: [[45, 419], [579, 421]]},
  trousers: {scale: 0.8, beltX: 259, soleY: 747, beltTopY: 1, hipsH: 60, legTop: 0, splitX: 240, w: 510, legW: [240, 270], legH: 753, hips: [[125, 40], [140, 40]]},
  arm: {upper: 255, fore: 238, width: 34, hand: 52},
};

/** Bedside Manner: the patient (silver curls, pink robe). Lives in a wheelchair prop drawn over her legs. */
export const PATIENT: CharacterSpec = {
  dir: 'stickman/cast/patient',
  size: 0.76,
  skin: '#F3DBB4',
  brow: '#5A3A22',
  head: {w: 768, h: 684, neck: [384, 593], eyes: [[277, 397], [491, 397]], eyeR: 81, mouth: [384, 560], mouthW: 130, browY: 300},
  torso: {w: 592, h: 740, scale: 0.75, neck: [292, 94], waist: [292, 687], shoulders: [[30, 441], [540, 441]]},
  trousers: {scale: 0.8, beltX: 213, soleY: 715, beltTopY: 1, hipsH: 60, legTop: 0, splitX: 170, w: 337, legW: [170, 167], legH: 721, hips: [[130, 40], [127, 40]]},
  arm: {upper: 255, fore: 238, width: 34, hand: 52},
};

/** Fresh Powder: the ski lodge owner (trapper hat, big beard). */
export const OWNER: CharacterSpec = {
  dir: 'stickman/cast/owner',
  size: 0.84,
  skin: '#F3DAB1',
  brow: '#4A3424',
  head: {w: 760, h: 836, neck: [381, 725], eyes: [[295, 400], [467, 400]], eyeR: 72, mouth: [381, 610], mouthW: 101, browY: 316},
  torso: {w: 788, h: 720, scale: 0.75, neck: [391, 90], waist: [391, 668], shoulders: [[65, 473], [704, 480]]},
  trousers: {scale: 0.8, beltX: 168, soleY: 702, beltTopY: 7, hipsH: 20, legTop: 0, splitX: 169, w: 338, legW: [169, 169], legH: 708, hips: [[83, 40], [85, 40]]},
  arm: {upper: 255, fore: 238, width: 34, hand: 52},
};

/** Ice Cold: the hotel guest kid (pajamas, slippers). Kids are cast per episode (Samir 2026-12-06). */
export const PJGIRL: CharacterSpec = {
  dir: 'stickman/cast/pjgirl',
  size: 0.5,
  skin: '#A0724F',
  brow: '#2A1A10',
  head: {w: 1008, h: 700, neck: [501, 608], eyes: [[399, 357], [603, 357]], eyeR: 82, mouth: [501, 490], mouthW: 133, browY: 251},
  torso: {w: 600, h: 512, scale: 0.85, neck: [298, 67], waist: [298, 473], shoulders: [[65, 279], [531, 281]]},
  trousers: {scale: 0.85, beltX: 243, soleY: 734, beltTopY: 7, hipsH: 201, legTop: 153, splitX: 231, w: 492, legW: [231, 261], legH: 587, hips: [[149, 40], [94, 40]]},
  arm: {upper: 262, fore: 240, width: 60, hand: 84},
};

/** Fresh Powder: the lodge owner's daughter (red pom-pom beanie, snowflake sweater). */
export const SKIGIRL: CharacterSpec = {
  dir: 'stickman/cast/skigirl',
  size: 0.56,
  skin: '#F6DBB3',
  brow: '#B88A3E',
  head: {w: 564, h: 884, neck: [279, 766], eyes: [[200, 455], [364, 455]], eyeR: 64, mouth: [282, 590], mouthW: 104, browY: 382},
  torso: {w: 584, h: 576, scale: 0.85, neck: [288, 75], waist: [288, 533], shoulders: [[51, 374], [526, 378]]},
  trousers: {scale: 0.85, beltX: 213, soleY: 682, beltTopY: 6, hipsH: 15, legTop: 0, splitX: 213, w: 426, legW: [213, 213], legH: 688, hips: [[86, 40], [127, 40]]},
  arm: {upper: 262, fore: 240, width: 60, hand: 84},
};

/** A shot's scale for this character, after its `size`. Use it for anything seated on the body. */
export const sized = (c: CharacterSpec, scale: number) => scale * (c.size ?? 1);

/** Where every joint sits in rig units (feet origin), derived from the spec. */
export const skeleton = (c: CharacterSpec) => {
  const B = c.trousers.scale;
  const T = c.torso.scale;
  const trousersTop = -c.trousers.soleY * B;
  const trousersLeft = -c.trousers.beltX * B;
  const waistY = trousersTop + c.trousers.beltTopY * B + 12; // shirt hem covers the belt's top edge
  const torsoTop = waistY - c.torso.waist[1] * T;
  const torsoLeft = -c.torso.neck[0] * T;
  const neck: V2 = [0, torsoTop + c.torso.neck[1] * T];
  const shoulder = (i: 0 | 1): V2 => [torsoLeft + c.torso.shoulders[i][0] * T, torsoTop + c.torso.shoulders[i][1] * T];
  return {B, T, trousersTop, trousersLeft, waist: [0, waistY] as V2, torsoTop, torsoLeft, neck, shoulders: [shoulder(0), shoulder(1)] as [V2, V2], headTop: neck[1] - c.head.neck[1]};
};

// ── Poses ───────────────────────────────────────────────────────────────────────────────────

export type Hand = 'mitt' | 'open' | 'point' | 'thumb' | 'grip';
export type Arm = {a: number; e: number; hand: Hand};
export type Pose = {
  lean: number; // torso tilt, deg (+ = clockwise)
  head: number; // head tilt, deg
  headY: number; // head bob, rig units (+ = down)
  armL: Arm;
  armR: Arm;
  legL: number;
  legR: number;
  brow: number; // −1 angry … 0 … 1 raised
  browTilt: number; // + = worried (inner ends up), − = cross
  look: V2; // pupils, −1…1
  eyes: 'open' | 'wide' | 'happy';
  wink: 0 | 1; // 1 = viewer-right eye shut
  mood: number; // resting mouth: −1 frown … 1 grin
};

/**
 * Arm angles: `a` is the upper arm from straight down, positive = out to that side and up
 * (90 = horizontal, 180 = straight up); `e` bends the forearm further the same way. Negative
 * swings across the body (hand to chin: a −15, e −120).
 */
const arm = (a: number, e: number, hand: Hand = 'mitt'): Arm => ({a, e, hand});

export const POSES = {
  idle: {lean: 0, head: 0, headY: 0, armL: arm(9, 6), armR: arm(9, 6), legL: 0, legR: 0, brow: 0, browTilt: 0, look: [0, 0], eyes: 'open', wink: 0, mood: 0.6},
  /** Palms-up "well…" — both forearms out, head cocked. */
  shrug: {armL: arm(28, 72, 'open'), armR: arm(28, 72, 'open'), head: 7, headY: 6, brow: 0.7, browTilt: 0.4, mood: 0.2},
  /** Waving something off with the back of the hand (viewer-right arm). */
  dismissWind: {armR: arm(-10, -95, 'open'), lean: -2, head: -5, brow: -0.2, mood: -0.3},
  dismiss: {armR: arm(70, 25, 'open'), lean: 2, head: 6, brow: -0.3, look: [0.6, 0], mood: -0.4},
  /** "Watch this" — one finger up beside the head. */
  fingerUp: {armR: arm(22, 128, 'point'), armL: arm(6, 4), lean: -1, head: -3, brow: 0.8, look: [0, 0], mood: 0.8},
  /** Holding a part up to show it (viewer-left hand, grip). */
  showOff: {armL: arm(38, 122, 'grip'), armR: arm(10, 8), lean: -2, head: -6, brow: 0.6, look: [-0.75, -0.25], mood: 0.7},
  /** Explaining to camera with the free hand, palm open. */
  explain: {armR: arm(30, 92, 'open'), head: 3, brow: 0.3, look: [0, 0], mood: 0.5},
  thumbsUp: {armR: arm(24, 118, 'thumb'), lean: 3, head: 5, headY: -4, brow: 0.9, look: [0, 0], wink: 1, mood: 1},
  /** A take's anticipation (crouch into it) and the take itself (pop back, eyes wide). */
  takeWind: {lean: 0, headY: 22, brow: -0.4, eyes: 'open', mood: 0},
  take: {lean: -3, headY: -16, brow: 1, eyes: 'wide', mood: 1},
} satisfies Record<string, Partial<Pose>>;

export type Key = {at: number; pose: Partial<Pose>; stiff?: number};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixArm = (a: Arm, b: Arm, t: number): Arm => ({a: lerp(a.a, b.a, t), e: lerp(a.e, b.e, t), hand: t > 0.35 ? b.hand : a.hand});
const mix = (p: Pose, q: Partial<Pose>, t: number): Pose => ({
  lean: lerp(p.lean, q.lean ?? p.lean, t),
  head: lerp(p.head, q.head ?? p.head, t),
  headY: lerp(p.headY, q.headY ?? p.headY, t),
  armL: q.armL ? mixArm(p.armL, q.armL, t) : p.armL,
  armR: q.armR ? mixArm(p.armR, q.armR, t) : p.armR,
  legL: lerp(p.legL, q.legL ?? p.legL, t),
  legR: lerp(p.legR, q.legR ?? p.legR, t),
  brow: lerp(p.brow, q.brow ?? p.brow, t),
  browTilt: lerp(p.browTilt, q.browTilt ?? p.browTilt, t),
  look: q.look ? [lerp(p.look[0], q.look[0], t), lerp(p.look[1], q.look[1], t)] : p.look,
  eyes: q.eyes && t > 0.3 ? q.eyes : p.eyes,
  wink: q.wink != null && t > 0.3 ? q.wink : p.wink,
  mood: lerp(p.mood, q.mood ?? p.mood, t),
});

/** The pose at frame `g`: every key so far, each springing from the body as it was. */
export const poseAt = (keys: Key[], g: number, fps: number): Pose => {
  let p = POSES.idle as Pose;
  for (const k of keys) {
    if (k.at > g) break;
    // Slightly underdamped: the arm overshoots a hair and settles (follow-through).
    const t = spring({frame: g - k.at, fps, config: {damping: 13, stiffness: k.stiff ?? 190, mass: 0.85}});
    p = mix(p, k.pose, t);
  }
  return p;
};

/**
 * The body at frame g: keyed pose + the idle layer (weight sway on the lean) and breath.
 * Shared by Puppet and anything seated on a hand, so a held product moves with the arm.
 */
export const bodyAt = (keys: Key[], g: number, fps: number) => {
  const p = poseAt(keys, g, fps);
  const t = g / fps;
  const breath = Math.sin((t * 2 * Math.PI) / 3.4);
  return {p: {...p, lean: p.lean + Math.sin((t * 2 * Math.PI) / 5.3) * 0.7}, breath, lift: 5 + breath * 5, t};
};

// ── Kinematics ──────────────────────────────────────────────────────────────────────────────

const RAD = Math.PI / 180;
const dir = (side: Side, deg: number): V2 => {
  const s = side === 'L' ? -1 : 1;
  return [s * Math.sin(deg * RAD), Math.cos(deg * RAD)];
};
const rot = (p: V2, about: V2, deg: number): V2 => {
  const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD);
  const x = p[0] - about[0], y = p[1] - about[1];
  return [about[0] + x * c - y * s, about[1] + x * s + y * c];
};

/** Shoulder, elbow, wrist in torso space (before the lean). `lift` = breath on the shoulders. */
const armJoints = (c: CharacterSpec, sk: ReturnType<typeof skeleton>, side: Side, a: Arm, lift: number) => {
  const S0 = sk.shoulders[side === 'L' ? 0 : 1];
  const S: V2 = [S0[0], S0[1] - lift];
  const d1 = dir(side, a.a);
  const E: V2 = [S[0] + d1[0] * c.arm.upper, S[1] + d1[1] * c.arm.upper];
  const d2 = dir(side, a.a + a.e);
  const W: V2 = [E[0] + d2[0] * c.arm.fore, E[1] + d2[1] * c.arm.fore];
  return {S, E, W, d2};
};

/** Where a hand is in rig units (with the lean): to seat a held product on it. */
export const handAt = (c: CharacterSpec, p: Pose, side: Side, lift = 0): {at: V2; angle: number} => {
  const sk = skeleton(c);
  const {W, d2} = armJoints(c, sk, side, side === 'L' ? p.armL : p.armR, lift);
  const grip: V2 = [W[0] + d2[0] * c.arm.hand * 0.7, W[1] + d2[1] * c.arm.hand * 0.7];
  return {at: rot(grip, sk.waist, p.lean), angle: Math.atan2(d2[1], d2[0]) / RAD + p.lean};
};

// ── Drawing ─────────────────────────────────────────────────────────────────────────────────

const INK = CARTOON.ink;
const SVG0: React.CSSProperties = {position: 'absolute', left: 0, top: 0, overflow: 'visible'};

const HandShape: React.FC<{at: V2; d: V2; shape: Hand; r: number; side: Side; fill?: string}> = ({at, d, shape, r, side, fill = INK}) => {
  const ang = Math.atan2(d[1], d[0]) / RAD;
  const c: V2 = [at[0] + d[0] * r * 0.7, at[1] + d[1] * r * 0.7];
  const out = side === 'L' ? -1 : 1; // thumb side faces outward
  if (shape === 'point' || shape === 'thumb' || shape === 'grip') {
    const fist = <circle cx={c[0]} cy={c[1]} r={r * 0.82} fill={fill} stroke={INK} strokeWidth={fill === INK ? 0 : 6} />;
    if (shape === 'grip') return fist;
    // finger along the forearm; thumb straight up in screen space
    const fd: V2 = shape === 'point' ? d : [0, -1];
    const base: V2 = [c[0] + fd[0] * r * 0.5, c[1] + fd[1] * r * 0.5];
    const tip: V2 = [c[0] + fd[0] * r * 1.75, c[1] + fd[1] * r * 1.75];
    return (
      <>
        {fist}
        <line x1={base[0]} y1={base[1]} x2={tip[0]} y2={tip[1]} stroke={fill} strokeWidth={r * 0.52} strokeLinecap="round" />
      </>
    );
  }
  const big = shape === 'open' ? 1.12 : 1;
  return (
    <g transform={`rotate(${ang - 90} ${c[0]} ${c[1]})`}>
      <ellipse cx={c[0]} cy={c[1] + r * 0.12} rx={r * 0.88 * big} ry={r * 1.08 * big} fill={fill} stroke={INK} strokeWidth={fill === INK ? 0 : 6} />
      {/* thumb nub, set off the mitten so the hand reads as a hand */}
      <ellipse cx={c[0] + out * -r * 0.82} cy={c[1] - r * 0.25} rx={r * 0.32} ry={r * 0.55} transform={`rotate(${out * 28} ${c[0] + out * -r * 0.82} ${c[1] - r * 0.25})`} fill={fill} stroke={INK} strokeWidth={fill === INK ? 0 : 6} />
    </g>
  );
};

const ArmShape: React.FC<{c: CharacterSpec; j: ReturnType<typeof armJoints>; hand: Hand; side: Side; fill?: string}> = ({c, j, hand, side, fill}) => {
  const {S, E, W, d2} = j;
  return (
    <>
      {/* Q through the elbow: a soft rubber-hose bend, never a hard kink */}
      <path d={`M ${S[0]} ${S[1]} Q ${E[0]} ${E[1]} ${W[0]} ${W[1]}`} fill="none" stroke={INK} strokeWidth={c.arm.width} strokeLinecap="round" />
      <HandShape at={W} d={d2} shape={hand} r={c.arm.hand} side={side} fill={fill} />
    </>
  );
};

/** One eye: white, pupil, top lid (blink), happy arc, wide. In head-image px. */
const Eye: React.FC<{cx: number; cy: number; r: number; look: V2; lid: number; kind: Pose['eyes']; skin: string; id: string}> = ({cx, cy, r, look, lid, kind, skin, id}) => {
  const R = kind === 'wide' ? r * 1.1 : r;
  const pr = kind === 'wide' ? r * 0.22 : r * 0.28;
  const sw = 9;
  if (kind === 'happy' || lid > 0.92) {
    // closed / happy: an arc (happy bows up, a blink sags)
    const k = kind === 'happy' ? -0.55 : 0.35;
    return <path d={`M ${cx - R * 0.8} ${cy} Q ${cx} ${cy + R * k * 1.6} ${cx + R * 0.8} ${cy}`} fill="none" stroke={INK} strokeWidth={sw * 1.2} strokeLinecap="round" />;
  }
  const lidY = cy - R + 2 * R * lid;
  return (
    <>
      <defs>
        <clipPath id={id}><circle cx={cx} cy={cy} r={R} /></clipPath>
      </defs>
      <circle cx={cx} cy={cy} r={R} fill="#FFFFFF" />
      <circle cx={cx + look[0] * R * 0.42} cy={cy + look[1] * R * 0.38} r={pr} fill={INK} />
      {lid > 0.02 && (
        <g clipPath={`url(#${id})`}>
          <rect x={cx - R} y={cy - R - 2} width={2 * R} height={lidY - (cy - R) + 2} fill={skin} />
          <line x1={cx - R} y1={lidY} x2={cx + R} y2={lidY} stroke={INK} strokeWidth={sw} />
        </g>
      )}
      <circle cx={cx} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={sw} />
    </>
  );
};

/** Mouth on the beard: closed = a curve bent by mood; open = D-mouth, teeth, tongue. */
const MouthShape: React.FC<{x: number; y: number; w: number; open: number; mood: number; id: string; gasp?: boolean}> = ({x, y, w, open, mood, id, gasp}) => {
  const sw = 9;
  if (gasp && open > 0) {
    // Horror "O": taller than wide, upper teeth showing, tongue low. Covers and takes only.
    const rx = w * 0.26, ry = w * (0.22 + open * 0.06);
    return (
      <>
        <defs><clipPath id={id}><ellipse cx={x} cy={y + ry * 0.3} rx={rx} ry={ry} /></clipPath></defs>
        <ellipse cx={x} cy={y + ry * 0.3} rx={rx} ry={ry} fill={CARTOON.mouth} />
        <g clipPath={`url(#${id})`}>
          <rect x={x - rx} y={y + ry * 0.3 - ry} width={rx * 2} height={ry * 0.32} fill="#FFFFFF" />
          <ellipse cx={x} cy={y + ry * 1.15} rx={rx * 0.75} ry={ry * 0.45} fill={CARTOON.tongue} />
        </g>
        <ellipse cx={x} cy={y + ry * 0.3} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={sw} />
      </>
    );
  }
  if (open <= 0) {
    const bend = mood * w * 0.24;
    return <path d={`M ${x - w * 0.4} ${y - bend * 0.35} Q ${x} ${y + bend} ${x + w * 0.4} ${y - bend * 0.35}`} fill="none" stroke={INK} strokeWidth={sw} strokeLinecap="round" />;
  }
  const rx = w * 0.42 * (0.8 + open * 0.07);
  const ry = w * (0.1 + open * 0.12);
  const top = y - ry * 0.45;
  const d = `M ${x - rx} ${top} Q ${x} ${top - ry * 0.2} ${x + rx} ${top} Q ${x + rx * 0.95} ${y + ry} ${x} ${y + ry} Q ${x - rx * 0.95} ${y + ry} ${x - rx} ${top} Z`;
  return (
    <>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={d} fill={CARTOON.mouth} />
      <g clipPath={`url(#${id})`}>
        <rect x={x - rx} y={top - ry} width={rx * 2} height={ry * 0.75} fill="#FFFFFF" />
        <ellipse cx={x} cy={y + ry * 0.95} rx={rx * 0.6} ry={ry * 0.55} fill={CARTOON.tongue} />
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    </>
  );
};

const Brow: React.FC<{cx: number; y: number; side: Side; raise: number; tilt: number; color: string}> = ({cx, y, side, raise, tilt, color}) => {
  const inner = side === 'L' ? 1 : -1; // inner end points to the face centre
  const yy = y - raise * 34;
  const yi = yy - tilt * 22 * 1 + (raise < 0 ? -raise * 14 : 0);
  const yo = yy + tilt * 10;
  const xi = cx + inner * 52, xo = cx - inner * 52;
  return <path d={`M ${xo} ${yo} Q ${cx} ${Math.min(yo, yi) - 12} ${xi} ${yi}`} fill="none" stroke={color} strokeWidth={20} strokeLinecap="round" />;
};

/** Auto blinks: every 2.2–4.2 s (seeded, deterministic), 5 frames, plus any forced ones. */
const blinkAt = (g: number, seed: string, extra: number[] = []) => {
  const curve = [0.55, 1, 1, 0.5, 0.15];
  for (const b of extra) if (g >= b && g < b + 5) return curve[g - b];
  let t = Math.round(20 + random(seed) * 40);
  for (let i = 0; t <= g; i++) {
    if (g < t + 5) return curve[g - t];
    t += Math.round(66 + random(`${seed}-${i}`) * 60);
  }
  return 0;
};

/**
 * A prop held in one hand, parented inside the rig (lesson 2026-12-03: props drawn in a
 * separate layer drift off the hand). It is drawn under the arm, so the fist closes over it.
 * `grip` is the point of the image (0–1 fractions) that sits in the fist; `upright` keeps it
 * vertical on screen whatever the arm does (a unit held up to show); otherwise it turns with
 * the forearm, `rot` added either way. Images are un-mirrored on a flipped puppet (labels).
 */
export type HeldProp = {src?: string; node?: React.ReactNode; w: number; h: number; grip: V2; rot?: number; upright?: boolean; behind?: boolean};

const HeldShape: React.FC<{c: CharacterSpec; j: {W: V2; d2: V2}; prop: HeldProp; lean: number; flip?: boolean}> = ({c, j, prop, lean, flip}) => {
  const at: V2 = [j.W[0] + j.d2[0] * c.arm.hand * 0.7, j.W[1] + j.d2[1] * c.arm.hand * 0.7];
  const along = Math.atan2(j.d2[1], j.d2[0]) / RAD - 90; // 0 when the forearm hangs straight down
  const deg = (prop.upright ? -lean : along) + (prop.rot ?? 0);
  const gx = prop.grip[0] * prop.w, gy = prop.grip[1] * prop.h;
  return (
    <div style={{position: 'absolute', left: at[0] - gx, top: at[1] - gy, width: prop.w, height: prop.h, transform: `rotate(${deg}deg)${flip ? ' scaleX(-1)' : ''}`, transformOrigin: `${gx}px ${gy}px`}}>
      {prop.src ? <Img src={staticFile(prop.src)} style={{width: '100%', height: '100%'}} /> : prop.node}
    </div>
  );
};

export const Puppet: React.FC<{
  c: CharacterSpec;
  x: number;
  y: number;
  scale: number;
  keys: Key[];
  /** mouth openness at global frame g: −1 silent, 0 closed between words, 1–3 open */
  talk?: (g: number) => number;
  /** global frame of this sequence's frame 0 */
  from?: number;
  blinks?: number[];
  seed?: string;
  flip?: boolean;
  /** Glove colour for the hands (Micky's yellow cleanup gloves). */
  hands?: string;
  /** Walking: the stride phase in radians (legs swing, body bobs, arms counter-swing). */
  stride?: number;
  /** Props in the hands, in rig units (head-image px). */
  hold?: {L?: HeldProp; R?: HeldProp};
  /** Open mouth drawn as a horror "O" instead of the talking D (covers, takes). */
  gasp?: boolean;
}> = ({c, x, y, scale: shotScale, keys, talk, from = 0, blinks, seed = 'p', flip, hands, stride, hold, gasp}) => {
  const scale = sized(c, shotScale);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const g = frame + from;
  const sk = skeleton(c);
  // Idle layer: breath (3.4 s), weight sway (5.3 s), a slow head drift. Never a still frame.
  const {p, breath, lift, t} = bodyAt(keys, g, fps);
  const lean = p.lean;
  const open = talk ? talk(g) : -1;
  const talking = open >= 0;
  // Talking: the head works with the words — small nods, not a metronome.
  const nod = talking ? Math.sin(t * 7.1) * 1.4 + Math.sin(t * 3.3) * 0.8 : 0;
  const headDeg = p.head + Math.sin(t * 2 * Math.PI / 4.1) * 0.8 + nod;
  const headY = p.headY + breath * -3 + (talking ? Math.max(0, open) * 1.5 : 0);
  const lid = blinkAt(g, seed, blinks);

  const B = sk.B, T = sk.T;
  const tr = c.trousers;
  const walking = stride != null;
  const sw = walking ? Math.sin(stride) : 0;
  const bob = walking ? -Math.abs(Math.cos(stride)) * 14 : 0;
  const jL = armJoints(c, sk, 'L', walking ? {...p.armL, a: p.armL.a + sw * 12} : p.armL, lift);
  const jR = armJoints(c, sk, 'R', walking ? {...p.armR, a: p.armR.a - sw * 12} : p.armR, lift);
  const [eL, eR] = c.head.eyes;
  const brows = p.brow + (talking ? Math.max(0, open - 1) * 0.12 : 0);

  const leg = (i: 0 | 1, deg: number) => {
    const left = sk.trousersLeft + (i === 0 ? 0 : tr.splitX) * B;
    const top = sk.trousersTop + tr.legTop * B;
    const piv = tr.hips[i];
    return (
      <div key={i} style={{position: 'absolute', left, top, width: tr.legW[i] * B, height: tr.legH * B, transform: `rotate(${deg}deg)`, transformOrigin: `${piv[0] * B}px ${piv[1] * B}px`}}>
        <Img src={staticFile(`${c.dir}/leg${i === 0 ? 'L' : 'R'}.png`)} style={{width: '100%', height: '100%'}} />
      </div>
    );
  };

  return (
    <div style={{position: 'absolute', left: x, top: y + bob * scale, transform: `scale(${flip ? -scale : scale}, ${scale})`, transformOrigin: '0 0'}}>
      {/* contact shadow: sells the feet on the floor of any set */}
      <div style={{position: 'absolute', left: -230, top: -26, width: 460, height: 52, borderRadius: '50%', background: 'rgba(60,40,20,0.18)'}} />
      {leg(0, p.legL + sw * 16)}
      {leg(1, p.legR - sw * 16)}
      <Img src={staticFile(`${c.dir}/hips.png`)} style={{position: 'absolute', left: sk.trousersLeft, top: sk.trousersTop, width: tr.w * B, height: tr.hipsH * B}} />
      {/* torso group: leans about the waist */}
      <div style={{position: 'absolute', left: 0, top: 0, transform: `rotate(${lean}deg)`, transformOrigin: `${sk.waist[0]}px ${sk.waist[1]}px`}}>
        {hold?.L?.behind && <HeldShape c={c} j={jL} prop={hold.L} lean={lean} flip={flip} />}
        {hold?.R?.behind && <HeldShape c={c} j={jR} prop={hold.R} lean={lean} flip={flip} />}
        {/* breath: the shirt swells a touch from the waist */}
        <div style={{position: 'absolute', left: sk.torsoLeft, top: sk.torsoTop, width: c.torso.w * T, height: c.torso.h * T, transform: `scaleY(${1 + breath * 0.012})`, transformOrigin: `50% ${c.torso.waist[1] * T}px`}}>
          <Img src={staticFile(`${c.dir}/torso.png`)} style={{width: '100%', height: '100%'}} />
        </div>
        {/* head group: tilts about the neck */}
        <div style={{position: 'absolute', left: -c.head.neck[0], top: sk.headTop + headY, width: c.head.w, height: c.head.h, transform: `rotate(${headDeg}deg)`, transformOrigin: `${c.head.neck[0]}px ${c.head.neck[1]}px`}}>
          <Img src={staticFile(`${c.dir}/head.png`)} style={{width: '100%', height: '100%'}} />
          <svg style={SVG0} width={1} height={1}>
            <Eye id={`${seed}eL`} cx={eL[0]} cy={eL[1]} r={c.head.eyeR} look={p.look} lid={lid} kind={p.eyes} skin={c.skin} />
            <Eye id={`${seed}eR`} cx={eR[0]} cy={eR[1]} r={c.head.eyeR} look={p.look} lid={Math.max(lid, p.wink)} kind={p.eyes} skin={c.skin} />
            <Brow cx={eL[0]} y={c.head.browY} side="L" raise={brows} tilt={p.browTilt} color={c.brow} />
            <Brow cx={eR[0]} y={c.head.browY - p.wink * 10} side="R" raise={brows - p.wink * 0.5} tilt={p.browTilt} color={c.brow} />
            {c.glasses && (
              <g fill="none" stroke={c.glasses.color} strokeWidth={14} strokeLinejoin="round">
                <rect x={eL[0] - c.head.eyeR * 1.3} y={eL[1] - c.head.eyeR * 1.05} width={c.head.eyeR * 2.6} height={c.head.eyeR * 2.1} rx={18} />
                <rect x={eR[0] - c.head.eyeR * 1.3} y={eR[1] - c.head.eyeR * 1.05} width={c.head.eyeR * 2.6} height={c.head.eyeR * 2.1} rx={18} />
                <path d={`M ${eL[0] + c.head.eyeR * 1.3} ${eL[1] - c.head.eyeR * 0.2} Q ${(eL[0] + eR[0]) / 2} ${eL[1] - c.head.eyeR * 0.5} ${eR[0] - c.head.eyeR * 1.3} ${eR[1] - c.head.eyeR * 0.2}`} />
              </g>
            )}
            <MouthShape id={`${seed}m`} x={c.head.mouth[0]} y={c.head.mouth[1]} w={c.head.mouthW} open={Math.max(0, open)} mood={talking && open > 0 ? Math.max(0, p.mood) : p.mood} gasp={gasp} />
          </svg>
        </div>
        {/* held props over the body, under the arms: the fist closes over the grip */}
        {hold?.L && !hold.L.behind && <HeldShape c={c} j={jL} prop={hold.L} lean={lean} flip={flip} />}
        {hold?.R && !hold.R.behind && <HeldShape c={c} j={jR} prop={hold.R} lean={lean} flip={flip} />}
        {/* arms last: a hand can come up in front of the face */}
        <svg style={SVG0} width={1} height={1}>
          <ArmShape c={c} j={jL} hand={p.armL.hand} side="L" fill={hands} />
          <ArmShape c={c} j={jR} hand={p.armR.hand} side="R" fill={hands} />
        </svg>
      </div>
    </div>
  );
};

/** A gripping thumb drawn over a held product, so the hand holds it rather than floats behind. */
export const GripThumb: React.FC<{c: CharacterSpec; x: number; y: number; scale: number; pose: Pose; side: Side; lift?: number}> = ({c, x, y, scale: shotScale, pose, side, lift = 5}) => {
  const scale = sized(c, shotScale);
  const h = handAt(c, pose, side, lift);
  const r = c.arm.hand * scale;
  const cx = x + h.at[0] * scale;
  const cy = y + h.at[1] * scale;
  const out = side === 'L' ? 1 : -1;
  return (
    <svg style={{...SVG0, left: cx, top: cy}} width={1} height={1}>
      <ellipse cx={out * r * 0.35} cy={-r * 0.55} rx={r * 0.34} ry={r * 0.62} transform={`rotate(${out * 25})`} fill={INK} />
    </svg>
  );
};
