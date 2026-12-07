/**
 * Canopus Stickman · Ep02 "Legion-WHAT?!" — a fast-food soda fountain tests positive for
 * Legionella; Nole fits a C-UV200PS (4 GPM) on the fountain feed. 9:16, ≤ 45 s.
 *
 * STORY (V2, Samir 2026-12-02 — Tuan Le's Stop → Stay → Feel → Finish → Send):
 *   Stop    frame 1 is a pattern break: the kid's drink is blocked by a clipboard slam.
 *   Stay    that blocked drink is the open loop; it's paid off in the last shot (he sips).
 *           Nole is identified in 2 s by a lower-third, not a speech.
 *   Finish  beats chain on but/therefore: positive → fix today → BUT no room → therefore the
 *           small unit → BUT bulbs? → therefore 5–7 years → therefore the drink.
 *   Send    the shareable gag: the kid strobes the flow switch until Tony snaps.
 *
 * WHAT IS REAL. People and sets are generated art (scripts/stickman/). The product never is:
 * the 4 GPM and its Light Engine (the ATS pin-fin heatsink) are the manufacturer's CAD,
 * rendered live. The 4 GPM housing is opaque and the CAD has no internals, so "LED on" is
 * light only — beam-cyan spill on the unit and a glow behind it — never drawn parts.
 *
 * CLAIMS (products.ts): `flowSwitch` / `flowSwitchWhy` / `ledLife` are 4 GPM-and-up claims,
 * correct here. The light follows the flow: the drawn stream and the LED share one signal
 * (ledOn), so the gag can't show light without water or water without light.
 * EFFICACY.bacteria is set verbatim on the card. Nole says the lines are flushed and
 * sanitised first; nobody says the restaurant passed a retest.
 *
 * Art & audio: public/stickman/ep02 (→ external drive). Timings: ./ep02-lines.json.
 */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {CARTOON, COLOR, FPS, GRADIENT, RADIUS, TYPE} from '../brand';
import {SANS} from '../fonts';
import {POP, SNAP, rise} from '../motion';
import {CTA, EFFICACY} from '../products';
import {Lockup} from '../ui/Lockup';
import {ModelChip} from '../ui/Pill';
import {Label} from '../ui/Text';
import {Studio} from '../three/Studio';
import {LINEUP, LineupModel, Loaded} from '../three/Lineup';
import {LightEngine4gpm} from '../three/LightEngine';
import {Camera, Caption, GL, Mouths, Plate, Product, Sparkles, f, px, speech, type Line, type MouthSpec, type Say} from './kit';
import LINES_JSON from './ep02-lines.json';
import MOUTHS_JSON from './ep02-mouths.json';

const EP = 'ep02';
const LINES = LINES_JSON as Record<string, Line>;
const {_note: _mouthsNote, ...MOUTHS_RAW} = MOUTHS_JSON;
void _mouthsNote;
const MOUTHS = MOUTHS_RAW as unknown as Record<string, Record<string, MouthSpec>>;
const M4 = LINEUP.find((m) => m.id === 'c-uv200ps-4gpm')!;
const HERO = -0.62;

// ── Timeline: shots are laid out from the clips themselves, gap by gap ─────────────────────

/** [clip id, gap before it (s)]. A shot ends `tail` after its last clip. */
const SHOTS: {beat: string; lines: [string, number][]; tail: number}[] = [
  {beat: 'b1', lines: [['i1', 0], ['t1a', 0.12], ['t1b', 0.14]], tail: 0.18},
  {beat: 'b2', lines: [['t2a', 0.25], ['t2b', 0.1]], tail: 0.15},
  {beat: 'b3', lines: [['t3a', 0.08], ['n0a', 0.15], ['n0b', 0.12]], tail: 0.06},
  {beat: 'b4', lines: [['k1', 0.55], ['n2a', 0.12], ['n2b', 0.08]], tail: 0.12},
  // n3b ("then this goes on the feed") left out for time; the cabinet shot says it.
  {beat: 'b5', lines: [['n3a', 0.1], ['n3c', 0.1], ['n3d', 0.04], ['n3e', 0.12], ['n3f', 0.08], ['k2a', 0.18], ['k2b', 0.06], ['k2c', 0.06], ['k2d', 0.06], ['t6a', 0.55], ['t6b', 0.08]], tail: 0.12},
  {beat: 'b7', lines: [['t4', 0.1], ['n4a', 0.12], ['n4b', 0.25], ['n4c', 0.08], ['t5', 0.15], ['k3', 0.2]], tail: 0.15},
  {beat: 'b6', lines: [['i2b', 0.12]], tail: 0.1},
  {beat: 'b8', lines: [['k4', 0.05]], tail: 0},
];

const SAY: Say[] = [];
const AT: Record<string, number> = {};
const SHOT_AT: number[] = [];
{
  let t = 0;
  for (const s of SHOTS) {
    SHOT_AT.push(t);
    for (const [id, gap] of s.lines) {
      t += gap;
      AT[id] = t;
      // Off-screen speakers (Tony over the fountain close-up) have no mouth in that shot.
      const who = LINES[id].who;
      SAY.push({id, at: t, beat: MOUTHS[s.beat]?.[who] ? s.beat : undefined, who});
      t += LINES[id].dur;
    }
    t += s.tail;
  }
}
const end = (id: string) => AT[id] + LINES[id].dur;
/** Global time of word `i` of a clip (start, or end with `e`). */
const word = (id: string, i: number, e = false) => AT[id] + (e ? LINES[id].words[i].e : LINES[id].words[i].s);

const T = {
  door: SHOT_AT[1], doubt: SHOT_AT[2], reveal: SHOT_AT[3], fountain: SHOT_AT[4], engine: SHOT_AT[5], insp: SHOT_AT[6], sip: SHOT_AT[7],
  unitPop: SHOT_AT[3] + 0.1, take1: SHOT_AT[3] + 0.35,
  enginePop: end('n4a') + 0.08, take2: AT.t5, slam: 0.04, take0: AT.t1b,
  iris: word('k4', 1) - 0.1,
};
const T2 = {card2: T.iris + 0.7};
// The tagline starts under the iris so the card lands on "innovation" and the cut stays ≤ 45 s.
const TAG = T.iris + 0.45;
const OUT = TAG + LINES.tag.dur + 0.15;
export const EP02_FRAMES = f(OUT);
SAY.push({id: 'tag', at: TAG});

/** LED (and stream) state: the flow switch means one signal drives both. */
const ON_SPANS: [number, number][] = [
  [word('n3c', 2, true) - 0.05, word('n3e', 0) + 0.12], // "Pour a drink" … "Stop."
  [AT.k2a, AT.k2b], // "On," … "off,"
  [AT.k2c, AT.k2d], // "on," … "off."
];
const STROBE: [number, number] = [end('k2d') + 0.08, AT.t6a - 0.04];
const ledOn = (g: number) => {
  const t = g / FPS;
  if (t >= STROBE[0] && t < STROBE[1]) return Math.floor((g - f(STROBE[0])) / 3) % 2 === 0;
  return ON_SPANS.some(([a, b]) => t >= a && t < b);
};
const TOGGLES = (() => {
  const out: number[] = [];
  for (const [a, b] of ON_SPANS) out.push(a, b);
  for (let g = f(STROBE[0]); g < f(STROBE[1]); g += 3) out.push(g / FPS);
  return out;
})();

const SFX: {file: string; at: number; onset: number; vol: number; cut?: number; rate?: number}[] = [
  {file: 'pop', at: T.slam, onset: 0.412 / 0.55, vol: 0.9, rate: 0.55, cut: 0.6}, // the clipboard slam: the pop, an octave down
  {file: 'doorbell', at: T.door + 0.05, onset: 0.13, vol: 0.5},
  {file: 'pop', at: T.unitPop, onset: 0.412, vol: 0.8},
  {file: 'sparkle', at: T.unitPop + 0.05, onset: 0.085, vol: 0.45},
  ...TOGGLES.map((at) => ({file: 'pop', at, onset: 0.412 / 2.2, vol: 0.22, rate: 2.2, cut: 0.15})), // switch clicks
  {file: 'pop', at: T.enginePop, onset: 0.412, vol: 0.8},
  {file: 'sparkle', at: T.enginePop + 0.05, onset: 0.085, vol: 0.45},
];

const {openness, captionAt} = speech(LINES, SAY, {'Legion?': 'LEGION?', 'What?': 'WHAT?!', 'LEDs': 'LEDs', '24.': '24', 'Seven': 'SEVEN', 'years?': 'YEARS?!', 'Kid,': 'KID.'});
const span = (a: number, b: number) => ({from: f(a), durationInFrames: f(b) - f(a)});

const ShotMouths: React.FC<{beat: string; from: number; rest?: React.ComponentProps<typeof Mouths>['rest']}> = ({beat, from, rest}) => (
  <Mouths spec={MOUTHS[beat]} beat={beat} shotFrom={f(from)} openness={openness} rest={rest} />
);

// ── Shots ──────────────────────────────────────────────────────────────────────────────────

/** STOP: the clipboard slams on the kid's cup (take on the first frame), the verdict, the take. */
const Shot1: React.FC = () => {
  const take0 = f(T.take0);
  return (
    // b1 is a medium close-up with set colour above and below: start pushed in on the action.
    <Camera dur={f(T.door)} focus={px(400, 620)} zoom={1.16} take={take0}>
      <Plate ep={EP} name="b1_e" />
      <SlamShake />
      <ShotMouths beat="b1" from={0} rest={(who, fr) => (who === 'kid' ? 'O' : who === 'tony' && fr >= take0 ? 'O' : 'mood')} />
    </Camera>
  );
};

/** A 6-frame jolt on the slam — the pattern break of frame 1. */
const SlamShake: React.FC = () => {
  const frame = useCurrentFrame();
  const k = interpolate(frame, [0, 6], [1, 0], {extrapolateRight: 'clamp'});
  if (k <= 0) return null;
  const [cx, cy] = px(175, 760);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = -Math.PI * 0.9 + i * 0.36;
        return <line key={i} x1={cx + Math.cos(a) * 70} y1={cy + Math.sin(a) * 70} x2={cx + Math.cos(a) * (130 + 40 * (1 - k))} y2={cy + Math.sin(a) * (130 + 40 * (1 - k))} stroke={CARTOON.ink} strokeWidth={8} strokeLinecap="round" opacity={k} />;
      })}
    </svg>
  );
};

/** STAY: Nole walks in; the lower-third says who he is in two seconds. Tony begs. */
const Shot2: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const r = rise(frame, fps, {delay: 4, distance: 40, config: SNAP});
  const out = interpolate(frame, [f(T.doubt - T.door) - 8, f(T.doubt - T.door)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <>
      <Camera dur={f(T.doubt - T.door)} focus={px(420, 560)}>
        <Plate ep={EP} name="b2_e" />
        <ShotMouths beat="b2" from={T.door} />
      </Camera>
      <div style={{position: 'absolute', left: 64, top: 1300, display: 'flex', alignItems: 'stretch', fontFamily: SANS, ...r, opacity: (r.opacity as number) * out, boxShadow: '0 18px 40px rgba(19,78,119,0.30)', borderRadius: RADIUS.md, overflow: 'hidden'}}>
        <div style={{background: COLOR.orange, width: 14}} />
        <div style={{background: COLOR.paper, padding: '18px 30px 18px 24px'}}>
          <div style={{fontSize: 58, fontWeight: 800, color: COLOR.blue, lineHeight: 1}}>Nole</div>
          <div style={{...TYPE.label, color: COLOR.ink, marginTop: 8, fontSize: 24} as React.CSSProperties}>CANOPUS · LED UV-C</div>
        </div>
      </div>
    </>
  );
};

const Shot3: React.FC = () => (
  <Camera dur={f(T.reveal - T.doubt)} focus={px(330, 640)}>
    <Plate ep={EP} name="b3_e" />
    <ShotMouths beat="b3" from={T.doubt} />
  </Camera>
);

/** THEREFORE: the real 4 GPM pops onto the counter; Tony and the kid's jaws drop. */
const Shot4: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = f(T.unitPop - T.reveal);
  const take = f(T.take1 - T.reveal);
  const s = spring({frame: frame - pop, fps, config: POP});
  // Sits on the counter between Nole's hands and Tony's (art ≈ 378, 872 = its base).
  // ~285 px tall in frame, set by camera distance (never by `scale`: that's only the pop-in).
  const [bx, by] = px(378, 872);
  const uy = by - 150;
  return (
    <Camera dur={f(T.fountain - T.reveal)} focus={px(400, 760)} take={take}>
      <Plate ep={EP} name="b4_e" />
      <ShotMouths beat="b4" from={T.reveal} rest={(who, fr) => (fr >= take && who !== 'nole' ? 'O' : 'mood')} />
      {frame >= pop && (
        <Product x={bx} y={uy} size={700} halo cam={{pos: [0, 7, 38.5], target: [0, 0, 0], fov: 22}}>
          <group scale={s}>
            <LineupModel model={M4} rotationY={HERO + interpolate(frame, [pop, pop + 150], [-0.45, 0.2])} />
          </group>
        </Product>
      )}
      <Sparkles x={bx} y={uy} r={150} at={pop + 2} />
    </Camera>
  );
};

/**
 * FEEL: the flow switch. The 4 GPM is on the fountain feed in the open cabinet; pour → the
 * soda runs and the LED is on, stop → both off. Then the kid plays with it until Tony snaps.
 */
const Shot5: React.FC = () => {
  const frame = useCurrentFrame();
  const g = frame + f(T.fountain);
  const on = ledOn(g) ? 1 : 0;
  const [ux, uby] = px(400, 1045);
  const uy = uby - 165;
  const tony = f(AT.t6a - T.fountain);
  return (
    <>
      <Camera dur={f(T.engine - T.fountain)} focus={px(300, 760)}>
        <Plate ep={EP} name="b5_e" />
        <Stream on={on} g={g} />
        <ShotMouths beat="b5" from={T.fountain} rest={(who, fr) => (who === 'kid' && fr >= tony ? 'shut' : 'mood')} />
        <div style={{position: 'absolute', left: ux - 340, top: uy - 300, width: 680, height: 600, borderRadius: '50%', background: GRADIENT.beamGlow, opacity: on}} />
        <Product x={ux} y={uy} size={760} cam={{pos: [0, 6, 38], target: [0, 0, 0], fov: 22}}>
          <LineupModel model={M4} rotationY={HERO * 0.7} />
          {/* LED on: beam-cyan spill from inside, onto the housing and the cabinet. Light only. */}
          <pointLight position={[0, 1.5, 3.2]} color={COLOR.beam} intensity={on * 40} distance={16} decay={1.4} />
          <pointLight position={[2.5, 0, 2]} color={COLOR.beam} intensity={on * 18} distance={12} decay={1.8} />
        </Product>
        {/* Bloom over the unit, screen-blended: the light reads as light, not paint. */}
        <div style={{position: 'absolute', left: ux - 220, top: uy - 200, width: 440, height: 400, borderRadius: '50%', background: GRADIENT.beamGlow, mixBlendMode: 'screen', opacity: 0.4 * on}} />
      </Camera>
      <EfficacyCard from={f(end('n3d') - T.fountain)} />
    </>
  );
};

/** The drawn soda: nozzle (art 300, 517) into the kid's cup, on exactly when the LED is. */
const Stream: React.FC<{on: number; g: number}> = ({on, g}) => {
  if (!on) return null;
  const [x, y0] = px(300, 517);
  const [, y1] = px(300, 545);
  const wob = Math.sin(g * 1.9) * 1.5;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x={x - 6 + wob} y={y0} width={12} height={y1 - y0} rx={6} fill={CARTOON.cola} />
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={x - 30 + ((g * 7 + i * 19) % 60)} cy={y1 - 6 - ((g * 3 + i * 7) % 10)} r={4 + (i % 2) * 2} fill={CARTOON.foam} stroke={CARTOON.ink} strokeWidth={1.5} />
      ))}
    </svg>
  );
};

/** EFFICACY.bacteria, verbatim — the Figma educational card, low in frame under the unit. */
const EfficacyCard: React.FC<{from: number}> = ({from}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < from) return null;
  const r = rise(frame, fps, {delay: from, distance: 60, config: SNAP});
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 1520, padding: '26px 36px', borderRadius: RADIUS.lg, background: COLOR.paper, boxShadow: '0 24px 60px rgba(19,78,119,0.28)', fontFamily: SANS, ...r}}>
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

/** BUT bulbs? The real Light Engine pops between Nole's fingers → "SEVEN YEARS?!" take. */
const Shot6: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = f(T.enginePop - T.engine);
  const take = f(T.take2 - T.engine);
  const s = spring({frame: frame - pop, fps, config: POP});
  const [fx, fy] = px(255, 676);
  const ey = fy - 38;
  return (
    <Camera dur={f(T.insp - T.engine)} focus={px(380, 650)} take={take}>
      <Plate ep={EP} name="b7_e" />
      <ShotMouths beat="b7" from={T.engine} rest={(who, fr) => (fr >= take && who === 'tony' ? 'O' : 'mood')} />
      {frame >= pop && (
        <Product x={fx} y={ey} size={420} halo cam={{pos: [0, 10, 22], target: [0, 0, 0], fov: 22}}>
          <LightEngine4gpm tilt={0.3} rotationY={interpolate(frame, [pop, f(T.insp - T.engine)], [-0.9, 0.9])} scale={s} />
        </Product>
      )}
      <Sparkles x={fx} y={ey} r={90} at={pop + 2} />
    </Camera>
  );
};

/** The sceptic turns. */
const Shot7: React.FC = () => (
  <Camera dur={f(T.sip - T.insp)} focus={px(600, 620)}>
    <Plate ep={EP} name="b6_e" />
    <ShotMouths beat="b6" from={T.insp} />
  </Camera>
);

/** FINISH: the loop pays off — he finally drinks. Iris on the sip → brand end card. */
const IRIS_AT = px(505, 688);
const Shot8: React.FC = () => (
  <Camera dur={f(T.iris - T.sip) + 30} focus={IRIS_AT}>
    <Plate ep={EP} name="b8" />
  </Camera>
);

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const IRIS = f(T2.card2 - T.iris);
  const [kx, ky] = IRIS_AT;
  const DISC = {x: 540, y: 900, r: 190};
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
          <Camera dur={60} focus={[kx, ky]}>
            <Plate ep={EP} name="b8" />
          </Camera>
        </AbsoluteFill>
      ) : (
        <div style={{position: 'absolute', left: cx - DISC.r, top: cy - DISC.r, width: DISC.r * 2, height: DISC.r * 2, borderRadius: '50%', background: COLOR.paper, boxShadow: `0 0 0 14px rgba(255,255,255,0.10), 0 0 70px 10px ${COLOR.beam}40, 0 30px 60px rgba(3,20,35,0.45)`}} />
      )}
      {frame >= IRIS && (
        <div style={{position: 'absolute', left: DISC.x - 380, top: DISC.y - 380, opacity: unitIn}}>
          <ThreeCanvas width={760} height={760} gl={GL} camera={{fov: 22, near: 0.1, far: 300, position: [0, 4.5, 39]}} onCreated={({camera}) => camera.lookAt(0, 0, 0)}>
            <Loaded>
              <Studio deep />
              <LineupModel model={M4} rotationY={interpolate(frame, [IRIS, IRIS + 110], [HERO - 0.4, HERO + 0.5])} />
              <pointLight position={[0, 1.5, 3.2]} color={COLOR.beam} intensity={6} distance={14} decay={1.4} />
            </Loaded>
          </ThreeCanvas>
        </div>
      )}
      {t >= 0 && (
        <>
          <div style={{position: 'absolute', top: 420, left: 0, right: 0, display: 'flex', justifyContent: 'center', ...rise(t, fps, {delay: 2, config: POP})}}>
            <Lockup width={400} white />
          </div>
          <div style={{position: 'absolute', top: DISC.y + DISC.r + 54, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <ModelChip style={{fontSize: 34, padding: '10px 24px', ...rise(t, fps, {delay: 10})}}>{`${M4.sku} · ${M4.flow}`}</ModelChip>
            <Label style={{marginTop: 26, color: COLOR.ice, fontSize: 26, ...rise(t, fps, {delay: 14})}}>Beverage dispensers · Food service</Label>
            <div style={{...TYPE.cta, marginTop: 44, padding: '20px 40px', borderRadius: RADIUS.pill, background: COLOR.orange, color: COLOR.paper, display: 'flex', gap: 14, ...rise(t, fps, {delay: 18})} as React.CSSProperties}>
              <span style={{fontWeight: 500}}>{CTA.line}</span>
              <span style={{fontWeight: 800}}>{CTA.target}</span>
            </div>
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ── Assembly ───────────────────────────────────────────────────────────────────────────────

export const Ep02: React.FC = () => (
  <AbsoluteFill style={{background: CARTOON.set, fontFamily: SANS}}>
    <Sequence {...span(0, T.door)}><Shot1 /></Sequence>
    <Sequence {...span(T.door, T.doubt)}><Shot2 /></Sequence>
    <Sequence {...span(T.doubt, T.reveal)}><Shot3 /></Sequence>
    <Sequence {...span(T.reveal, T.fountain)}><Shot4 /></Sequence>
    <Sequence {...span(T.fountain, T.engine)}><Shot5 /></Sequence>
    <Sequence {...span(T.engine, T.insp)}><Shot6 /></Sequence>
    <Sequence {...span(T.insp, T.sip)}><Shot7 /></Sequence>
    <Sequence {...span(T.sip, T.iris)}><Shot8 /></Sequence>
    <Sequence {...span(T.iris, OUT)}><EndCard /></Sequence>
    <Sequence from={0} durationInFrames={f(T.iris)}><Caption captionAt={captionAt} /></Sequence>
    {SAY.map(({id, at}) => (
      <Sequence key={id} from={f(at)} durationInFrames={f(LINES[id].dur) + 2}>
        <Audio src={staticFile(LINES[id].file)} />
      </Sequence>
    ))}
    {SFX.map(({file, at, onset, vol, cut, rate}, i) => {
      const len = cut ?? 1.6;
      return (
        <Sequence key={i} from={Math.max(0, f(at - onset))} durationInFrames={f(len) + f(onset)}>
          <Audio src={staticFile(`stickman/${EP}/sfx/${file}.mp3`)} playbackRate={rate ?? 1} volume={(fr) => vol * interpolate(fr, [f(onset + len) - 4, f(onset + len)], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
        </Sequence>
      );
    })}
  </AbsoluteFill>
);
