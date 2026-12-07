import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate, Img, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {ContactShadows} from '@react-three/drei';
import * as THREE from 'three';
import {COLOR, LAYOUT} from '../brand';
import {Canvas} from '../ui/Canvas';
import {Label} from '../ui/Text';
import {ModelChip} from '../ui/Pill';
import {Studio} from '../three/Studio';
import {CameraRig, CamKey} from '../three/CameraRig';
import {Unit, UNIT} from '../three/Unit';
import {LINEUP, LineupModel, CadModel, Loaded} from '../three/Lineup';
import {LIVERIES, LiveryId, LiveryProvider, PARKER, US_WATER} from '../three/Livery';

/**
 * Product renders of the C-UV200 line from CAD — the 4, 6, 10 and 20 GPM finished to match
 * the 2 GPM (same blue, same sticker). Not an ad: reference renders and raw material for
 * the next campaigns.
 *
 *   Model-<id>    one model, a full turn (stills at frame 0 = hero 3/4)
 *   Lineup-All    the five models side by side at TRUE relative scale
 *
 * `livery` re-skins the same CAD for a private-label proposal (Parker-*): housing paint,
 * sticker, a neutral ground and studio, and the partner's mark on the frame. Partners so
 * far: Parker-* (yellow, small logo sticker) and USWater-* (black, full-width PulsarLED label).
 */
const GL = {antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05};
const FIT = 8.6; // every turntable model's bounding sphere normalised to 9.5" so one camera frames them all
export const TURN_FRAMES = 150;
const HERO = -0.62; // 3/4 view from the front-left, the angle the product photos use

/**
 * Frame styling per livery. Canopus keeps its published look. A partner's frame goes
 * neutral — white-to-grey ground, ink type — so nothing on it reads as Canopus, and the
 * partner's colour lives on the product and their own mark, not on light-ground text
 * (yellow type on white fails contrast).
 */
const FRAME = {
  canopus: {ground: undefined, sku: COLOR.blue, flow: COLOR.orange, chip: undefined},
  parker: {
    ground: `linear-gradient(180deg, #ECECEC 0%, ${COLOR.paper} 70%)`,
    sku: COLOR.ink,
    flow: COLOR.muted,
    chip: {background: PARKER.sticker.card, color: PARKER.accent},
  },
  // Chip in the label's own navy with white type, as the label sets its model number.
  uswater: {
    ground: `linear-gradient(180deg, #ECECEC 0%, ${COLOR.paper} 70%)`,
    sku: COLOR.ink,
    flow: COLOR.muted,
    chip: {background: US_WATER.sticker.card, color: COLOR.paper},
  },
} as const;

/** The partner's logo, top-left, on its own dark ground — exactly as supplied. */
const PartnerMark: React.FC<{livery: LiveryId; scale?: number}> = ({livery, scale = 1}) =>
  livery === 'canopus' ? null : (
    <Img
      src={staticFile((LIVERIES[livery] as {mark?: {url: string}}).mark?.url ?? LIVERIES[livery].sticker.url)}
      style={{position: 'absolute', left: LAYOUT.gutter, top: LAYOUT.gutter * 0.8, height: 66 * scale, borderRadius: 6}}
    />
  );

export const ModelTurntable: React.FC<{id: string; livery?: LiveryId}> = ({id, livery = 'canopus'}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const model = LINEUP.find((m) => m.id === id) as CadModel;
  const turn = HERO + interpolate(frame, [0, TURN_FRAMES], [0, Math.PI * 2]);
  const look = FRAME[livery];
  return (
    <LiveryProvider livery={LIVERIES[livery]}>
    <Canvas style={look.ground ? {background: look.ground} : undefined}>
      <ThreeCanvas width={width} height={height} shadows gl={GL} camera={{fov: 24, near: 0.1, far: 300}}>
        <CameraRig keys={[{f: 0, pos: [0, 3.6, 24], target: [0, -0.2, 0], fov: 24, shift: [0, 40]}]} frame={frame} />
        <Studio shadowSize={8} neutral={LIVERIES[livery].neutral} />
        <Loaded>
          <LineupModel model={model} rotationY={turn} fit={FIT} floor />
        </Loaded>
      </ThreeCanvas>
      <div style={{position: 'absolute', left: LAYOUT.gutter, bottom: 90, display: 'flex', alignItems: 'center', gap: 20}}>
        <ModelChip style={look.chip}>{model.sku}</ModelChip>
        <Label style={{color: look.sku}}>{model.flow}</Label>
      </div>
      <PartnerMark livery={livery} />
    </Canvas>
    </LiveryProvider>
  );
};

/**
 * All five at true scale, 2 GPM to 20 GPM, standing on one floor. Heights and widths are
 * the converted CAD bounding boxes (inches, front-facing); units are spaced by real width
 * with an even 3" gap.
 */
export const LineupAll: React.FC<{livery?: LiveryId}> = ({livery = 'canopus'}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  // x positions (inches) and floor heights, measured from the converted CAD bounding boxes.
  const units: {w: number; halfH: number; model?: CadModel; sku: string; flow: string}[] = [
    {w: 3.1, halfH: UNIT.height / 2, sku: 'C-UV200P', flow: '2 GPM'},
    {w: 4.5, halfH: 3.08, model: LINEUP[0], sku: LINEUP[0].sku, flow: LINEUP[0].flow},
    {w: 5.5, halfH: 3.67, model: LINEUP[1], sku: LINEUP[1].sku, flow: LINEUP[1].flow},
    {w: 9.6, halfH: 4.21, model: LINEUP[2], sku: LINEUP[2].sku, flow: LINEUP[2].flow},
    {w: 15.3, halfH: 5.3, model: LINEUP[3], sku: LINEUP[3].sku, flow: LINEUP[3].flow},
  ];
  const GAP = 3.4;
  const total = units.reduce((a, u) => a + u.w, 0) + GAP * (units.length - 1);
  let cursor = -total / 2;
  const row = units.map((u) => {
    const x = cursor + u.w / 2;
    cursor += u.w + GAP;
    return {...u, x};
  });
  const cam: CamKey = {f: 0, pos: [0, 13, 84], target: [0, 5, 0], fov: 22, shift: [0, 10]};
  /**
   * Labels are DOM, placed by projecting each unit's floor point through a camera built
   * from the same key the scene uses. drei <Html> positions itself on a later tick, so a
   * one-frame still sometimes captured it before it had moved — labels went missing.
   */
  const project = (x: number, y: number, z: number) => {
    const c = new THREE.PerspectiveCamera(cam.fov, width / height, 0.1, 400);
    c.position.set(...cam.pos);
    c.lookAt(...cam.target);
    const k = width / 1080;
    c.setViewOffset(width, height, -(cam.shift?.[0] ?? 0) * k, -(cam.shift?.[1] ?? 0) * k, width, height);
    c.updateProjectionMatrix();
    c.updateMatrixWorld();
    const p = new THREE.Vector3(x, y, z).project(c);
    return {left: ((p.x + 1) / 2) * width, top: ((1 - p.y) / 2) * height};
  };
  const look = FRAME[livery];
  return (
    <LiveryProvider livery={LIVERIES[livery]}>
    <Canvas style={look.ground ? {background: look.ground} : undefined}>
      <ThreeCanvas width={width} height={height} shadows gl={GL} camera={{fov: 22, near: 0.1, far: 400}}>
        <CameraRig keys={[cam]} frame={frame} />
        <Studio shadowSize={30} neutral={LIVERIES[livery].neutral} />
        <Loaded>
        {row.map(({x, model, halfH}, i) => (
          <group key={i}>
          <group position={[x, halfH, 0]} rotation={[0, -0.32, 0]}>
            {model ? (
              <LineupModel model={model} />
            ) : (
              // the 2 GPM's CAD origin isn't its centre — shift it so it stands on the floor
              <group position={[0, -(UNIT.bottom + UNIT.top) / 2, 0]}>
                <Unit />
              </group>
            )}
          </group>
          </group>
        ))}
        </Loaded>
        <ContactShadows position={[0, 0, 0]} scale={[60, 20]} blur={2.4} opacity={0.4} far={12} resolution={1024} />
      </ThreeCanvas>
      {row.map(({x, sku, flow}) => {
        const at = project(x, 0, 5);
        return (
          <div
            key={sku}
            style={{position: 'absolute', left: at.left, top: at.top + 28, transform: 'translateX(-50%)', textAlign: 'center', whiteSpace: 'nowrap'}}
          >
            <div style={{fontSize: 30, fontWeight: 800, color: look.sku}}>{sku}</div>
            <div style={{fontSize: 26, fontWeight: 700, color: look.flow, marginTop: 2}}>{flow}</div>
          </div>
        );
      })}
      <PartnerMark livery={livery} scale={1.4} />
    </Canvas>
    </LiveryProvider>
  );
};

/**
 * A model on a transparent ground, no shadow — a cut-out for compositing (the Stickman series
 * holds the real 4 GPM in a cartoon hand; Samir 2026-12-04). Render as PNG still, frame 0.
 */
export const ModelCutout: React.FC<{id: string}> = ({id}) => {
  const {width, height} = useVideoConfig();
  const model = LINEUP.find((m) => m.id === id) as CadModel;
  return (
    <ThreeCanvas width={width} height={height} gl={GL} camera={{fov: 24, near: 0.1, far: 300}}>
      <CameraRig keys={[{f: 0, pos: [0, 3.6, 24], target: [0, -0.2, 0], fov: 24, shift: [0, 0]}]} frame={0} />
      <Studio shadowSize={8} />
      <Loaded>
        <LineupModel model={model} rotationY={HERO} fit={FIT} />
      </Loaded>
    </ThreeCanvas>
  );
};
