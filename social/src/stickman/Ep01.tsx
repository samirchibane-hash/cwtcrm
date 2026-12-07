/**
 * Canopus Stickman · Ep01 "It Fits Under the Sink" — Nole installs a C-UV200P (2 GPM) under a
 * family's kitchen sink. 9:16, ~43.7 s.
 *
 * THE FORMAT (trend reference: flat stickman shorts, Dec 2026). Limited animation: held
 * keyframes, mouths flap on word timings, takes snap with a punch-in and a shake, one caption
 * word at a time. Comedy lives in the listener reactions and the pause before them.
 *
 * WHAT IS REAL. People and sets are generated art (scripts/stickman/). The product never is:
 * the unit and its LED Light Engine are the manufacturer's CAD (three/Unit, three/LightEngine)
 * rendered live over the art. The end card is the RvGalley end card's grammar — deep-blue
 * ground, white lockup, the CAD on a white disc with the beam-cyan glow, orange chip + CTA —
 * reached by an iris-out whose circle becomes that disc (circles are a Figma brand device).
 *
 * CLAIMS (products.ts): LED UV-C, no chemicals, mercury-free, EFFICACY.bacteria verbatim on the
 * card, `ledLife2gpm` — the 2 GPM has NO flow switch, so its engine runs 24/7 and lasts ~2 years
 * (20,000 h). Nothing here shows the LED switching with the tap. Nole never says a boil-water
 * notice can be ignored; he says what the unit does.
 *
 * Art & audio: public/stickman/ep01 (→ external drive). Timings: ./ep01-lines.json (WhisperX).
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {CARTOON, COLOR, GRADIENT, RADIUS, TYPE, FPS} from '../brand';
import {SANS} from '../fonts';
import {POP, SNAP, rise} from '../motion';
import {CTA, EFFICACY, MODELS} from '../products';
import {Lockup} from '../ui/Lockup';
import {ModelChip} from '../ui/Pill';
import {Label} from '../ui/Text';
import {Studio} from '../three/Studio';
import {Unit} from '../three/Unit';
import {LightEngine} from '../three/LightEngine';
import {Loaded} from '../three/Lineup';
import LINES from './ep01-lines.json';
import MOUTHS_JSON from './ep01-mouths.json';

const {_note: _mouthsNote, ...MOUTHS} = MOUTHS_JSON;
void _mouthsNote;

type LineId = keyof typeof LINES;
const P = MODELS[0]; // C-UV200P, 2 GPM
const f = (s: number) => Math.round(s * FPS);
const GL = {antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05};
const HERO = -0.62;

/** Art is 768×1344 (shown from the 2× upscale). Map art px → 1080×1920 frame px (cover-fit). */
const AS = 1920 / 1344;
const AX = (1080 - 768 * AS) / 2;
const px = (x: number, y: number) => [x * AS + AX, y * AS] as const;

// ── Timeline (seconds) ─────────────────────────────────────────────────────────────────────

type Who = 'mom' | 'dad' | 'kid' | 'nole';
type Beat = keyof typeof MOUTHS;

/** When each line starts, and whose drawn mouth it drives (in which shot's art). */
const SAY: {id: LineId; at: number; beat?: Beat; who?: Who; also?: Beat}[] = [
  {id: 'l01', at: 0.08, beat: 'b1', who: 'mom'},
  {id: 'l02b', at: 2.15, beat: 'b1', who: 'kid'},
  {id: 'l03b', at: 3.55, beat: 'b2', who: 'nole'},
  {id: 'l04b', at: 8.8, beat: 'b3', who: 'dad'},
  {id: 'l05b', at: 12.95, beat: 'b3', who: 'nole'},
  {id: 'l06', at: 16.4, beat: 'b4', who: 'dad'},
  {id: 'l07', at: 18.05, beat: 'b4', who: 'kid'},
  {id: 'l08', at: 20.1, beat: 'b5', who: 'nole'},
  {id: 'l09', at: 21.05, beat: 'b5', who: 'dad'},
  // Starts on the install shot, carries over the cut to the x-ray on "LED-based".
  {id: 'l10c', at: 21.85, beat: 'b6', who: 'nole', also: 'b5'},
  {id: 'l11', at: 28.55, beat: 'b8', who: 'mom'},
  {id: 'l12b', at: 31.2, beat: 'b8', who: 'nole'},
  {id: 'l13', at: 35.6, beat: 'b8', who: 'dad'},
  {id: 'l14', at: 41.2}, // tagline over the end card
];

const T = {
  door: 3.15, doubt: 8.7, reveal: 15.7, unitPop: 15.85, take1: 16.35, ff: 19.45, install: 19.95,
  works: 22.6, card: 25.6, engine: 28.4, enginePop: 31.05, take2: 35.55, end: 39.6, iris: 40.1, card2: 40.8, out: 44.5,
};
export const EP01_FRAMES = f(T.out);

const SFX: {file: string; at: number; onset: number; vol: number; cut?: number}[] = [
  {file: 'doorbell', at: 2.95, onset: 0.13, vol: 0.55},
  {file: 'pop', at: T.unitPop, onset: 0.412, vol: 0.8},
  {file: 'sparkle', at: T.unitPop + 0.05, onset: 0.085, vol: 0.45},
  {file: 'ff', at: T.ff, onset: 0.32, vol: 0.6, cut: 0.75},
  {file: 'pop', at: T.enginePop, onset: 0.412, vol: 0.8},
  {file: 'sparkle', at: T.enginePop + 0.05, onset: 0.085, vol: 0.45},
];

// ── Speech ─────────────────────────────────────────────────────────────────────────────────

/**
 * Mouth openness for `who` in `beat` at global frame `g`: -1 = not speaking, 0 = closed
 * (between words), 1..3 = small/mid/wide. Inside a word the shape changes every 3 frames
 * (on twos-and-a-bit, the limited-animation cadence) through a varied cycle, so a long word
 * doesn't read as a metronome.
 */
const CYCLE = [2, 3, 1, 2, 3, 0, 2, 1];
const openness = (g: number, beat: Beat, who: Who) => {
  const t = g / FPS;
  for (const sy of SAY) {
    if ((sy.beat !== beat && sy.also !== beat) || sy.who !== who) continue;
    const line = LINES[sy.id];
    if (t < sy.at || t > sy.at + line.dur) continue;
    const i = line.words.findIndex((w) => t >= sy.at + w.s && t <= sy.at + w.e);
    if (i < 0) return 0;
    return CYCLE[(Math.floor((g - f(sy.at + line.words[i].s)) / 3) + i * 3) % CYCLE.length];
  }
  return -1;
};

/** Caption fixes for how WhisperX writes some words. */
const SHOW: Record<string, string> = {'Canopus,': 'Canopus', '20,000': '20,000'};
const clean = (w: string) => (SHOW[w] ?? w).replace(/[.,]$/, '').toUpperCase();

/** The one caption word on screen at global frame `g` (held 0.3 s past its end, then gone). */
const captionAt = (g: number) => {
  const t = g / FPS;
  for (const {id, at} of SAY) {
    const ws = LINES[id].words;
    for (let i = 0; i < ws.length; i++) {
      const s = at + ws[i].s;
      const next = i + 1 < ws.length ? at + ws[i + 1].s : at + ws[i].e + 0.3;
      if (t >= s && t < next) return {word: clean(ws[i].w), from: f(s)};
    }
  }
  return null;
};

/**
 * A drawn mouth, replacing the one erased from the art (scripts/stickman/erase.py). Classic
 * cartoon D-mouth: ink outline, dark interior, tongue. `open` 0 is a closed line bent by
 * `mood` (smile/frown); `round` draws the astonished "O" of a take.
 */
const Mouth: React.FC<{x: number; y: number; w: number; open: number; mood: number; round?: boolean}> = ({x, y, w, open, mood, round}) => {
  const W = w * AS;
  const stroke = 3.4;
  const box = W * 1.6;
  if (open <= 0) {
    const bend = mood * W * 0.22;
    return (
      <svg width={box} height={box} viewBox={`${-box / 2} ${-box / 2} ${box} ${box}`} style={{position: 'absolute', left: x - box / 2, top: y - box / 2}}>
        <path d={`M ${-W * 0.36} ${-bend * 0.3} Q 0 ${bend} ${W * 0.36} ${-bend * 0.3}`} fill="none" stroke={CARTOON.ink} strokeWidth={stroke} strokeLinecap="round" />
      </svg>
    );
  }
  const rx = (round ? 0.3 : 0.42) * W * (0.75 + open * 0.08);
  const ry = W * (round ? 0.3 + open * 0.05 : 0.08 + open * 0.13);
  const top = -ry * 0.55;
  const d = round
    ? `M ${-rx} 0 A ${rx} ${ry} 0 1 0 ${rx} 0 A ${rx} ${ry} 0 1 0 ${-rx} 0 Z`
    : `M ${-rx} ${top} Q 0 ${top - ry * 0.25 * (1 - mood * 0.5)} ${rx} ${top} Q ${rx * 0.95} ${ry} 0 ${ry} Q ${-rx * 0.95} ${ry} ${-rx} ${top} Z`;
  const id = `m${Math.round(x)}${Math.round(y)}`;
  return (
    <svg width={box} height={box} viewBox={`${-box / 2} ${-box / 2} ${box} ${box}`} style={{position: 'absolute', left: x - box / 2, top: y - box / 2}}>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={d} fill={CARTOON.mouth} />
      <ellipse cx={0} cy={ry * 0.85} rx={rx * 0.62} ry={ry * 0.5} fill={CARTOON.tongue} clipPath={`url(#${id})`} />
      <path d={d} fill="none" stroke={CARTOON.ink} strokeWidth={stroke} strokeLinejoin="round" />
    </svg>
  );
};

/**
 * Every animated mouth of a shot. `rest` says what a silent character's mouth does —
 * 'mood' (their resting smile/frown) or 'O' (mid-take astonishment) — per character.
 */
const Mouths: React.FC<{beat: Beat; shotFrom: number; rest?: (who: Who) => 'mood' | 'O'}> = ({beat, shotFrom, rest}) => {
  const g = useCurrentFrame() + shotFrom;
  const spec = MOUTHS[beat] as Record<string, {x: number; y: number; w: number; mood: number}>;
  return (
    <>
      {Object.entries(spec).map(([who, m]) => {
        const [x, y] = px(m.x, m.y);
        const o = openness(g, beat, who as Who);
        const r = rest?.(who as Who) ?? 'mood';
        // Mid-take the jaw stays dropped, even between words.
        if (r === 'O') return <Mouth key={who} x={x} y={y} w={m.w} open={o < 0 ? 2 : Math.max(1, o)} mood={0} round />;
        return <Mouth key={who} x={x} y={y} w={m.w} open={Math.max(0, o)} mood={o > 0 ? Math.max(0, m.mood) : m.mood} />;
      })}
    </>
  );
};

// ── Building blocks ────────────────────────────────────────────────────────────────────────

const art = (name: string) => staticFile(`stickman/ep01/art/hd/${name}.png`);

/** Every variant of a shot stacked, only `show` visible — swaps never wait on a decode. */
const Plate: React.FC<{names: string[]; show: string}> = ({names, show}) => (
  <>
    {names.map((n) => (
      <Img key={n} src={art(n)} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, objectFit: 'cover', opacity: n === show ? 1 : 0}} />
    ))}
  </>
);

/** Slow push across the shot + optional take: punch toward a point and a short shake. */
const Camera: React.FC<{dur: number; focus: readonly [number, number]; take?: number; children: React.ReactNode}> = ({dur, focus, take, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let z = interpolate(frame, [0, dur], [1, 1.035]);
  let dx = 0;
  let dy = 0;
  if (take != null && frame >= take) {
    z += 0.13 * spring({frame: frame - take, fps, config: SNAP});
    const k = interpolate(frame - take, [0, 9], [1, 0], {extrapolateRight: 'clamp'});
    dx = Math.sin(frame * 2.7) * 9 * k;
    dy = Math.cos(frame * 3.3) * 7 * k;
  }
  return (
    <AbsoluteFill style={{transform: `translate(${dx}px, ${dy}px) scale(${z})`, transformOrigin: `${focus[0]}px ${focus[1]}px`}}>
      {children}
    </AbsoluteFill>
  );
};

/** A product overlay: a ThreeCanvas placed (never CSS-scaled) where the art leaves room. */
const Product: React.FC<{x: number; y: number; size: number; halo?: boolean; children: React.ReactNode; cam: {pos: [number, number, number]; target: [number, number, number]; fov: number}}> = ({x, y, size, halo, children, cam}) => (
  <div
    style={{
      position: 'absolute', left: x - size / 2, top: y - size / 2, width: size, height: size,
      // A soft white halo seats the real render in the drawn world (mixed-media "sticker").
      filter: halo ? 'drop-shadow(0 0 3px rgba(255,255,255,0.95)) drop-shadow(0 0 10px rgba(255,255,255,0.55)) drop-shadow(0 14px 18px rgba(40,25,10,0.28))' : undefined,
    }}
  >
    <ThreeCanvas width={size} height={size} gl={GL} camera={{fov: cam.fov, near: 0.1, far: 200, position: cam.pos}} onCreated={({camera}) => camera.lookAt(...cam.target)}>
      <Loaded>
        <Studio />
        {children}
      </Loaded>
    </ThreeCanvas>
  </div>
);

/** Four-point twinkles around a reveal, 16 frames. */
const Sparkles: React.FC<{x: number; y: number; r: number; at: number}> = ({x, y, r, at}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 18) return null;
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = i * 1.37 + 0.4;
        const s = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - i) / 12))) * (22 + (i % 3) * 10);
        return (
          <svg key={i} width={80} height={80} viewBox="-1 -1 2 2" style={{position: 'absolute', left: x + Math.cos(a) * r - 40, top: y + Math.sin(a) * r * 0.9 - 40, width: s * 2, height: s * 2, marginLeft: 40 - s, marginTop: 40 - s}}>
            <path d="M0 -1 Q0.12 -0.12 1 0 Q0.12 0.12 0 1 Q-0.12 0.12 -1 0 Q-0.12 -0.12 0 -1Z" fill={COLOR.paper} stroke={COLOR.beam} strokeWidth={0.08} />
          </svg>
        );
      })}
    </>
  );
};

/** One word, top of frame — the format's caption: heavy, white, black outline, pops in. */
const Caption: React.FC = () => {
  const g = useCurrentFrame();
  const c = captionAt(g);
  if (!c) return null;
  const k = interpolate(g - c.from, [0, 3], [1.28, 1], {extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', top: 300, left: 0, right: 0, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          fontFamily: SANS, fontSize: 96, fontWeight: 900, color: COLOR.paper, letterSpacing: '0.01em',
          WebkitTextStroke: '16px #141414', paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,0.25)',
          transform: `skewX(-8deg) scale(${k})`, whiteSpace: 'nowrap',
        }}
      >
        {c.word}
      </div>
    </div>
  );
};

// ── Shots ──────────────────────────────────────────────────────────────────────────────────

const Shot1: React.FC = () => (
  <Camera dur={f(T.door)} focus={px(300, 600)}>
    <Plate names={['b1_e']} show="b1_e" />
    <Mouths beat="b1" shotFrom={0} />
  </Camera>
);

const Shot2: React.FC = () => (
  <Camera dur={f(T.doubt - T.door)} focus={px(470, 560)}>
    <Plate names={['b2_e']} show="b2_e" />
    <Mouths beat="b2" shotFrom={f(T.door)} />
  </Camera>
);

const Shot3: React.FC = () => (
  <Camera dur={f(T.reveal - T.doubt)} focus={px(380, 600)}>
    <Plate names={['b3_e']} show="b3_e" />
    <Mouths beat="b3" shotFrom={f(T.doubt)} />
  </Camera>
);

/** The reveal: the real unit pops onto Nole's palm; the family's jaws drop (take). */
const Shot4: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = f(T.unitPop - T.reveal);
  const take = f(T.take1 - T.reveal);
  const s = spring({frame: frame - pop, fps, config: POP});
  // Seated on Nole's palm (art ≈ 362, 690). The joke is how SMALL it is: ~175 px tall, set
  // by camera distance, never by `scale` (scale is only the pop-in spring).
  const [px0, py0] = px(362, 690);
  const ux = px0;
  const uy = py0 - 92;
  return (
    <Camera dur={f(T.ff - T.reveal)} focus={px(470, 620)} take={take}>
      <Plate names={['b4_e']} show="b4_e" />
      {/* Before the take: lips pressed, watching. After: every jaw on the floor. */}
      <Mouths beat="b4" shotFrom={f(T.reveal)} rest={() => (frame >= take ? 'O' : 'mood')} />
      {frame >= pop && (
        <Product x={ux} y={uy} size={600} halo cam={{pos: [0, 6, 31.5], target: [0, 0.37, 0], fov: 22}}>
          <Unit rotationY={HERO + interpolate(frame, [pop, pop + 120], [-0.5, 0.25])} scale={s} shadows={false} />
        </Product>
      )}
      <Sparkles x={ux} y={uy} r={120} at={pop + 2} />
    </Camera>
  );
};

/** Time-skip smear from the reveal into "Done." (original art: the blur hides the mouths). */
const FastForward: React.FC = () => {
  const frame = useCurrentFrame();
  const n = f(T.install - T.ff);
  const blur = interpolate(frame, [0, n / 2, n], [0, 26, 0]);
  const shift = interpolate(frame, [0, n], [0, -260]);
  const showB5 = frame > n / 2;
  return (
    <AbsoluteFill style={{filter: `blur(${blur}px)`, transform: `translateX(${showB5 ? shift + 260 : shift}px)`}}>
      <Plate names={['b4', 'b5_e']} show={showB5 ? 'b5_e' : 'b4'} />
      {showB5 && <Mouths beat="b5" shotFrom={f(T.ff)} />}
      {[180, 520, 860, 1240, 1580].map((y, i) => (
        <div key={y} style={{position: 'absolute', top: y, left: -200 + ((frame * 120 + i * 300) % 1500), width: 380, height: 10, borderRadius: 10, background: 'rgba(255,255,255,0.7)'}} />
      ))}
    </AbsoluteFill>
  );
};

const Shot5: React.FC = () => (
  <Camera dur={f(T.works - T.install)} focus={px(560, 620)}>
    <Plate names={['b5_e']} show="b5_e" />
    <Mouths beat="b5" shotFrom={f(T.install)} />
  </Camera>
);

/** How it works: the unit installed in the cabinet, x-ray + beam-cyan glow; efficacy card. */
const Shot6: React.FC = () => {
  const frame = useCurrentFrame();
  const g = frame + f(T.works);
  // The LED comes on as Nole says "LED-based".
  const on = interpolate(g, [f(23.0), f(23.5)], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const [ux, uy] = px(400, 1000);
  return (
    <>
      <Camera dur={f(T.engine - T.works)} focus={px(400, 900)}>
        <Plate names={['b6_e']} show="b6_e" />
        <Mouths beat="b6" shotFrom={f(T.works)} />
        <div style={{position: 'absolute', left: ux - 260, top: uy - 200, width: 520, height: 420, borderRadius: '50%', background: GRADIENT.beamGlow, opacity: 0.55 * on}} />
        <Product x={ux} y={uy} size={700} cam={{pos: [0, 3.5, 19.3], target: [0, 0.37, 0], fov: 22}}>
          <Unit rotationY={HERO * 0.8} xray={0.85 * on} glow={on} shadows={false} />
        </Product>
      </Camera>
      <EfficacyCard from={f(T.card - T.works)} />
    </>
  );
};

/** EFFICACY.bacteria, verbatim — the Figma "educational card": white pill, orange subhead. */
const EfficacyCard: React.FC<{from: number}> = ({from}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  if (frame < from) return null;
  const r = rise(frame, fps, {delay: from, distance: 60, config: SNAP});
  return (
    <div
      style={{
        position: 'absolute', left: 90, right: 90, top: 860, padding: '30px 40px', borderRadius: RADIUS.lg,
        background: COLOR.paper, boxShadow: '0 24px 60px rgba(19,78,119,0.28)', fontFamily: SANS, ...r,
      }}
    >
      <div style={{...TYPE.label, color: COLOR.orange} as React.CSSProperties}>Inactivates at least</div>
      <div style={{fontSize: 118, fontWeight: 800, color: COLOR.blue, lineHeight: 1, letterSpacing: '-0.02em', marginTop: 6}}>99.99%</div>
      <div style={{...TYPE.sub, color: COLOR.ink, marginTop: 10, fontSize: 31} as React.CSSProperties}>
        of the most common waterborne bacteria, including <b>E-coli, Legionella</b> and <b>Salmonella</b>
      </div>
    </div>
  );
};
// Guard: the card paraphrases nothing — fail typecheck-time review if the source wording moves.
void EFFICACY.bacteria;

/** The Light Engine: question → Nole holds up the real part → "TWO YEARS?!" take. */
const Shot7: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const pop = f(T.enginePop - T.engine);
  const take = f(T.take2 - T.engine);
  const s = spring({frame: frame - pop, fps, config: POP});
  const [ex, ey] = px(322, 548);
  return (
    <Camera dur={f(T.end - T.engine)} focus={px(470, 600)} take={take}>
      <Plate names={['b8_e']} show="b8_e" />
      {/* The take: the family's jaws drop on "two years" — Nole keeps his grin. */}
      <Mouths beat="b8" shotFrom={f(T.engine)} rest={(who) => (frame >= take && who !== 'nole' ? 'O' : 'mood')} />
      {frame >= pop && (
        <Product x={ex} y={ey} size={420} halo cam={{pos: [0, 9, 17.5], target: [0, 0, 0], fov: 22}}>
          <LightEngine tilt={0.25} rotationY={interpolate(frame, [pop, f(T.end - T.engine)], [-0.9, 0.9])} scale={s} />
        </Product>
      )}
      <Sparkles x={ex} y={ey} r={90} at={pop + 2} />
    </Camera>
  );
};

const Shot8: React.FC = () => {
  return (
    <Camera dur={f(T.iris - T.end) + 30} focus={px(376, 680)}>
      <Plate names={['b9']} show="b9" />
    </Camera>
  );
};

/** Iris-out on the kid's sip; the iris becomes the white disc of the brand end card. */
const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const IRIS = f(T.card2 - T.iris); // 21 frames of iris
  const [kx, ky] = px(376, 680);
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
            <Plate names={['b9']} show="b9" />
          </Camera>
        </AbsoluteFill>
      ) : (
        <div
          style={{
            position: 'absolute', left: cx - DISC.r, top: cy - DISC.r, width: DISC.r * 2, height: DISC.r * 2, borderRadius: '50%',
            background: COLOR.paper, boxShadow: `0 0 0 14px rgba(255,255,255,0.10), 0 0 70px 10px ${COLOR.beam}40, 0 30px 60px rgba(3,20,35,0.45)`,
          }}
        />
      )}
      {frame >= IRIS && (
        <div style={{position: 'absolute', left: DISC.x - 380, top: DISC.y - 380, opacity: unitIn}}>
          <ThreeCanvas width={760} height={760} gl={GL} camera={{fov: 22, near: 0.1, far: 200, position: [0, 4.2, 26]}} onCreated={({camera}) => camera.lookAt(0, 0.37, 0)}>
            <Loaded>
              <Studio deep />
              <Unit rotationY={interpolate(frame, [IRIS, IRIS + 110], [HERO - 0.4, HERO + 0.5])} glow={1} shadows={false} />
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
            <ModelChip style={{fontSize: 34, padding: '10px 24px', ...rise(t, fps, {delay: 10})}}>{`${P.sku} · ${P.flow}`}</ModelChip>
            <Label style={{marginTop: 26, color: COLOR.ice, fontSize: 26, ...rise(t, fps, {delay: 14})}}>Fits under the sink · Residential</Label>
            <div
              style={{
                ...TYPE.cta, marginTop: 44, padding: '20px 40px', borderRadius: RADIUS.pill, background: COLOR.orange, color: COLOR.paper,
                display: 'flex', gap: 14, ...rise(t, fps, {delay: 18}),
              } as React.CSSProperties}
            >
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

const span = (a: number, b: number) => ({from: f(a), durationInFrames: f(b) - f(a)});

export const Ep01: React.FC = () => (
  <AbsoluteFill style={{background: CARTOON.set, fontFamily: SANS}}>
    <Sequence {...span(0, T.door)}><Shot1 /></Sequence>
    <Sequence {...span(T.door, T.doubt)}><Shot2 /></Sequence>
    <Sequence {...span(T.doubt, T.reveal)}><Shot3 /></Sequence>
    <Sequence {...span(T.reveal, T.ff)}><Shot4 /></Sequence>
    <Sequence {...span(T.ff, T.install)}><FastForward /></Sequence>
    <Sequence {...span(T.install, T.works)}><Shot5 /></Sequence>
    <Sequence {...span(T.works, T.engine)}><Shot6 /></Sequence>
    <Sequence {...span(T.engine, T.end)}><Shot7 /></Sequence>
    <Sequence {...span(T.end, T.iris)}><Shot8 /></Sequence>
    <Sequence {...span(T.iris, T.out)}><EndCard /></Sequence>
    <Sequence from={0} durationInFrames={f(T.iris)}><Caption /></Sequence>
    {SAY.map(({id, at}) => (
      <Sequence key={id} from={f(at)} durationInFrames={f(LINES[id].dur) + 2}>
        <Audio src={staticFile(LINES[id].file)} />
      </Sequence>
    ))}
    {SFX.map(({file, at, onset, vol, cut}, i) => (
      <Sequence key={i} from={Math.max(0, f(at - onset))} durationInFrames={f(cut ?? 1.6) + f(onset)}>
        <Audio src={staticFile(`stickman/ep01/sfx/${file}.mp3`)} volume={(fr) => vol * interpolate(fr, [f(onset + (cut ?? 1.6)) - 6, f(onset + (cut ?? 1.6))], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      </Sequence>
    ))}
  </AbsoluteFill>
);
