import React, {useMemo} from 'react';
import * as THREE from 'three';
import {ContactShadows, RoundedBox} from '@react-three/drei';
import {COLOR, MATERIAL} from '../brand';
import {FlowLine, pipe} from './Flow';
import {Unit, UNIT} from './Unit';

/**
 * The set: an RV galley sink cabinet, cut away at the face frame, with a 3-stage
 * tankless RO and the C-UV200P as the final stage before the dedicated RO faucet.
 *
 * Scene units are inches, so every prop is at the size it is in a real coach: a 28"-wide
 * galley base, 10" RO sumps, a 12×10" RV basin. The unit is NOT scaled up for drama —
 * the CAD is 3.6" tall and it stays 3.6" tall. An OEM engineer knows how big a 10"
 * housing is, and a hero-sized unit next to one reads as a lie. The camera does the
 * work of making it big instead.
 *
 * The RO is pre-treatment context only — deliberately unlabelled; the story is the unit.
 * Only the C-UV200P is real hardware. Everything else is deliberately generic and drawn
 * in the brand palette — no RO brand, no pump brand, no faucet brand.
 *
 * Axes: +X right, +Y up, +Z toward the viewer. Cabinet floor at y=0, back wall at z=-10.
 */

// ── Layout (inches) ────────────────────────────────────────────────────────────────
const W = 14; // half interior width
const BACK = -10;
const FRONT = 6;
const COUNTER = 22; // underside of countertop
const TOP = 23.5; // countertop surface
const SUMP_Z = -7.6;
const SUMPS = [-11.6, -7.7, -3.8];
const HEAD_Y = 13.2;
const BASIN = {x0: -1.8, x1: 9.8, z0: -6.3, z1: 3.3, bottom: 16};
const DRAIN = {x: 4, z: -1.5};
const RO_FAUCET = {x: 8.8, z: -8.9};

/** C-UV200P position: bracket flush to the back wall, ports below the P-trap. */
export const UNIT_AT = new THREE.Vector3(7.5, 7.5, BACK - UNIT.back + 0.02);
const inletWorld = UNIT_AT.clone().add(UNIT.inlet);
const outletWorld = UNIT_AT.clone().add(UNIT.outlet);

/** The spout tip, where the stream starts. */
export const SPOUT = new THREE.Vector3(RO_FAUCET.x, 28.9, RO_FAUCET.z + 4.6);

/** Points of interest the camera and labels aim at. */
export const MARKS = {
  unit: UNIT_AT.clone().add(new THREE.Vector3(0, 0.35, 0)),
  ro: new THREE.Vector3(-7.7, 9, SUMP_Z),
  faucet: new THREE.Vector3(RO_FAUCET.x, 26.5, RO_FAUCET.z + 2),
  pump: new THREE.Vector3(-8, 1.8, -3),
  center: new THREE.Vector3(0, 13, -2),
};

// ── Plumbing routes ────────────────────────────────────────────────────────────────
const ROUTES = {
  supply: pipe([
    [-W, 1.9, -3],
    [-11.6, 1.9, -3],
  ]),
  /** Kitchen variant: no 12 V pump — the supply comes out of the wall at a shutoff. */
  kitchenSupply: pipe([
    [-13.3, 2.6, BACK + 0.2],
    [-13.3, 2.6, SUMP_Z],
    [-13.3, 13.9, SUMP_Z],
    [-12.95, 13.9, SUMP_Z],
  ]),
  pumpToRo: pipe([
    [-11.9, 2.6, -3],
    [-13.3, 2.6, -3],
    [-13.3, 2.6, SUMP_Z],
    [-13.3, 13.9, SUMP_Z],
    [-12.95, 13.9, SUMP_Z],
  ]),
  sedToCarbon: pipe([
    [SUMPS[0], 14.1, SUMP_Z + 1.65],
    [SUMPS[0], 14.1, SUMP_Z + 3.1],
    [SUMPS[1], 14.1, SUMP_Z + 3.1],
    [SUMPS[1], 14.1, SUMP_Z + 1.65],
  ], 0.7),
  carbonToMembrane: pipe([
    [SUMPS[1], 13.7, SUMP_Z + 1.65],
    [SUMPS[1], 13.7, SUMP_Z + 3.5],
    [SUMPS[2], 13.7, SUMP_Z + 3.5],
    [SUMPS[2], 13.7, SUMP_Z + 1.65],
  ], 0.7),
  /** RO product → C-UV200P inlet. The last run is what connects on install. */
  product: pipe([
    [-2.15, 13.9, SUMP_Z],
    [0.6, 13.9, SUMP_Z],
    [0.6, inletWorld.y, SUMP_Z],
    [0.6, inletWorld.y, inletWorld.z],
    [inletWorld.x - 0.02, inletWorld.y, inletWorld.z],
  ]),
  /** C-UV200P outlet → dedicated RO faucet. */
  toFaucet: pipe([
    [outletWorld.x + 0.02, outletWorld.y, outletWorld.z],
    [11.2, outletWorld.y, outletWorld.z],
    [11.2, 19.4, outletWorld.z],
    [RO_FAUCET.x, 19.4, outletWorld.z],
    [RO_FAUCET.x, COUNTER + 0.2, outletWorld.z],
  ]),
  waste: pipe([
    [SUMPS[2], 12.6, SUMP_Z + 1.5],
    [SUMPS[2], 12.6, -3.2],
    [DRAIN.x - 0.8, 12.6, -3.2],
    [DRAIN.x - 0.8, 12.6, DRAIN.z],
  ], 0.6),
};

/** Path of the water through the chamber, in unit space: in low, up under the head, out low. */
export const CHAMBER = pipe(
  [
    [UNIT.inlet.x, UNIT.inlet.y, UNIT.inlet.z],
    [-0.35, UNIT.inlet.y, UNIT.inlet.z],
    [-0.35, 0.95, 0.35],
    [0.35, 0.95, -0.35],
    [0.35, UNIT.outlet.y, UNIT.outlet.z],
    [UNIT.outlet.x, UNIT.outlet.y, UNIT.outlet.z],
  ],
  0.3,
);
export const CHAMBER_TREAT_FROM = CHAMBER.getLength() * 0.45;

/** Lengths the composition needs to time the treated-water front. */
export const ROUTE_LENGTH = {
  product: ROUTES.product.getLength(),
  toFaucet: ROUTES.toFaucet.getLength(),
};

export type GalleyState = {
  /** 0 = unit held above frame, 1 = seated on the wall. */
  drop: number;
  /** 0–1: the two tube ends reach into the ports. */
  connect: number;
  /** 0–1: orange dashed outline of the empty slot. */
  ghost: number;
  /** 0–1: RO faucet lever. */
  lever: number;
  /** Inches the water has travelled since the tap opened. */
  travel: number;
  glow: number;
  xray: number;
  /** Inches of the faucet line holding treated water (-1 = none). */
  treatedTo: number;
  /** 0–1: faucet stream. */
  stream: number;
  /** 0–1: the stream is treated water. */
  streamTreated: number;
};

/**
 * `rv` is the coach galley (12 V pump, push-latch door). `kitchen` is the same cut-away
 * as a home sink base: supply from a wall shutoff, no pump, no latch.
 */
export const Galley: React.FC<{s: GalleyState; variant?: 'rv' | 'kitchen'}> = ({s, variant = 'rv'}) => {
  const rv = variant === 'rv';
  const productBuild = 0.8 + 0.2 * s.connect;
  const faucetBuild = 0.9 + 0.1 * s.connect;
  const unitLift = (1 - s.drop) * 30;

  return (
    <group>
      <ContactShadows position={[0, -0.76, -1]} scale={[46, 30]} blur={2.8} opacity={0.35} far={12} resolution={512} />
      <Cabinet latch={rv} />
      <Sink />
      <Faucets lever={s.lever} />
      <RoSystem />
      {rv ? <Pump /> : <WallValve at={[-13.3, 2.6, BACK + 0.2]} />}

      {rv && <FlowLine curve={ROUTES.supply} travel={s.travel} />}
      <FlowLine curve={rv ? ROUTES.pumpToRo : ROUTES.kitchenSupply} travel={s.travel} />
      <FlowLine curve={ROUTES.sedToCarbon} travel={s.travel} />
      <FlowLine curve={ROUTES.carbonToMembrane} travel={s.travel} />
      <FlowLine curve={ROUTES.waste} radius={0.14} quiet />
      <FlowLine curve={ROUTES.product} build={productBuild} fill={1} travel={s.travel} openEnd={s.connect < 1} />
      <ReversedFaucetLine build={faucetBuild} travel={s.travel} treatedTo={s.treatedTo} open={s.connect < 1} />

      {s.drop > 0.001 && (
        <Unit position={[UNIT_AT.x, UNIT_AT.y + unitLift, UNIT_AT.z]} glow={s.glow} xray={s.xray} />
      )}
      {/*
        Water through the chamber while it's x-rayed: dots only, no pipework, because the
        CAD has no internals and we don't invent them. They turn beam-cyan after passing
        under the LED head, and only once it's on.
      */}
      {s.xray > 0.05 && (
        <group position={UNIT_AT}>
          <FlowLine
            curve={CHAMBER}
            radius={0.2}
            spacing={0.42}
            travel={s.travel * 0.6}
            dotsOnly
            dotOpacity={s.xray}
            treatedFrom={s.glow > 0.5 ? CHAMBER_TREAT_FROM : -1}
          />
        </group>
      )}
      <Ghost opacity={s.ghost} />
      <Stream amount={s.stream} treated={s.streamTreated} />

    </group>
  );
};

/**
 * The faucet line grows *from* the unit side on install, so it's drawn reversed: the
 * tube starts at the faucet and its last 10% reaches down into the outlet port. The
 * treated front still has to be measured from the unit, so it's flipped back here.
 */
const reversedFaucet = (() => {
  const pts = ROUTES.toFaucet.getSpacedPoints(400).reverse();
  return new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0);
})();
const ReversedFaucetLine: React.FC<{build: number; travel: number; treatedTo: number; open: boolean}> = ({
  build,
  travel,
  treatedTo,
  open,
}) => {
  const L = ROUTE_LENGTH.toFaucet;
  return (
    <FlowLine
      curve={reversedFaucet}
      build={build}
      travel={-travel}
      treatedTo={-1}
      treatedFrom={treatedTo < 0 ? -1 : L - treatedTo}
      openEnd={open}
    />
  );
};

// ── Set pieces ─────────────────────────────────────────────────────────────────────

const paper = {color: COLOR.paper, roughness: 0.75};
/** Interior walls sit one step darker than the white hardware so the sumps separate. */
const wall = {color: COLOR.line, roughness: 0.9};

const Cabinet: React.FC<{latch: boolean}> = ({latch}) => (
  <group>
    {/* floor, back wall, side walls — the box the cut-away reveals */}
    <mesh position={[0, -0.375, (BACK + FRONT) / 2]} receiveShadow>
      <boxGeometry args={[W * 2 + 1.5, 0.75, FRONT - BACK + 0.75]} />
      <meshStandardMaterial {...paper} />
    </mesh>
    <mesh position={[0, COUNTER / 2, BACK - 0.375]} receiveShadow>
      <boxGeometry args={[W * 2 + 1.5, COUNTER, 0.75]} />
      <meshStandardMaterial {...wall} />
    </mesh>
    {[-1, 1].map((side) => (
      <mesh key={side} position={[side * (W + 0.375), COUNTER / 2, (BACK + FRONT) / 2]} receiveShadow castShadow>
        <boxGeometry args={[0.75, COUNTER, FRONT - BACK + 0.75]} />
        <meshStandardMaterial {...paper} />
      </mesh>
    ))}
    {/* face frame: top rail and toe kick, radiused the way coach cabinetry is */}
    <RoundedBox args={[W * 2 + 1.5, 2.4, 0.9]} radius={0.35} smoothness={4} position={[0, COUNTER - 1.2, FRONT]} castShadow>
      <meshStandardMaterial {...paper} />
    </RoundedBox>
    <RoundedBox args={[W * 2 + 1.5, 1.6, 0.9]} radius={0.35} smoothness={4} position={[0, 0.4, FRONT]}>
      <meshStandardMaterial {...paper} />
    </RoundedBox>
    {/* open door, hinged on the right stile, swung past 90° */}
    <group position={[W + 0.75, 1.2, FRONT + 0.45]} rotation={[0, 2.05, 0]}>
      {/* No castShadow: at this swing its shadow lands on the back wall as a big grey wedge. */}
      <RoundedBox args={[13.5, COUNTER - 3.6, 0.75]} radius={0.3} smoothness={4} position={[-6.75, (COUNTER - 3.6) / 2, 0]}>
        <meshStandardMaterial {...paper} />
      </RoundedBox>
      {/* push-button latch — the RV tell */}
      {latch && <mesh position={[-12.4, COUNTER - 5.6, 0.42]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.55, 0.55, 0.2, 32]} />
        <meshStandardMaterial color={MATERIAL.steel} metalness={0.7} roughness={0.3} />
      </mesh>}
    </group>
    <Countertop />
  </group>
);

const roundedRect = (x0: number, y0: number, x1: number, y1: number, r: number, path: THREE.Path) => {
  path.moveTo(x0 + r, y0);
  path.lineTo(x1 - r, y0);
  path.quadraticCurveTo(x1, y0, x1, y0 + r);
  path.lineTo(x1, y1 - r);
  path.quadraticCurveTo(x1, y1, x1 - r, y1);
  path.lineTo(x0 + r, y1);
  path.quadraticCurveTo(x0, y1, x0, y1 - r);
  path.lineTo(x0, y0 + r);
  path.quadraticCurveTo(x0, y0, x0 + r, y0);
  return path;
};

/** Shape space is (x, -z): extruding along +Z and rotating -90° about X lays it flat. */
const Countertop: React.FC = () => {
  const geometry = useMemo(() => {
    const shape = roundedRect(-W - 1, -(FRONT + 1.2), W + 1, -BACK, 1.1, new THREE.Shape()) as THREE.Shape;
    shape.holes.push(roundedRect(BASIN.x0, -BASIN.z1, BASIN.x1, -BASIN.z0, 1.4, new THREE.Path()));
    return new THREE.ExtrudeGeometry(shape, {depth: TOP - COUNTER, bevelEnabled: true, bevelThickness: 0.2, bevelSize: 0.2, bevelSegments: 3, curveSegments: 24});
  }, []);
  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]} position={[0, COUNTER, 0]} castShadow receiveShadow>
      <meshStandardMaterial color={COLOR.paper} roughness={0.5} />
    </mesh>
  );
};

// Satin, not chrome — chrome reflects the empty studio and renders near-black.
const steel = {color: MATERIAL.steel, metalness: 0.45, roughness: 0.3};

const Sink: React.FC = () => {
  const walls = useMemo(() => {
    const outer = roundedRect(BASIN.x0, -BASIN.z1, BASIN.x1, -BASIN.z0, 1.4, new THREE.Shape()) as THREE.Shape;
    outer.holes.push(roundedRect(BASIN.x0 + 0.1, -BASIN.z1 + 0.1, BASIN.x1 - 0.1, -BASIN.z0 - 0.1, 1.3, new THREE.Path()));
    return new THREE.ExtrudeGeometry(outer, {depth: COUNTER - BASIN.bottom + 0.2, bevelEnabled: false, curveSegments: 24});
  }, []);
  const floor = useMemo(() => {
    const s = roundedRect(BASIN.x0, -BASIN.z1, BASIN.x1, -BASIN.z0, 1.4, new THREE.Shape()) as THREE.Shape;
    return new THREE.ShapeGeometry(s, 24);
  }, []);
  return (
    <group>
      <mesh geometry={walls} rotation={[-Math.PI / 2, 0, 0]} position={[0, BASIN.bottom, 0]} castShadow receiveShadow>
        <meshStandardMaterial {...steel} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, BASIN.bottom, 0]} receiveShadow>
        <meshStandardMaterial {...steel} side={THREE.DoubleSide} />
      </mesh>
      {/* tailpiece and P-trap (white PVC) */}
      <mesh position={[DRAIN.x, BASIN.bottom - 2.2, DRAIN.z]} castShadow>
        <cylinderGeometry args={[0.75, 0.75, 4.4, 28]} />
        <meshStandardMaterial {...paper} />
      </mesh>
      <PTrap />
    </group>
  );
};

const PTrap: React.FC = () => {
  const geometry = useMemo(() => {
    const c = pipe(
      [
        [DRAIN.x, BASIN.bottom - 4.3, DRAIN.z],
        [DRAIN.x, 10.2, DRAIN.z],
        [DRAIN.x, 10.2, DRAIN.z - 3],
        [DRAIN.x, 12.2, DRAIN.z - 3],
        [DRAIN.x, 12.2, BACK],
      ],
      1.3,
    );
    return new THREE.TubeGeometry(c, 90, 0.75, 24, false);
  }, []);
  return (
    <mesh geometry={geometry} castShadow>
      <meshStandardMaterial {...paper} />
    </mesh>
  );
};

/** Main faucet (generic gooseneck) + the dedicated RO faucet the unit feeds. */
const Faucets: React.FC<{lever: number}> = ({lever}) => {
  const main = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CubicBezierCurve3(
          new THREE.Vector3(2.2, TOP, -8.3),
          new THREE.Vector3(2.2, TOP + 11, -8.3),
          new THREE.Vector3(2.2, TOP + 11, -3),
          new THREE.Vector3(2.2, TOP + 6, -2.4),
        ),
        64,
        0.55,
        24,
        false,
      ),
    [],
  );
  const ro = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CubicBezierCurve3(
          new THREE.Vector3(RO_FAUCET.x, TOP + 1.2, RO_FAUCET.z),
          new THREE.Vector3(RO_FAUCET.x, TOP + 8.4, RO_FAUCET.z),
          new THREE.Vector3(RO_FAUCET.x, TOP + 8.4, SPOUT.z),
          new THREE.Vector3(SPOUT.x, SPOUT.y, SPOUT.z),
        ),
        64,
        0.26,
        18,
        false,
      ),
    [],
  );
  return (
    <group>
      <mesh geometry={main} castShadow>
        <meshStandardMaterial {...steel} />
      </mesh>
      <mesh position={[2.2, TOP + 0.5, -8.3]} castShadow>
        <cylinderGeometry args={[1.1, 1.2, 1, 32]} />
        <meshStandardMaterial {...steel} />
      </mesh>
      <mesh position={[RO_FAUCET.x, TOP + 0.6, RO_FAUCET.z]} castShadow>
        <cylinderGeometry args={[0.55, 0.7, 1.2, 28]} />
        <meshStandardMaterial {...steel} />
      </mesh>
      <mesh geometry={ro} castShadow>
        <meshStandardMaterial {...steel} />
      </mesh>
      {/* lever: flat when closed, swings up 60° when opened */}
      <group position={[RO_FAUCET.x, TOP + 2.4, RO_FAUCET.z]} rotation={[0, 0, (lever * Math.PI) / 3]}>
        <mesh position={[1.1, 0, 0]} castShadow>
          <boxGeometry args={[2.2, 0.28, 0.5]} />
          <meshStandardMaterial {...steel} />
        </mesh>
        <mesh>
          <sphereGeometry args={[0.45, 24, 16]} />
          <meshStandardMaterial {...steel} />
        </mesh>
      </group>
    </group>
  );
};

/** Generic 3-stage tankless RO: three sumps on a common bracket, no storage tank. */
const RoSystem: React.FC = () => (
  <group>
    <mesh position={[(SUMPS[0] + SUMPS[2]) / 2, 15.2, SUMP_Z - 0.6]} castShadow receiveShadow>
      <boxGeometry args={[SUMPS[2] - SUMPS[0] + 4.4, 0.35, 4.8]} />
      <meshStandardMaterial {...steel} />
    </mesh>
    <mesh position={[(SUMPS[0] + SUMPS[2]) / 2, 14.4, BACK + 0.2]} castShadow>
      <boxGeometry args={[SUMPS[2] - SUMPS[0] + 4.4, 3.4, 0.3]} />
      <meshStandardMaterial {...steel} />
    </mesh>
    {SUMPS.map((x, i) => (
      <group key={x} position={[x, 0, SUMP_Z]}>
        <mesh position={[0, HEAD_Y + 0.75, 0]} castShadow>
          <cylinderGeometry args={[1.7, 1.7, 1.5, 40]} />
          <meshStandardMaterial color={COLOR.paper} roughness={0.45} />
        </mesh>
        <mesh position={[0, HEAD_Y - 0.1, 0]}>
          <cylinderGeometry args={[1.62, 1.62, 0.35, 40]} />
          <meshStandardMaterial color={COLOR.line} roughness={0.5} />
        </mesh>
        <Sump clear={i === 0} />
      </group>
    ))}
  </group>
);

const SUMP_H = 9.4;
const Sump: React.FC<{clear?: boolean}> = ({clear}) => (
  <group position={[0, HEAD_Y - 0.3 - SUMP_H / 2, 0]}>
    <mesh castShadow={!clear} renderOrder={clear ? 2 : 0}>
      <cylinderGeometry args={[1.45, 1.4, SUMP_H, 40]} />
      <meshPhysicalMaterial
        color={COLOR.paper}
        roughness={clear ? 0.1 : 0.4}
        transparent={clear}
        opacity={clear ? 0.35 : 1}
        depthWrite={!clear}
        clearcoat={0.4}
      />
    </mesh>
    <mesh position={[0, -SUMP_H / 2, 0]} scale={[1, 0.35, 1]} castShadow={!clear}>
      <sphereGeometry args={[1.4, 40, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      <meshPhysicalMaterial color={COLOR.paper} roughness={0.4} transparent={clear} opacity={clear ? 0.35 : 1} />
    </mesh>
    {clear && (
      // the sediment cartridge, visible through the clear sump as on most RV kits
      <mesh>
        <cylinderGeometry args={[1.05, 1.05, SUMP_H - 0.8, 36]} />
        <meshStandardMaterial color={COLOR.iceDeep} roughness={0.9} />
      </mesh>
    )}
  </group>
);

/** 12 V diaphragm pump — every RV water system has one, and nothing says "coach" faster. */
const Pump: React.FC = () => (
  <group position={[MARKS.pump.x, 0, MARKS.pump.z]}>
    <mesh position={[0.8, 1.6, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
      <cylinderGeometry args={[1.35, 1.35, 4.2, 36]} />
      <meshStandardMaterial color={COLOR.muted} roughness={0.6} />
    </mesh>
    <RoundedBox args={[2.2, 3.2, 3.2]} radius={0.35} smoothness={4} position={[-2.4, 1.75, 0]} castShadow>
      <meshStandardMaterial color={COLOR.paper} roughness={0.5} />
    </RoundedBox>
    <mesh position={[0.8, 0.15, 0]} receiveShadow>
      <boxGeometry args={[6.6, 0.3, 3.4]} />
      <meshStandardMaterial color={COLOR.line} roughness={0.8} />
    </mesh>
  </group>
);

/** Orange dashed outline on the wall where the final stage goes. */
const Ghost: React.FC<{opacity: number}> = ({opacity}) => {
  const line = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints(
      [
        [-1.7, UNIT.bottom],
        [1.7, UNIT.bottom],
        [1.7, UNIT.top],
        [-1.7, UNIT.top],
        [-1.7, UNIT.bottom],
      ].map(([x, y]) => new THREE.Vector3(x, y, 0)),
    );
    const l = new THREE.Line(g, new THREE.LineDashedMaterial({color: COLOR.orange, dashSize: 0.35, gapSize: 0.22, transparent: true}));
    l.computeLineDistances();
    return l;
  }, []);
  (line.material as THREE.LineDashedMaterial).opacity = opacity;
  if (opacity <= 0.001) return null;
  return (
    <group position={[UNIT_AT.x, UNIT_AT.y, BACK + 0.05]}>
      <primitive object={line} />
      <mesh position={[0, (UNIT.bottom + UNIT.top) / 2, 0]}>
        <planeGeometry args={[3.4, UNIT.height]} />
        <meshBasicMaterial color={COLOR.orange} transparent opacity={0.16 * opacity} depthWrite={false} />
      </mesh>
    </group>
  );
};

/**
 * Water from the RO spout into the basin. Pale water on a pale ground disappears, so the
 * stream carries a brand-blue shell (the same blue as untreated water in the lines) and
 * its core shifts to beam-cyan once treated water arrives.
 */
const Stream: React.FC<{amount: number; treated: number}> = ({amount, treated}) => {
  const len = SPOUT.y - BASIN.bottom - 0.1;
  const core = useMemo(() => new THREE.Color(), []);
  core.set(COLOR.paper).lerp(new THREE.Color(COLOR.beam), treated);
  if (amount <= 0.001) return null;
  const shown = len * Math.min(1, amount);
  const y = SPOUT.y - 0.3 - shown / 2;
  return (
    <group>
      <mesh position={[SPOUT.x, y, SPOUT.z]} renderOrder={4}>
        <cylinderGeometry args={[0.24, 0.3, shown, 24, 1, true]} />
        <meshBasicMaterial color={COLOR.blue} transparent opacity={0.45} depthWrite={false} side={THREE.BackSide} />
      </mesh>
      <mesh position={[SPOUT.x, y, SPOUT.z]} renderOrder={5}>
        <cylinderGeometry args={[0.13, 0.17, shown, 16, 1, true]} />
        <meshBasicMaterial color={core} transparent opacity={0.95} depthWrite={false} toneMapped={false} />
      </mesh>
      {amount >= 1 && (
        <mesh position={[SPOUT.x, BASIN.bottom + 0.06, SPOUT.z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.25, 1.2, 40]} />
          <meshBasicMaterial color={COLOR.blue} transparent opacity={0.3} depthWrite={false} />
        </mesh>
      )}
    </group>
  );
};

/** Quarter-turn shutoff on the wall — where a home (or shop) supply line starts. */
export const WallValve: React.FC<{at: [number, number, number]}> = ({at}) => (
  <group position={at}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[0.55, 0.55, 1.2, 24]} />
      <meshStandardMaterial color={MATERIAL.steel} metalness={0.45} roughness={0.3} />
    </mesh>
    <mesh position={[0, 0.75, 0.3]} castShadow>
      <boxGeometry args={[1.6, 0.3, 0.3]} />
      <meshStandardMaterial color={COLOR.blue} roughness={0.5} />
    </mesh>
  </group>
);
