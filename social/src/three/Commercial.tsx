import React from 'react';
import * as THREE from 'three';
import {ContactShadows, RoundedBox} from '@react-three/drei';
import {COLOR, MATERIAL} from '../brand';
import {FlowLine, pipe} from './Flow';
import {Unit, UNIT} from './Unit';
import {CHAMBER, CHAMBER_TREAT_FROM, WallValve} from './Galley';

/**
 * Commercial point-of-use sets: a gas-station ice machine and a fast-food soda fountain.
 *
 * Same rules as the galley: inches, the C-UV200P at true scale, every appliance generic
 * and drawn in the brand palette — no brand, no badge, no screen.
 *
 * PLACEMENT (Samir, 2026-09-29): in ice machines and soda fountains the C-UV200P goes
 * INSIDE the appliance — unlike the RV and residential installs, where it's under the
 * sink. So the housing ghosts to frosted glass as the camera arrives (`reveal`), keeping
 * its outline so it still reads as the machine, and the only thing drawn inside is the lit
 * unit and its water line. We deliberately don't model the machine's other internals.
 *
 * Axes: +X right, +Y up, +Z toward the viewer. Floor y=0, back wall z=-10.
 */
const BACK = -10;
const steel = {color: MATERIAL.steel, metalness: 0.45, roughness: 0.3};
const paper = {color: COLOR.paper, roughness: 0.7};

/**
 * The unit with water running through it: supply in (brand blue dots), chamber lit and
 * x-rayed, treated water out (beam cyan) onward into the machine.
 */
const InstalledUnit: React.FC<{
  at: THREE.Vector3;
  supply: THREE.Curve<THREE.Vector3>;
  feed: THREE.Curve<THREE.Vector3>;
  travel: number;
  glow: number;
  xray: number;
}> = ({at, supply, feed, travel, glow, xray}) => (
  <group>
    <FlowLine curve={supply} travel={travel} />
    {/* Everything downstream of a lit unit is treated. */}
    <FlowLine curve={feed} travel={travel} treatedTo={glow > 0.5 ? 1e6 : -1} />
    <Unit position={[at.x, at.y, at.z]} glow={glow} xray={xray} scale={INSIDE_SCALE} xrayCover={false} />
    {xray > 0.05 && (
      <group position={at} scale={INSIDE_SCALE}>
        <FlowLine
          curve={CHAMBER}
          radius={0.2}
          spacing={0.42}
          travel={travel * 0.6}
          dotsOnly
          dotOpacity={xray}
          treatedFrom={glow > 0.5 ? CHAMBER_TREAT_FROM : -1}
        />
      </group>
    )}
  </group>
);

const Room: React.FC<{width?: number; wall?: string}> = ({width = 90, wall = COLOR.line}) => (
  <group>
    <mesh position={[0, -0.5, 14]} receiveShadow>
      <boxGeometry args={[width, 1, 48]} />
      <meshStandardMaterial color={COLOR.paper} roughness={0.85} />
    </mesh>
    <mesh position={[0, 36, BACK - 0.5]} receiveShadow>
      <boxGeometry args={[width, 72, 1]} />
      <meshStandardMaterial color={wall} roughness={0.9} />
    </mesh>
    <ContactShadows position={[0, 0.02, 10]} scale={[width, 48]} blur={2.6} opacity={0.3} far={30} resolution={512} />
  </group>
);

export type PlacementState = {
  travel: number;
  glow: number;
  xray: number;
  /** 0 = solid appliance, 1 = housing ghosted so the unit inside shows. */
  reveal: number;
};

/**
 * An appliance panel that can go glass. Stays in the machine's colour so the silhouette
 * never changes; the blue outline carries the shape once the fill is nearly gone. It
 * stops casting shadow as it ghosts, or it would still darken the unit inside.
 */
const Housing: React.FC<{
  args: [number, number, number];
  position: [number, number, number];
  radius?: number;
  reveal: number;
  color?: string;
  metal?: boolean;
}> = ({args, position, radius = 0.8, reveal, color = MATERIAL.steel, metal = true}) => {
  // A plain box outline reads as "the machine" far better than a rounded box's seams.
  const outline = React.useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(...args)), [args]);
  return (
    <group position={position}>
      <RoundedBox args={args} radius={radius} smoothness={4} castShadow={reveal < 0.3} receiveShadow>
        <meshStandardMaterial
          color={color}
          metalness={metal ? 0.45 * (1 - reveal) : 0}
          roughness={metal ? 0.3 : 0.5}
          // ALWAYS transparent (opacity 1 when solid). Toggling `transparent` on a live
          // material doesn't take in a sequential render: the housing kept writing depth and
          // hid the unit's head in the MP4 while single stills looked fine.
          transparent
          // frosted, not gone: the fill still says "you are looking into a cabinet"
          opacity={1 - 0.72 * reveal}
          depthWrite={reveal < 0.5}
        />
      </RoundedBox>
      {reveal > 0.001 && (
        <lineSegments geometry={outline} renderOrder={5}>
          <lineBasicMaterial color={COLOR.blue} transparent opacity={0.85 * reveal} depthTest={false} />
        </lineSegments>
      )}
    </group>
  );
};

/** In-appliance shots show the unit at 2× — see Unit's `scale` note. */
const INSIDE_SCALE = 2;

/** A unit floating inside an appliance (on the machine's own frame, which we don't draw). */
const inside = (x: number, y: number, z: number) => {
  const at = new THREE.Vector3(x, y, z);
  return {
    at,
    inlet: at.clone().addScaledVector(UNIT.inlet, INSIDE_SCALE),
    outlet: at.clone().addScaledVector(UNIT.outlet, INSIDE_SCALE),
  };
};

// ── Gas-station ice machine ───────────────────────────────────────────────────────

// Inside the cuber head, left of centre, where the water inlet comes in.
const ICE = inside(-1, 47.5, -1);
const ICE_ROUTES = {
  supply: pipe([
    [-20, 14, BACK + 1],
    [-20, ICE.inlet.y, BACK + 1],
    [-12.5, ICE.inlet.y, BACK + 1],
    [-12.5, ICE.inlet.y, ICE.inlet.z],
    [ICE.inlet.x - 0.02, ICE.inlet.y, ICE.inlet.z],
  ]),
  // treated water on toward the (unmodelled) water system inside the head
  feed: pipe([
    [ICE.outlet.x + 0.02, ICE.outlet.y, ICE.outlet.z],
    [7, ICE.outlet.y, ICE.outlet.z],
    [7, 42, ICE.outlet.z],
  ]),
};

/** Aim points for the camera. */
export const ICE_MARKS = {unit: ICE.at.clone().add(new THREE.Vector3(0, 0.4, 0)), machine: new THREE.Vector3(4, 32, 0)};

/** Generic cuber head on a storage bin — the machine behind every c-store fountain. */
export const IceMachineSet: React.FC<{s: PlacementState}> = ({s}) => (
  <group>
    <Room />
    <WallValve at={[-20, 14, BACK + 0.6]} />
    {/* bin on legs */}
    {[-7, 19].map((x) =>
      [-7, 15].map((z) => (
        <mesh key={`${x}${z}`} position={[x, 2, z]} castShadow>
          <cylinderGeometry args={[0.7, 0.7, 4, 16]} />
          <meshStandardMaterial {...steel} />
        </mesh>
      )),
    )}
    <RoundedBox args={[30, 34, 28]} radius={0.8} smoothness={4} position={[6, 21, 4.5]} castShadow receiveShadow>
      <meshStandardMaterial {...steel} />
    </RoundedBox>
    {/* bin door */}
    <RoundedBox args={[25, 13, 0.6]} radius={0.3} smoothness={3} position={[6, 27, 18.7]} castShadow>
      <meshStandardMaterial color={MATERIAL.stainless} metalness={0.5} roughness={0.35} />
    </RoundedBox>
    <mesh position={[6, 32, 19.2]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.35, 0.35, 16, 16]} />
      <meshStandardMaterial {...steel} />
    </mesh>
    {/* cuber head — the housing that ghosts */}
    <Housing args={[30, 22, 26]} position={[6, 49.2, 3.5]} reveal={s.reveal} color={COLOR.paper} metal={false} />
    <group visible={s.reveal < 0.98}>
      <mesh position={[6, 49.2, 16.55]}>
        <boxGeometry args={[27, 18, 0.2]} />
        <meshStandardMaterial {...steel} transparent opacity={1 - s.reveal} depthWrite={s.reveal < 0.5} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[6, 44 + i * 1.6, 16.7]}>
          <boxGeometry args={[20, 0.5, 0.1]} />
          <meshStandardMaterial color={MATERIAL.heatsink} roughness={0.6} transparent opacity={1 - s.reveal} />
        </mesh>
      ))}
    </group>
    <InstalledUnit at={ICE.at} supply={ICE_ROUTES.supply} feed={ICE_ROUTES.feed} travel={s.travel} glow={s.glow} xray={s.xray} />
  </group>
);

// ── Fast-food soda fountain ───────────────────────────────────────────────────────

const COUNTER = 36;
// Inside the drink tower, above the valves.
const SODA = inside(0.5, 52, -3);
const SODA_ROUTES = {
  supply: pipe([
    [-17, 8, BACK + 1],
    [-17, 30, BACK + 1],
    [-5, 30, BACK + 1],
    [-5, SODA.inlet.y, BACK + 1],
    [-5, SODA.inlet.y, SODA.inlet.z],
    [SODA.inlet.x - 0.02, SODA.inlet.y, SODA.inlet.z],
  ]),
  // treated water on toward the valves
  feed: pipe([
    [SODA.outlet.x + 0.02, SODA.outlet.y, SODA.outlet.z],
    [7, SODA.outlet.y, SODA.outlet.z],
    [7, COUNTER + 12, SODA.outlet.z],
    [7, COUNTER + 12, 7.5],
  ]),
};

export const SODA_MARKS = {unit: SODA.at.clone().add(new THREE.Vector3(0, 0.4, 0)), tower: new THREE.Vector3(4, 44, 2)};

const NOZZLES = [-5.5, -2, 1.5, 5, 8.5, 12];

/**
 * Counter with a six-valve drink tower on top. The unit lives inside the tower; the line
 * comes up from a wall shutoff in the base. The merchandiser panel is left blank on
 * purpose — no drink brand ever appears.
 */
export const SodaSet: React.FC<{s: PlacementState}> = ({s}) => (
  <group>
    <Room />
    {/* cabinet: sides, bottom, back — front removed so the line is visible */}
    {[-24.4, 24.4].map((x) => (
      <mesh key={x} position={[x, COUNTER / 2, 2]} castShadow receiveShadow>
        <boxGeometry args={[0.8, COUNTER, 24]} />
        <meshStandardMaterial {...paper} />
      </mesh>
    ))}
    <mesh position={[0, 2, 2]} receiveShadow>
      <boxGeometry args={[48, 4, 24]} />
      <meshStandardMaterial {...paper} />
    </mesh>
    <RoundedBox args={[52, 1.6, 26]} radius={0.5} smoothness={3} position={[0, COUNTER + 0.8, 3]} castShadow receiveShadow>
      <meshStandardMaterial color={COLOR.paper} roughness={0.45} />
    </RoundedBox>
    {/* drink tower — the housing that ghosts */}
    <Housing args={[24, 28, 20]} position={[3.5, COUNTER + 1.6 + 14, 0]} radius={0.9} reveal={s.reveal} />
    <mesh position={[3.5, COUNTER + 22, 10.05]} visible={s.reveal < 0.98}>
      <planeGeometry args={[21, 9]} />
      <meshStandardMaterial color={COLOR.ice} roughness={0.4} transparent opacity={1 - s.reveal} depthWrite={s.reveal < 0.5} />
    </mesh>
    {NOZZLES.map((x) => (
      <group key={x} position={[x, COUNTER + 11, 10.4]}>
        <mesh castShadow>
          <boxGeometry args={[2.4, 2.4, 1.2]} />
          <meshStandardMaterial color={COLOR.paper} roughness={0.4} />
        </mesh>
        <mesh position={[0, -1.9, 0.2]}>
          <cylinderGeometry args={[0.35, 0.45, 1.6, 16]} />
          <meshStandardMaterial {...steel} />
        </mesh>
        <mesh position={[0, -1.4, 1.2]} rotation={[0.35, 0, 0]}>
          <boxGeometry args={[1.4, 3.2, 0.3]} />
          <meshStandardMaterial color={COLOR.line} roughness={0.5} />
        </mesh>
      </group>
    ))}
    {/* drip tray and a cup under the second valve */}
    <mesh position={[3.5, COUNTER + 2.1, 12]} castShadow>
      <boxGeometry args={[23, 1, 5]} />
      <meshStandardMaterial {...steel} />
    </mesh>
    <mesh position={[-2, COUNTER + 5.4, 11.6]} castShadow>
      <cylinderGeometry args={[1.6, 1.25, 5.4, 32, 1, true]} />
      <meshStandardMaterial color={COLOR.paper} roughness={0.6} side={THREE.DoubleSide} />
    </mesh>
    <WallValve at={[-17, 8, BACK + 0.6]} />
    <InstalledUnit at={SODA.at} supply={SODA_ROUTES.supply} feed={SODA_ROUTES.feed} travel={s.travel} glow={s.glow} xray={s.xray} />
  </group>
);
