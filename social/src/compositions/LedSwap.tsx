import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, Sequence} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {Canvas} from '../ui/Canvas';
import {COLOR, LAYOUT, RADIUS} from '../brand';
import {ramp, rise, SNAP} from '../motion';
import {Lockup} from '../ui/Lockup';
import {ModelChip} from '../ui/Pill';
import {Studio} from '../three/Studio';
import {CameraRig} from '../three/CameraRig';
import {LINEUP, LineupModel, CadModel, Loaded} from '../three/Lineup';

const GL = {antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05};
export const U10 = LINEUP.find((m) => m.id === 'c-uv200u-10gpm') as CadModel;

/** Part-identification view: candidate solids colour-coded. Not a deliverable. */
const DEBUG_TINT: Record<string, string> = {
  'CPS-0593': '#ff3b30',
  'PF11MF-632-0BL': '#ffd60a',
  'ATS-07A-136-C2-R0': '#34c759',
  'CPS-0535': '#ff2dff',
  'CPS-0536': '#ff2dff',
  'TPS-125': '#00e5ff',
  '91111A124': '#ff9500',
  'CPS-0594_M5 X 180mm': '#8e44ad',
  'CPS-0530': '#8b5a2b',
  'CPS-0599': '#ff8fab',
  'CPS-0590': '#b8ff3b',
  'CPS-0589': '#1d3557',
  '97654A344_97654A344': '#ffffff',
  'CPS-0452': '#000000',
};

export const LedSwapDebug: React.FC<{hideHood?: boolean; side?: number}> = ({hideHood, side = -1}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return (
    <Canvas>
      <ThreeCanvas width={width} height={height} shadows gl={GL} camera={{fov: 26, near: 0.1, far: 300}}>
        <CameraRig keys={[{f: 0, pos: [side * 13, 11, 18], target: [0, 1.2, 0], fov: 30}]} frame={frame} />
        <Studio shadowSize={8} />
        <Loaded>
          <LineupModel
            model={U10}
            floor
            hide={(p) => !!hideHood && (p === 'CPS-0593' || p === 'CPS-0452')}
            tint={(p) => DEBUG_TINT[p]}
          />
        </Loaded>
      </ThreeCanvas>
    </Canvas>
  );
};

/* ───────────────────────── The swap film ───────────────────────── */


/**
 * C-UV200u (10 GPM) — LED Light Engine replacement, from the manufacturer's CAD.
 * Choreography follows Samir's screen recording (2026-11-08) of the real procedure:
 *   1 two thumb screws on the hood back out (captive — they ride with the hood)
 *   2 the hood hinges up and back about its rear shoulder screws
 *   3 two inner thumb screws on the engine bracket back out (captive too)
 *   4 the LED Light Engine lifts out          5 the new one drops in
 *   6 screws in, hood down, screws in
 *
 * PART MAP (identified with Dev-LedSwap-Debug, raw CAD space, front = −X, up = +Y):
 *   hood           CPS-0593#319 (+ label plate CPS-0452)
 *   hood screws    CPS-0593#317, #318 — the black knobs on the product photo
 *   hinge          97654A344 #482/#488, axis ∥ Z through (2.2, 3.415)
 *   engine         ATS-07A-136-C2-R0 (152 pin fins) + bracket CPS-0530#62
 *   inner screws   PF11MF-632-0BL #68/#69 (PennEngineering captive thumb screws)
 * NOT IN THE CAD: the engine's LED board/base plate and its wiring harness. Nothing is
 * drawn in their place — the pin fins and the bracket ARE the engine on screen.
 */
export const SWAP = {
  hold: 24,
  screwsOut: [24, 62],
  hoodUp: [66, 110],
  innerOut: [114, 150],
  lift: [154, 184],
  exit: [184, 212],
  drop: [220, 254],
  seat: [254, 266],
  innerIn: [270, 302],
  hoodDown: [306, 346],
  screwsIn: [350, 384],
  total: 450,
} as const;

const HINGE = new THREE.Vector3(2.2, 3.415, 0);
const HOOD_OPEN = THREE.MathUtils.degToRad(-104);
const HOOD_SCREWS: Record<string, THREE.Vector3> = {
  'CPS-0593#317': new THREE.Vector3(-3.61, 2.035, -2.685),
  'CPS-0593#318': new THREE.Vector3(-3.61, 2.035, 2.685),
};
const INNER_SCREWS: Record<string, THREE.Vector3> = {
  'PF11MF-632-0BL#68': new THREE.Vector3(-2.66, 2.465, -1.935),
  'PF11MF-632-0BL#69': new THREE.Vector3(-2.66, 2.465, 1.935),
};
const BACK_OUT = 0.28; // inches a captive thumb screw travels when released
const TURNS = 3;

const isHood = (p: string, k: string) => (p === 'CPS-0593' && k.endsWith('#319')) || p === 'CPS-0452';
const isEngine = (p: string, k: string) => p === 'ATS-07A-136-C2-R0' || k === 'CPS-0530#62' || p === 'PF11MF-632-0BL';

const M = () => new THREE.Matrix4();
const T = (x: number, y: number, z: number) => M().makeTranslation(x, y, z);
const about = (c: THREE.Vector3, r: THREE.Matrix4) => T(c.x, c.y, c.z).multiply(r).multiply(T(-c.x, -c.y, -c.z));

/** A thumb screw `s` (0 seated → 1 released): spins about X and backs out toward the front. */
const screw = (c: THREE.Vector3, s: number) =>
  T(-BACK_OUT * s, 0, 0).multiply(about(c, M().makeRotationX(-s * TURNS * Math.PI * 2)));

const between = (f: number, [a, b]: readonly [number, number]) => ramp(f, a, b);

export const swapPose = (f: number) => {
  const released = between(f, SWAP.screwsOut) - between(f, SWAP.screwsIn);
  const open = between(f, SWAP.hoodUp) - between(f, SWAP.hoodDown);
  const inner = between(f, SWAP.innerOut) - between(f, SWAP.innerIn);
  const hood = about(HINGE, M().makeRotationZ(HOOD_OPEN * open));

  // Engine: lift straight up, leave toward the viewer; the new one drops in from above and seats.
  let engine: THREE.Matrix4;
  if (f < SWAP.exit[1]) {
    const up = 3.4 * between(f, SWAP.lift);
    const out = between(f, SWAP.exit);
    engine = T(-16 * out, up + 7 * out, 0);
  } else if (f < SWAP.drop[0]) {
    engine = T(0, 40, 0); // off frame between the two engines
  } else {
    const drop = between(f, SWAP.drop);
    const seat = between(f, SWAP.seat);
    engine = T(0, 3.4 + 14 * (1 - drop) - 3.4 * seat, 0);
  }

  return (part: string, key: string): THREE.Matrix4 | undefined => {
    if (HOOD_SCREWS[key]) return hood.clone().multiply(screw(HOOD_SCREWS[key], released));
    if (isHood(part, key)) return hood;
    if (INNER_SCREWS[key]) return engine.clone().multiply(screw(INNER_SCREWS[key], inner));
    if (isEngine(part, key)) return engine;
    return undefined;
  };
};

/** Scene-space camera (front = +Z). Hero ¾ → over the open bay → back to hero. */
type V3 = [number, number, number];
const SWAP_CAM: {f: number; pos: V3; target: V3; fov: number; shift: [number, number]}[] = [
  {f: 0, pos: [-17, 9, 23], target: [0, 0.6, 0], fov: 30, shift: [0, 60]},
  {f: SWAP.hold, pos: [-16, 9.5, 22], target: [0, 0.8, 0], fov: 30, shift: [0, 60]},
  // Open: the hood stands ~10" over the base, so the lens backs off and looks down into the bay.
  {f: SWAP.hoodUp[1], pos: [-21, 19, 28], target: [0, 2.6, 0], fov: 32, shift: [0, 90]},
  {f: SWAP.innerOut[0], pos: [-19, 18, 26], target: [0, 2.4, 0], fov: 31, shift: [0, 90]},
  {f: SWAP.seat[1], pos: [-20, 19, 27], target: [0, 2.6, 0], fov: 32, shift: [0, 90]},
  {f: SWAP.hoodDown[1], pos: [-17, 10, 23], target: [0, 0.8, 0], fov: 30, shift: [0, 60]},
  {f: SWAP.total, pos: [-12, 8, 25], target: [0, 0.8, 0], fov: 29, shift: [0, 60]},
];

/** Step captions — the procedure in the recording, in plain words. No claims. */
const STEPS: {from: number; to: number; n: string; text: string}[] = [
  {from: 18, to: 64, n: '1', text: 'Loosen two thumb screws'},
  {from: 64, to: 112, n: '2', text: 'Lift the hood'},
  {from: 112, to: 152, n: '3', text: 'Loosen two inner thumb screws'},
  {from: 152, to: 216, n: '4', text: 'Unplug and lift out the LED Light Engine'},
  {from: 216, to: 268, n: '5', text: 'Drop in the new one'},
  {from: 268, to: 388, n: '6', text: 'Screws in, hood down'},
];

const StepCaption: React.FC<{n: string; text: string; duration: number}> = ({n, text, duration}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const out = interpolate(f, [duration - 6, duration], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const r = rise(f, fps, {config: SNAP, distance: 18});
  return (
    <div
      style={{
        position: 'absolute',
        left: LAYOUT.gutter,
        bottom: 84,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        padding: '14px 28px 14px 14px',
        borderRadius: RADIUS.pill,
        background: COLOR.paper,
        border: `1.5px solid ${COLOR.line}`,
        boxShadow: '0 12px 30px rgba(28,102,152,0.14)',
        ...r,
        opacity: r.opacity * out,
      }}
    >
      <span
        style={{
          width: 46,
          height: 46,
          borderRadius: 999,
          background: COLOR.orange,
          color: COLOR.paper,
          fontWeight: 800,
          fontSize: 26,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {n}
      </span>
      <span style={{fontSize: 30, fontWeight: 600, color: COLOR.blue}}>{text}</span>
    </div>
  );
};

/** The 3D scene alone — the LedLife ad embeds this. */
export const SwapScene: React.FC<{frame: number}> = ({frame}) => {
  const {width, height} = useVideoConfig();
  const pose = swapPose(frame);
  return (
    <ThreeCanvas width={width} height={height} shadows gl={GL} camera={{fov: 30, near: 0.1, far: 300}}>
      <CameraRig keys={SWAP_CAM} frame={frame} />
      <Studio shadowSize={10} />
      <Loaded>
        <LineupModel model={U10} floor pose={pose} />
      </Loaded>
    </ThreeCanvas>
  );
};

/** Standalone review cut: the film, a lockup, the model chip and the step captions. */
export const LedSwapFilm: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <Canvas>
      <SwapScene frame={frame} />
      <Lockup width={250} style={{position: 'absolute', top: 70, left: LAYOUT.gutter}} />
      <ModelChip style={{position: 'absolute', top: 82, right: LAYOUT.gutter}}>
        {U10.sku} · {U10.flow}
      </ModelChip>
      {STEPS.map((s) => (
        <Sequence key={s.n} from={s.from} durationInFrames={s.to - s.from} layout="none">
          <StepCaption n={s.n} text={s.text} duration={s.to - s.from} />
        </Sequence>
      ))}
    </Canvas>
  );
};
