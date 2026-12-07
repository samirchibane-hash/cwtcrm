/**
 * Canopus Stickman · Ep03 "Road Rash": an RV family on a campground well that tested positive
 * for E. coli. Micky's mercury kit can't take the road; Nole's 6 GPM C-UV200N can. 9:16, ≤ 75 s.
 * Built on the Ep02R template. Brief: skill references/storylines.md (Samir 2026-12-04).
 *
 *  - The road weakness is ASKED about (Mom: "Will that hold up doing 65 on a washboard road?").
 *    Micky's answer is a statement ("you just gotta baby the bulb… it's all glass"). Then the
 *    RV's leveling jack drops and the jolt pops the bulb off his fingertips: an accident that
 *    proves the point.
 *  - Post-break (gags.md A4): the mercury rolls out and everyone lifts a foot. Kid: "Is THAT the
 *    E. coli?" Mom: "Worse. That's mercury."
 *  - Savers: Mom asks the yearly cost; Micky states it; Nole: no bulbs, LEDs only run while you
 *    use water, 5–7 years; DIY-but-call-me (dealers keep service).
 *  - Ending (Samir's revised brief + gags.md D1): the 6 GPM goes into the RV's utility bay; Tony,
 *    camping next door, "Hey, soda guy, can you do ours next?" Then Micky sidles up and whispers
 *    to Nole: how does he start selling and installing these? Nole slips HIM the card with a wink
 *    (the dealer-recruitment CTA, acted out). The kid finally drinks. Iris out. No end card.
 *
 * WHAT IS REAL: the 6 GPM is the manufacturer's render (public/product/c-uv200n-6gpm.png,
 * transparent). CLAIMS: rugged ("Rugged"; Samir's "any road conditions" is NOT in products.ts —
 * dialogue says "built rugged, for the road"), mercuryFree, noLamps, compact, flowSwitch /
 * flowSwitchWhy / ledLife (4 GPM and up — correct for the 6 GPM), EFFICACY.bacteria verbatim.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CARTOON, COLOR, RADIUS} from '../brand';
import {SANS} from '../fonts';
import {POP, SNAP} from '../motion';
import {Caption, Sparkles, f, speech, type Line, type Say} from './kit';
import {KID, MICKY, MOM, NOLE, POSES, Puppet, TONY, bodyAt, handAt, sized, skeleton, type CharacterSpec, type HeldProp, type Key, type Pose} from './rig/Puppet';
import {EfficacyCard, LowerThird} from './Ep01R';
import NEW_LINES from './ep03-lines.json';
import EP01R_LINES from './ep01r-lines.json';

const LIB = 'ep01r';
const RATE = 1.12;
const TURN = 0.28;
const pick = (src: unknown, ids: string[]) => Object.fromEntries(ids.map((id) => [id, (src as Record<string, Line>)[id]]));
const RAW: Record<string, Line> = {
  ...(NEW_LINES as unknown as Record<string, Line>),
  ...pick(EP01R_LINES, ['n9', 'k3']),
};
// n9 ends at "…call me anyway." (Samir v3: keep the service nod light; also holds the cut ≤ 75 s)
RAW.n9 = {...RAW.n9, words: RAW.n9.words.slice(0, 12), dur: RAW.n9.words[11].e + 0.18};
const LINES: Record<string, Line> = Object.fromEntries(
  Object.entries(RAW).map(([k, l]) => [k, {...l, dur: l.dur / RATE, words: l.words.map((w) => ({...w, s: w.s / RATE, e: w.e / RATE}))}]),
);
const GLOVES = '#F2C230';

// ── Cast and framing ───────────────────────────────────────────────────────────────────────

type Who = 'nole' | 'micky' | 'mom' | 'kid' | 'tony';
const SPEC: Record<Who, CharacterSpec> = {nole: NOLE, micky: MICKY, mom: MOM, kid: KID, tony: TONY};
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
const SET = {camp: 'campsite', galley: 'rv-galley', bay: 'rv-bay', door: 'rv-door', next: 'camp-neighbor'};

/** The 6 GPM in the hand, rig units (render is 464×537). */
export const UNIT = {w: 420, h: 486, grip: [0.45, 0.96] as [number, number], src: 'product/c-uv200n-6gpm.png', label: '◉ C-UV200N · 6 GPM'};
/** Nole's arm with the unit: out far enough that the unit clears his head (a32 e88 sat on his beard). */
export const HOLD_UNIT = {a: 70, e: 30, hand: 'grip' as const};
/** Micky's arm with the parts box on his hip. */
const BOX_ARM = {a: 25, e: 70, hand: 'grip' as const};
/** Tech-sheet framing (Samir v2): the unit dead centre, 420 px wide, the call-outs stacked under it, so it all
 *  reads above the platform's caption area. Nole stays half in frame on the right. */
const HUD_NOLE: Actor = (() => {
  const kk = 1;
  const s = kk / sized(NOLE, 1);
  const h = handAt(NOLE, {...POSES.idle, ...POSES.showOff, armL: HOLD_UNIT} as Pose, 'L', 0).at;
  const cx = 540, cy = 820;
  const hx = cx - (0.5 - UNIT.grip[0]) * UNIT.w * kk;
  const hy = cy + (UNIT.grip[1] - 0.5) * UNIT.h * kk;
  return {who: 'nole', x: hx - h[0] * kk, s, floor: hy - h[1] * kk};
})();
const NOLE_MED = med('nole', 820, 0.85, 640);

// ── Shot list ───────────────────────────────────────────────────────────────────────────────

type V2 = [number, number];
type Callout = {text: string; at: () => number; anchor: V2};
type ShotDef = {id: string; stage: Stage; lines: [string, number][]; tail: number; hud?: Callout[]; punch?: {at: () => number; z: number; until?: () => number}};
const MOM_CAMP = med('mom', 520, 1.2, 640);
const PAIR_FLOOR = 700 + NOLE_H * 0.62;
const KID_MED = (set: string): Stage => ({set, z: 1.5, fx: 540, fy: 1150, actors: [med('kid', 540, 1.5, 860)]});
const SHOTS: ShotDef[] = [
  // Frame 1: the kid at the galley sink, magnifying glass on a glass of well water.
  {id: 'open', stage: KID_MED(SET.galley), lines: [['k_water', 0.1]], tail: 0.15},
  // Mom: it COULD be bacteria, and she called a couple of guys, which is why both techs show up.
  {id: 'well', stage: {set: SET.galley, z: 1.35, fx: 540, fy: 1100, actors: [med('mom', 540, 1.2, 640)]}, lines: [['m_well_a', 0.05], ['m_well_b', 0.12], ['m_well_d', 0.15]], tail: 0.1, punch: {at: () => AT.m_well_b - 0.04, z: 1.15, until: () => AT.m_well_d - 0.04}},
  // Micky's already here, with a box of parts: chamber, two sleeves, two bulbs, the ballast hanging out.
  {id: 'pitch', stage: {set: SET.camp, z: 1.25, fx: 300, fy: 1150, actors: [med('micky', 290, 0.9, 620)]}, lines: [['c_box', 0.05]], tail: 0.1},
  {id: 'arrive', stage: {set: SET.camp, z: 1.0, fx: 540, fy: 960, actors: [on('nole', 560, 0.8, 1820)]}, lines: [], tail: 1.0},
  {id: 'reveal', stage: {set: SET.camp, z: 1.3, fx: 700, fy: 1100, actors: [NOLE_MED]}, lines: [], tail: 0.65},
  // He knows it (Samir v2: not the "what, that little…?" laugh again). Trash talk: old and cheap.
  {id: 'ack', stage: {set: SET.camp, z: 1.25, fx: 300, fy: 1150, actors: [med('micky', 420, 1.05)]}, lines: [['c_ack_a', 0.03], ['c_ack_b', 0.1], ['c_ack_c', 0.06]], tail: 0.08, punch: {at: () => AT.c_ack_c - 0.04, z: 1.18}},
  // Nole's elevator pitch.
  {id: 'cheaper', stage: {set: SET.camp, z: 1.3, fx: 700, fy: 1100, actors: [NOLE_MED]}, lines: [['n_pitch_a', 0.05]], tail: 0.05},
  {id: 'gpm', stage: {set: SET.camp, z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [['n_pitch_b', 0.06], ['n_pitch_c', 0.08]], tail: 0.1, hud: [
    {text: 'Canopus LED UV-C', at: () => word('n_pitch_b', 1), anchor: [0.4, 0.12]},
    {text: '6 GPM · Whole RV', at: () => word('n_pitch_b', 4), anchor: [0.3, 0.6]},
    {text: 'Rugged', at: () => word('n_pitch_c', 7), anchor: [0.7, 0.85]},
  ]},
  // The road question → Micky's statement → the jack drops: the bulb goes.
  {id: 'road', stage: {set: SET.camp, z: 1.35, fx: 300, fy: 1150, actors: [MOM_CAMP]}, lines: [['m_road2', 0.06]], tail: 0.1, punch: {at: () => word('m_road2', 5) - 0.04, z: 1.15}},
  {id: 'ride', stage: {set: SET.door, z: 1.05, fx: 540, fy: 1100, actors: [on('micky', 470, 0.8, 1800)]}, lines: [['c_brit_a', 0.05], ['c_brit_b', 0.15]], tail: 0.8},
  {id: 'floor', stage: {set: SET.camp, z: 2.8, fx: 540, fy: 1650, actors: []}, lines: [], tail: 0.75},
  // A4: the mercury rolls their way; everybody lifts a foot.
  {id: 'feet', stage: {set: SET.camp, z: 1.15, fx: 400, fy: 1250, actors: [on('mom', 230, 0.72, 1860), on('kid', 500, 0.72, 1860), on('micky', 800, 0.72, 1860)]}, lines: [], tail: 1.1},
  {id: 'drink', stage: KID_MED(SET.camp), lines: [['k_drink', 0.05]], tail: 0.1},
  // Samir v2: Micky admits it flat out. Road = broken glass; nobody notices = mercury.
  {id: 'admit', stage: {set: SET.camp, z: 1.25, fx: 300, fy: 1150, actors: [med('micky', 480, 1.0, 620)]}, lines: [['c_admit_c', 0.05]], tail: 0.1, punch: {at: () => word('c_admit_c', 7) - 0.04, z: 1.2}},
  {id: 'led', stage: {set: SET.camp, z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [['n_led6', 0.05]], tail: 0.05, hud: [
    {text: 'Instant on/off flow switch', at: () => word('n_led6', 3), anchor: [0.75, 0.4]},
    {text: 'LEDs run only while water flows', at: () => word('n_led6', 7), anchor: [0.4, 0.12]},
    {text: '5–7 year LED Light Engine life', at: () => word('n_led6', 13), anchor: [0.3, 0.7]},
  ]},
  // Samir v3: Micky doesn't pitch his yearly service here; he does the savings math himself.
  {id: 'save', stage: {set: SET.camp, z: 1.25, fx: 300, fy: 1150, actors: [med('micky', 480, 1.0, 640)]}, lines: [['c_save_a', 0.08], ['c_save_b', 0.12], ['c_save_c', 0.1]], tail: 0.1, punch: {at: () => AT.c_save_c - 0.04, z: 1.12}},
  {id: 'diy', stage: {set: SET.camp, z: 1.3, fx: 700, fy: 1100, actors: [NOLE_MED]}, lines: [['n9', 0.06]], tail: 0.06, punch: {at: () => word('n9', 7) - 0.04, z: 1.22}},
  // The 6 GPM goes into the RV's utility bay.
  {id: 'under', stage: {set: SET.bay, z: 1.25, fx: 470, fy: 1200, actors: []}, lines: [], tail: 1.1},
  // D1: the neighbour wants one. It's Tony from Ep02, on vacation.
  {id: 'next', stage: {set: SET.next, z: 1.2, fx: 540, fy: 1250, actors: [on('tony', 560, 0.95, 1860)]}, lines: [['t_next2', 0.15]], tail: 0.1},
  // Micky's bow-out (Samir): he sidles up and whispers. Nole slips him a card.
  {id: 'whisper', stage: {set: SET.camp, z: 1.2, fx: 560, fy: 1150, actors: [on('micky', 330, 0.62, PAIR_FLOOR), on('nole', 760, 0.62, PAIR_FLOOR)]}, lines: [['c_whisper', 0.2]], tail: 1.0, punch: {at: () => T.handoff, z: 1.12}},
  {id: 'sip', stage: KID_MED(SET.galley), lines: [['k3', 0.3]], tail: 0.6},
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
      if (!s.stage.actors.some((a) => a.who === LINES[id].who)) throw new Error(`Ep03: ${id} (${LINES[id].who}) is not in shot ${s.id}`);
    }
  }
}
function word(id: string, i: number) {
  return AT[id] + LINES[id].words[i].s;
}
const INSERTS: ShotDef[] = [
  {id: 'hud1', stage: {set: SET.camp, z: 1.7, fx: 760, fy: 900, actors: [HUD_NOLE]}, lines: [], tail: 0, hud: [
    {text: 'LED-based UV-C', at: () => word('c_ack_a', 3) + 0.05, anchor: [0.4, 0.12]},
    {text: 'Mercury-free', at: () => word('c_ack_a', 5), anchor: [0.3, 0.55]},
    {text: 'Space-saving design', at: () => word('c_ack_a', 7), anchor: [0.65, 0.82]},
  ]},
];
SHOT.hud1 = {from: word('c_ack_a', 3) - 0.08, to: AT.c_ack_a + LINES.c_ack_a.dur + 0.1};
STAGE.hud1 = INSERTS[0].stage;
const HUD: Record<string, Callout[] | undefined> = Object.fromEntries([...SHOTS, ...INSERTS].map((s) => [s.id, s.hud]));
const PUNCH: Record<string, ShotDef['punch']> = Object.fromEntries(SHOTS.map((s) => [s.id, s.punch]));
const END_T = SHOT.sip.to;
const IRIS = {from: END_T - 0.55, to: END_T - 0.08};
export const EP03_FRAMES = f(END_T);

const {openness, captionAt} = speech(LINES, SAY, {
  'No.': 'NOLE.', 'Mick,': 'MICK.', 'coli.': 'COLI.', 'glass.': 'GLASS.', 'bacteria.': 'BACTERIA.', 'cheaper.': 'CHEAPER.',
  '100,': '$100,', '150': '$150', '500': '$500', 'grand': 'GRAND', 'brittle.': 'BRITTLE.', 'Wow.': 'WOW.', 'mercury.': 'MERCURY.', 'LEDs': 'LEDS', '65': '65 MPH', '90s,': "'90S,", 'rugged': 'RUGGED',
});

// ── Acting ─────────────────────────────────────────────────────────────────────────────────

const k = (t: number, pose: Partial<Pose>, stiff?: number): Key => ({at: f(t), pose, stiff});
const T = {
  walk: SHOT.arrive.from + 0.05,
  walkEnd: SHOT.arrive.from + 1.0,
  reveal: SHOT.reveal.from + 0.2,
  jack: AT.c_brit_b + LINES.c_brit_b.dur + 0.1, // the leveling jack drops: the RV lurches
  price: word('c_save_b', 4) - 0.05,
  saved: word('c_save_c', 1) - 0.05,
  bulbHit: SHOT.floor.from + 0.2,
  lift: SHOT.feet.from + 0.35, // everybody lifts a foot
  gloves: SHOT.drink.from,
  handoff: AT.c_whisper + LINES.c_whisper.dur + 0.35, // Nole's card into Micky's hand
};
const FUMBLE = T.jack + 0.04;
const DROP_SLEEVE = T.jack + 0.3;
const FALL = 0.26;
const BOBBLE = 0.42;

const lift = (t: number): Partial<Pose> => ({legL: 28, look: [0.3, 0.9], eyes: 'wide', brow: 1, browTilt: 0.6, mood: -0.5});
const KEYS: Record<Who, Key[]> = {
  kid: [
    // the magnifier on the glass of well water
    k(-1, {armL: {a: 25, e: 120, hand: 'grip'}, armR: {a: 30, e: 125, hand: 'grip'}, look: [-0.2, 0.3], brow: 0.7, browTilt: 1, mood: -0.9, head: -5}),
    k(word('k_water', 6), {eyes: 'wide', brow: 1, browTilt: 0.8, look: [0.7, -0.3], head: 6}, 280), // looks up at Mom on "here, Mom?"
    k(T.lift - 0.05, {...lift(T.lift), armL: {a: 60, e: 40, hand: 'open'}, armR: {a: 60, e: 40, hand: 'open'}, head: 0}, 320),
    k(SHOT.feet.to - 0.15, {legL: 0}),
    // deadpan: arms folded, eyes half-shut, looking at the mercury
    k(AT.k_drink - 0.06, {legL: 0, armL: {a: -25, e: -70, hand: 'mitt'}, armR: {a: -25, e: -70, hand: 'mitt'}, look: [0.2, 0.2], eyes: 'open', brow: -0.9, browTilt: -0.2, mood: -0.5, head: -8}, 240),
    k(SHOT.sip.from, {armL: {a: 120, e: 135, hand: 'grip'}, armR: POSES.idle.armR, head: 10, look: [0, -0.4], eyes: 'happy', mood: 1, brow: 0.2, browTilt: 0}),
  ],
  mom: [
    k(-1, {armL: {a: -25, e: -70, hand: 'mitt'}, armR: {a: -25, e: -70, hand: 'mitt'}, look: [0.6, 0], brow: -0.4, mood: -0.4}), // arms crossed
    k(AT.m_well_b - 0.05, {armL: {a: 30, e: 110, hand: 'open'}, armR: {a: 30, e: 110, hand: 'open'}, brow: 0.8, browTilt: 0.8, mood: -0.6, head: -4, look: [0, 0]}, 240),
    k(AT.m_well_d - 0.05, {armL: POSES.idle.armL, armR: {a: 45, e: 40, hand: 'point'}, look: [0.9, 0], brow: 0.4, browTilt: 0, mood: 0.2, head: 5}),
    k(AT.m_road2 - 0.06, {armL: POSES.idle.armL, armR: {a: 30, e: 75, hand: 'open'}, head: 5, brow: 0.5, browTilt: 0.3, look: [-0.8, 0], mood: 0}),
    k(word('m_road2', 5) - 0.05, {armR: {a: 50, e: 40, hand: 'point'}, brow: 0.8, look: [-0.9, 0]}),
    k(T.lift - 0.08, {...lift(T.lift), armL: {a: 50, e: 30, hand: 'open'}, armR: {a: 50, e: 30, hand: 'open'}, head: 0}, 320),
    k(SHOT.feet.to - 0.15, {legL: 0}),
  ],
  tony: [
    k(-1, {armR: {a: 160, e: 20, hand: 'open'}, look: [-0.7, 0], brow: 0.8, mood: 1, eyes: 'happy'}), // waving from next door
    ...[0, 1, 2, 3].map((i) => k(SHOT.next.from + 0.2 + i * 0.25, {armR: {a: 160 - (i % 2) * 25, e: 20 + (i % 2) * 20, hand: 'open'}}, 360)),
    k(word('t_next2', 3) - 0.05, {armR: {a: 50, e: 60, hand: 'point'}, eyes: 'open', head: 5, brow: 0.6}),
  ],
  nole: [
    k(-1, {look: [-0.9, 0]}),
    k(T.walkEnd, {look: [-0.9, 0], brow: 0.2, mood: 0.4}),
    k(T.reveal, {...POSES.showOff, armL: HOLD_UNIT, look: [-0.5, -0.3], brow: 0.3, mood: 0.7}, 220),
    k(AT.n_pitch_a - 0.05, {armR: {a: 35, e: 60, hand: 'point'}, look: [-0.9, 0], brow: 0.5, browTilt: 0.2, head: 3, mood: 0.4}),
    k(SHOT.gpm.from, {armR: POSES.idle.armR, look: [-0.4, -0.2], brow: 0.3, head: 0, mood: 0.6}),
    k(word('n_pitch_c', 0) - 0.05, {armR: {a: 50, e: 50, hand: 'open'}, head: 4, brow: 0.6, mood: 0.8}),
    k(word('n_pitch_c', 7) - 0.05, {armR: {a: 60, e: 110, hand: 'mitt'}, head: 4, brow: 0.7, mood: 0.9}), // a fist on "rugged"
    k(word('n_led6', 2) - 0.05, {armR: {a: 30, e: 100, hand: 'point'}, look: [-0.5, -0.3], brow: 0.5, head: -3}),
    k(word('n_led6', 13) - 0.05, {armR: {a: 40, e: 110, hand: 'thumb'}, brow: 0.7, mood: 0.9, head: 3}),
    k(word('n9', 0) - 0.05, {armR: {a: 40, e: 55, hand: 'open'}, look: [-0.9, 0], brow: 0.3, head: 0, mood: 0.5}),
    k(word('n9', 7) - 0.05, {armR: {a: -15, e: -110, hand: 'thumb'}, head: 5, brow: 0.8, wink: 1, mood: 0.9}, 230),
    k(word('n9', 11) + 0.05, {wink: 0}),
    // Micky whispers; Nole leans an ear in, then slips him a card with a wink
    k(SHOT.whisper.from, {armL: POSES.idle.armL, armR: POSES.idle.armR, look: [-0.9, 0.1], brow: 0.4, mood: 0.6, head: -4, lean: -3}),
    k(T.handoff - 0.4, {armL: {a: 40, e: 40, hand: 'grip'}, look: [-0.9, 0], head: 0, lean: 0}, 260),
    k(T.handoff, {armL: {a: 62, e: 20, hand: 'grip'}, wink: 1, mood: 1, brow: 0.7}, 300),
    k(T.handoff + 0.35, {armL: POSES.idle.armL}, 240),
    k(T.handoff + 0.9, {wink: 0}),
  ],
  micky: [
    // the box of parts on his hip, ticking the pieces off with his free hand
    k(-1, {armR: BOX_ARM, armL: {a: 40, e: 70, hand: 'open'}, look: [0.8, 0], brow: 0.5, mood: 0.9}),
    k(word('c_box', 0) - 0.05, {armL: {a: 60, e: 60, hand: 'point'}, head: 4}),
    k(word('c_box', 2) - 0.05, {armL: {a: 75, e: 50, hand: 'point'}, head: -3}),
    k(word('c_box', 4) - 0.05, {armL: {a: 60, e: 70, hand: 'point'}, head: 3}),
    k(word('c_box', 5) - 0.05, {armL: {a: 85, e: 40, hand: 'open'}, head: -2, mood: 1}),
    // "Oh yeah… the Canopus LEDs": unimpressed, then the old-timer's lecture, then the money
    k(AT.c_ack_a - 0.05, {armR: {a: -20, e: -80, hand: 'mitt'}, armL: {a: -20, e: -80, hand: 'mitt'}, look: [0.9, 0], brow: -0.2, browTilt: -0.3, mood: 0.3, head: -4}),
    k(AT.c_ack_b - 0.05, {armR: {a: 50, e: 60, hand: 'point'}, armL: POSES.idle.armL, brow: 0.6, browTilt: 0.2, mood: 0.6, head: 4}),
    k(AT.c_ack_c - 0.05, {armR: {a: 35, e: 100, hand: 'thumb'}, head: 6, brow: 0.8, mood: 1, eyes: 'happy'}, 240),
    // "65? On a washboard?": bulb and sleeve up, sure of himself… then he looks at the bulb and it dawns on him
    k(SHOT.ride.from - 0.1, {lean: 0, head: 0, headY: 0, eyes: 'open', armL: {a: 50, e: 60, hand: 'grip'}, armR: {a: 70, e: 70, hand: 'grip'}, look: [0.6, 0], brow: 0.8, browTilt: 0.3, mood: 0.4}),
    k(AT.c_brit_b - 0.05, {armR: {a: 100, e: 60, hand: 'grip'}, head: 8, look: [0.5, -0.6], brow: 0.5, browTilt: 0.8, mood: -0.2}, 220),
    k(word('c_brit_b', 9) - 0.05, {head: 4, brow: 0.9, browTilt: 1, mood: -0.6, eyes: 'wide'}),
    // the jack drops: he jolts, the bulb pops off his fingertips, he lunges, loses the sleeve
    k(FUMBLE, {armR: {a: 80, e: 15, hand: 'open'}, headY: 14, eyes: 'wide', brow: 1, browTilt: 0.6, look: [0.4, -0.8], mood: -0.4}, 340),
    k(FUMBLE + 0.22, {armR: {a: 130, e: 25, hand: 'open'}, armL: {a: 120, e: 40, hand: 'open'}, headY: 0, lean: 7, look: [0.3, -0.5]}, 300),
    k(FUMBLE + 0.5, {armR: {a: 60, e: 30, hand: 'open'}, armL: {a: 45, e: 30, hand: 'open'}, lean: 3, look: [0.2, 0.85], browTilt: 1, mood: -0.9}, 260),
    k(T.lift - 0.02, {...lift(T.lift), armL: {a: 40, e: 30, hand: 'open'}, armR: {a: 40, e: 30, hand: 'open'}, lean: 0}, 320),
    k(SHOT.feet.to - 0.15, {legL: 0}),
    // flat-out defeat
    k(AT.c_admit_c - 0.06, {legL: 0, armL: POSES.idle.armL, armR: {a: 40, e: 60, hand: 'open'}, head: -6, look: [-0.6, 0.3], eyes: 'open', brow: 0.6, browTilt: 1, mood: -0.8}),
    k(word('c_admit_c', 7) - 0.05, {armR: {a: 30, e: 100, hand: 'point'}, look: [-0.8, 0.2], eyes: 'wide', brow: 1, browTilt: 0.6, mood: -0.6}),
    // "Wow.": impressed despite himself; counts it on his fingers
    k(AT.c_save_a - 0.06, {head: 0, headY: -6, armL: POSES.idle.armL, armR: POSES.idle.armR, look: [-0.7, -0.1], eyes: 'wide', brow: 1, browTilt: 0, mood: 0.3}),
    k(word('c_save_b', 4) - 0.05, {headY: 0, armR: {a: 95, e: 50, hand: 'point'}, head: 5, eyes: 'open', brow: 0.8, mood: 0.4}),
    k(AT.c_save_c - 0.05, {armR: {a: 60, e: 80, hand: 'open'}, armL: {a: 60, e: 80, hand: 'open'}, head: -4, brow: 0.9, browTilt: 0.3, mood: 0.8}),
    // sidles up, cups a hand, whispers; then takes the card and grins at it
    k(SHOT.whisper.from, {armL: POSES.idle.armL, armR: {a: -60, e: -130, hand: 'mitt'}, lean: 6, head: 8, look: [0.9, 0], eyes: 'open', brow: 0.6, browTilt: 0.5, mood: 0.2}),
    k(T.handoff - 0.2, {armR: {a: 55, e: 25, hand: 'open'}, lean: 2, head: 4}, 280),
    k(T.handoff + 0.05, {armR: {a: 50, e: 30, hand: 'grip'}}, 300),
    k(T.handoff + 0.45, {armR: {a: 35, e: 110, hand: 'grip'}, look: [0.3, 0.5], head: -3, lean: 0, eyes: 'happy', mood: 1, brow: 0.8}, 240),
  ],
};

const talkOf = (who: Who) => (g: number) => openness(g, 'all', who);

// ── Props ──────────────────────────────────────────────────────────────────────────────────

const KIT = (n: string) => `stickman/props/lamp-kit/${n}.png`;

const GlassArt: React.FC<{water: number}> = ({water}) => (
  <svg viewBox="0 0 44 56" width="100%" height="100%" style={{overflow: 'visible'}}>
    {water > 0 && <path d={`M ${4 + 4 * (1 - water)} ${56 - 48 * water} L 7 54 L 37 54 L ${40 - 4 * (1 - water)} ${56 - 48 * water} Z`} fill="#9FD6F2" opacity={0.85} />}
    <path d="M 2 4 L 7 54 L 37 54 L 42 4" fill="rgba(255,255,255,0.35)" stroke={CARTOON.ink} strokeWidth={3} strokeLinejoin="round" />
  </svg>
);
const glass = (water: number, rot = 0): HeldProp => ({node: <GlassArt water={water} />, w: 200, h: 255, grip: [0.5, 0.7], upright: true, rot});
const MagnifierArt: React.FC = () => (
  <svg viewBox="0 0 60 100" width="100%" height="100%" style={{overflow: 'visible'}}>
    <rect x="26" y="52" width="9" height="46" rx="4" fill="#7A4A26" stroke={CARTOON.ink} strokeWidth="3" />
    <circle cx="30" cy="28" r="24" fill="rgba(190,230,255,0.45)" stroke="#3B3F46" strokeWidth="6" />
    <path d="M 18 18 Q 24 10 34 12" stroke="#FFFFFF" strokeWidth="3" fill="none" strokeLinecap="round" />
  </svg>
);
const MAGNIFIER: HeldProp = {node: <MagnifierArt />, w: 190, h: 320, grip: [0.5, 0.8], upright: true, rot: -25};
const CardArt: React.FC = () => (
  <svg viewBox="0 0 70 42" width="100%" height="100%" style={{overflow: 'visible'}}>
    <rect x="2" y="2" width="66" height="38" rx="4" fill="#FFFFFF" stroke={CARTOON.ink} strokeWidth="3" />
    <rect x="9" y="10" width="30" height="6" rx="2" fill={COLOR.blue} />
    <rect x="9" y="22" width="44" height="4" rx="2" fill="#9AA3AD" />
    <rect x="9" y="30" width="36" height="4" rx="2" fill="#9AA3AD" />
  </svg>
);

/** Micky's kit (Samir v2): a cardboard box with the chamber, two quartz sleeves and two bulbs sticking out and the
 *  ballast hanging over the side: it's a bunch of pieces. The box front is drawn again, clipped, over the parts so
 *  they sit INSIDE it. Percentages of the prop's box (720×900 rig). */
const KitBox: React.FC = () => {
  const part = (n: string, w: number, cx: number, cy: number, rot: number) => (
    <Img src={staticFile(KIT(n))} style={{position: 'absolute', width: `${w}%`, left: `${cx - w / 2}%`, top: `${cy}%`, transform: `translateY(-50%) rotate(${rot}deg)`}} />
  );
  const box: React.CSSProperties = {position: 'absolute', left: '4%', width: '92%', bottom: 0};
  return (
    <div style={{position: 'relative', width: '100%', height: '100%'}}>
      <Img src={staticFile(KIT('box'))} style={box} />
      {part('sleeve', 72, 64, 40, -66)}
      {part('chamber', 110, 44, 44, -36)}
      {part('sleeve', 72, 78, 45, -82)}
      {part('bulb', 58, 28, 46, -56)}
      {part('bulb', 58, 54, 48, -74)}
      <Img src={staticFile(KIT('box'))} style={{...box, clipPath: 'polygon(0% 36%, 42% 57%, 100% 31%, 100% 100%, 0% 100%)'}} />
      {part('ballast', 50, 14, 74, 12)}
    </div>
  );
};

const UnitInHand: React.FC<{g0: number}> = ({g0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: frame + g0 - f(T.reveal), fps, config: POP});
  return <Img src={staticFile(UNIT.src)} style={{width: '100%', height: '100%', transform: `scale(${s})`, transformOrigin: '50% 95%'}} />;
};

const holdOf = (who: Who, t: number, g0: number): {L?: HeldProp; R?: HeldProp} | undefined => {
  if (who === 'kid') {
    if (t < SHOT.open.to) return {L: glass(0.75), R: MAGNIFIER};
    if (t >= SHOT.sip.from) return {L: glass(interpolate(t, [SHOT.sip.from, SHOT.sip.from + 0.6], [0.75, 0.35], {extrapolateRight: 'clamp'}), -35)};
  }
  if (who === 'micky') {
    if (t < SHOT.pitch.to) return {R: {node: <KitBox />, w: 980, h: 1225, grip: [0.3, 0.86], upright: true, rot: 0}};
    if (t >= SHOT.ride.from - 0.1 && t < SHOT.ride.to) {
      return {
        L: t < DROP_SLEEVE ? {src: KIT('sleeve'), w: 640, h: 321, grip: [0.5, 0.5], upright: true, rot: 50} : undefined,
        R: t < FUMBLE ? {src: KIT('bulb'), w: 560, h: 280, grip: [0.45, 0.5], upright: true, rot: -50} : undefined,
      };
    }
    if (t >= T.handoff + 0.05 && t < SHOT.whisper.to) return {R: {node: <CardArt />, w: 150, h: 90, grip: [0.3, 0.5], upright: true, rot: 10}};
  }
  if (who === 'nole') {
    if (t >= T.reveal && t < SHOT.diy.to) return {L: {node: <UnitInHand g0={g0} />, w: UNIT.w, h: UNIT.h, grip: UNIT.grip, upright: true}};
    if (t >= T.handoff - 0.4 && t < T.handoff + 0.05) return {L: {node: <CardArt />, w: 150, h: 90, grip: [0.7, 0.5], upright: true, rot: -10}};
  }
  return undefined;
};

const handOnScreen = (a: Actor, g: number, fps: number, side: 'L' | 'R'): [number, number] => {
  const c = SPEC[a.who];
  const {p, lift: lf} = bodyAt(KEYS[a.who], g, fps);
  const h = handAt(c, p, side, lf);
  const kk = sized(c, a.s);
  return [a.x + h.at[0] * kk, a.floor + h.at[1] * kk];
};

export const Tube: React.FC<{n: string; x: number; y: number; w: number; rot?: number}> = ({n, x, y, w, rot = 0}) => (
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
export const Beads: React.FC<{t: number; x: number; y: number; scale: number; drift?: number}> = ({t, x, y, scale, drift = 0}) => {
  if (t < 0) return null;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1} height={1}>
      <defs>
        <radialGradient id="hg4" cx="35%" cy="30%" r="70%">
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
        return <circle key={i} cx={bx} cy={by} r={r} fill="url(#hg4)" stroke="#3A3F46" strokeWidth={0.8 * scale} />;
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
  // call-outs stacked and centred under the unit (Samir v2: legible above the platform's caption area)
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
          const pts = `${ax},${ay} ${ax + (lx - ax) * grow},${ay + (lyTop - ay) * grow}`;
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
        {UNIT.label}
      </div>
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

/** Micky's savings math (Samir v3): the yearly bulb, then what 5–7 years of no bulbs adds up to. */
const PriceTag: React.FC<{t: number; at: number; big: string; small: string; bg: string; left: number; top: number; rot: number}> = ({t, at, big, small, bg, left, top, rot}) => {
  const {fps} = useVideoConfig();
  const d = t - at;
  if (d < 0) return null;
  const s = spring({frame: Math.round(d * fps), fps, config: POP});
  return (
    <div style={{position: 'absolute', left, top, transform: `rotate(${rot}deg) scale(${s})`, transformOrigin: '50% 50%', fontFamily: SANS, padding: '16px 26px', borderRadius: RADIUS.lg, background: bg, color: COLOR.paper, boxShadow: '0 16px 36px rgba(0,0,0,0.25)', border: `6px solid ${COLOR.paper}`}}>
      <div style={{fontSize: 64, fontWeight: 900, lineHeight: 1}}>{big}</div>
      <div style={{fontSize: 26, fontWeight: 800, letterSpacing: '0.1em', marginTop: 6}}>{small}</div>
    </div>
  );
};

// ── The RV's utility bay (set coords of rv-bay, 1080×1920) ─────────────────────────────────

const BAY = {x: 655, bottom: 1400, w: 220};
const Installed: React.FC<{t: number; popAt: number}> = ({t, popAt}) => {
  const {fps} = useVideoConfig();
  const s = spring({frame: Math.round((t - popAt) * fps), fps, config: POP});
  const h = BAY.w * (537 / 464);
  return <Img src={staticFile(UNIT.src)} style={{position: 'absolute', left: BAY.x - BAY.w / 2, top: BAY.bottom - h, width: BAY.w, height: h, transform: `scale(${t < popAt ? 0 : s})`, transformOrigin: '50% 100%'}} />;
};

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
  for (const [s, amp] of [[T.jack, 22], [DROP_SLEEVE + FALL, 12], [T.bulbHit, 14]] as const) {
    const d = g - f(s);
    if (d >= 0 && d < 10) shake = amp * (1 - d / 10);
  }
  // the jack drop: the whole frame (the RV) lurches down and settles
  const lurch = id === 'ride' && t >= T.jack ? 40 * Math.exp(-(t - T.jack) * 9) * Math.cos((t - T.jack) * 30) : 0;
  const [ox, oy] = setOffset(st.z, st.fx, st.fy);
  const gloved = t >= T.gloves;

  const actorX = (a: Actor) => {
    if (id === 'arrive' && a.who === 'nole') return interpolate(t, [T.walk, T.walkEnd], [1300, a.x], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: (x) => 1 - (1 - x) ** 2});
    return a.x;
  };
  const strideOf = (a: Actor) => {
    if (id === 'arrive' && a.who === 'nole' && t > T.walk && t < T.walkEnd) return (t - T.walk) * Math.PI * 4.4;
    return undefined;
  };
  const demo = st.actors.find((a) => a.who === 'micky');
  const setLayer = {position: 'absolute' as const, left: ox, top: oy, width: 1080, height: 1920, transform: `scale(${st.z})`, transformOrigin: '0 0'};

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${shake ? Math.sin(frame * 2.7) * shake : 0}px, ${(shake ? Math.cos(frame * 3.3) * shake * 0.8 : 0) + lurch}px) scale(${push})`, transformOrigin: origin}}>
        <Img src={staticFile(`stickman/sets/${st.set}.png`)} style={{position: 'absolute', left: ox, top: oy, width: 1080 * st.z, height: 1920 * st.z, filter: hud ? 'blur(14px) brightness(0.62) saturate(0.6)' : undefined}} />
        {hud && <HudGrade frame={frame} />}
        {id === 'under' && <div style={setLayer}><Installed t={t} popAt={SHOT.under.from + 0.15} /></div>}
        {st.actors.map((a) => (
          <Puppet key={a.who} c={SPEC[a.who]} x={actorX(a)} y={a.floor} scale={a.s} keys={KEYS[a.who]} talk={talkOf(a.who)} from={g0} seed={a.who}
            hands={a.who === 'micky' && gloved ? GLOVES : undefined} stride={strideOf(a)} hold={holdOf(a.who, t, g0)} flip={a.flip} />
        ))}
        {id === 'ride' && demo && (
          <>
            <Fall n="sleeve" at={DROP_SLEEVE} from={handOnScreen(demo, f(DROP_SLEEVE), fps, 'L')} floor={demo.floor - 18} w={640 * sized(MICKY, demo.s)} rot0={50} t={t} />
            <Bobble at={FUMBLE} from={handOnScreen(demo, f(FUMBLE), fps, 'R')} w={560 * sized(MICKY, demo.s)} t={t} />
          </>
        )}
        {hud && <HudLayer actor={st.actors[0]} callouts={hud} g={g} frame={frame} />}
        {id === 'floor' && (
          <>
            <Tube n="sleeve-cracked" x={330} y={1560} w={560} rot={-4} />
            {t < T.bulbHit
              ? <Tube n="bulb" x={700} y={interpolate(t, [SHOT.floor.from, T.bulbHit], [-200, 1590], {easing: (x) => x * x})} w={500} rot={interpolate(t, [SHOT.floor.from, T.bulbHit], [30, -3])} />
              : <Tube n="bulb-cracked" x={700} y={1590} w={500} rot={-3} />}
            <Beads t={t - T.bulbHit} x={700} y={1660} scale={3} />
          </>
        )}
        {id === 'feet' && <Beads t={t - SHOT.feet.from + 0.6} x={760} y={1835} scale={1.6} drift={220} />}
      </AbsoluteFill>
      {id === 'under' && <Sparkles x={BAY.x * st.z + ox} y={(BAY.bottom - 130) * st.z + oy} r={170} at={f(0.15) + 4} />}
      {id === 'under' && <EfficacyCard from={f(0.15) + 12} />}
      {id === 'arrive' && <LowerThird at={0.4} />}
      {id === 'save' && <PriceTag t={t} at={T.price} big="$100–150" small="IN BULBS, EVERY YEAR" bg={COLOR.orange} left={30} top={440} rot={-7} />}
      {id === 'save' && <PriceTag t={t} at={T.saved} big="$500–1,000" small="SAVED" bg={COLOR.blue} left={600} top={470} rot={6} />}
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
  {file: 'whoosh-swish', at: SHOT.well.from, vol: 0.3, len: 0.45},
  {file: 'pop', at: T.reveal, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: T.reveal + 0.05, vol: 0.35, len: 1},
  {file: 'jack', at: T.jack, vol: 0.95, len: 1.3},
  {file: 'whoosh-swish', at: FUMBLE + 0.15, vol: 0.45, len: 0.45},
  {file: 'crack', at: DROP_SLEEVE + FALL, vol: 0.85, len: 1.2},
  {file: 'crack', at: T.bulbHit, vol: 1, len: 1.5},
  {file: 'slide', at: T.lift - 0.04, vol: 0.5, len: 0.87},
  {file: 'glove', at: T.gloves + 0.05, vol: 0.4, len: 0.8},
  {file: 'kaching', at: T.price, vol: 0.6, len: 0.95},
  {file: 'kaching', at: T.saved, vol: 0.75, len: 0.95},
  {file: 'pop', at: SHOT.under.from + 0.15, vol: 0.5, len: 0.6},
  {file: 'sparkle', at: SHOT.under.from + 0.25, vol: 0.35, len: 1},
  {file: 'whoosh-swish', at: T.handoff - 0.08, vol: 0.4, len: 0.45},
  {file: 'pop', at: T.handoff + 0.05, vol: 0.3, len: 0.6},
  {file: 'gulp', at: SHOT.sip.from + 0.05, vol: 0.7, len: 0.65},
  {file: 'boing', at: IRIS.to - 0.12, vol: 0.4, len: 0.69},
];
for (const id of ['hud1', 'gpm', 'led']) {
  SFX.push({file: 'whoosh-zoom', at: SHOT[id].from - 0.04, vol: 0.5, len: 0.65}, {file: 'hud', at: SHOT[id].from, vol: 0.45, len: 1.9});
}
[...INSERTS, ...SHOTS].forEach((s) => s.hud?.forEach((c, i) => SFX.push({file: `blip${(i % 3) + 1}`, at: c.at(), vol: 0.5, len: 0.24})));
for (const id of ['diy', 'road', 'whisper', 'admit', 'ack', 'well', 'save']) SFX.push({file: 'whoosh-swish', at: PUNCH[id]!.at() - 0.03, vol: 0.3, len: 0.45});
for (let n = 0; T.walk + (0.5 + n) / 4.4 < T.walkEnd; n++) SFX.push({file: 'gravel', at: T.walk + (0.5 + n) / 4.4, vol: 0.6, len: 0.3});

const BED_VOL = 0.16;
const SPEAKING: number[] = (() => {
  const onA = new Array(EP03_FRAMES).fill(0);
  for (const {id, at} of SAY) for (let g = f(at); g < f(at + LINES[id].dur) && g < onA.length; g++) onA[g] = 1;
  return onA.map((_, g) => {
    let sum = 0, n = 0;
    for (let d = -6; d <= 6; d++) if (onA[g + d] !== undefined) { sum += onA[g + d]; n++; }
    return sum / n;
  });
})();

const span = (a: number, b: number) => ({from: f(a), durationInFrames: Math.max(1, f(b) - f(a))});
const fadeOut = (fr: number, len: number) => interpolate(fr, [f(len) - 5, f(len)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const Ep03: React.FC = () => (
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

export const EP03_SHOTS = SHOTS.map((s) => ({id: s.id, from: SHOT[s.id].from, to: SHOT[s.id].to}));
