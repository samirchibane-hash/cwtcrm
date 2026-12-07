import React, {Suspense, useLayoutEffect, useMemo} from 'react';
import * as THREE from 'three';
import {ContactShadows, useGLTF, useTexture} from '@react-three/drei';
import {useThree} from '@react-three/fiber';
import {continueRender, delayRender, staticFile} from 'remotion';
import {MATERIAL} from '../brand';
import {stickerUrl, useLivery} from './Livery';

/**
 * The rest of the C-UV200 line from the manufacturer's CAD: 4, 6, 10 and 20 GPM.
 *
 * Every model is finished to match the 2 GPM (Unit.tsx): the same product blue on the
 * covers, the same white Canopus sticker on the front cover, stainless brackets, white
 * polymer and fittings, dark heatsinks. The exports disagree on orientation and on whether
 * they carry colour at all, so each model gets a small config:
 *
 *   rotationY  turns the CAD so its front cover faces +Z (the 4 and 10 GPM face −X)
 *   blue       part numbers of the covers, for exports with no usable colour (6, 20 GPM);
 *              the 4 and 10 GPM tag their covers blue in the CAD, and that's used directly
 *   label      sticker centre and width, in rotated (front = +Z) inches
 *   panel      the sloped top cover, for a full-width label livery (US Water)
 *
 * Geometry is never edited — only finished and turned.
 */
export type Finish = 'capBlue' | 'polymer' | 'stainless' | 'heatsink' | 'fitting' | 'knob';

export type CadModel = {
  id: string;
  sku: string;
  flow: string;
  url: string;
  rotationY: number;
  blue?: string[];
  /** Part number → finish, for the few parts the rules get wrong. */
  overrides?: Record<string, Finish>;
  /** Small parts sharing a cover's part number (knobs, clips) — below this volume they're not blue. */
  blueMinVolume?: number;
  /**
   * Where the Canopus sticker goes. `onPart`: fill the face of that CAD part — the blank
   * label plate (CPS-0452) on the sloped top cover of the 4, 6 and 10 GPM, which is where
   * production puts it. `slope` + `card`: no plate (20 GPM) — centre a plate-sized sticker
   * on the part's up-and-forward-facing surface, i.e. the same spot on the sloped cover.
   * `pos`/`width`: a free placement.
   */
  label:
    | {onPart: string; slope?: boolean; card?: [number, number]}
    | {pos: [number, number, number]; width: number};
  /** The sloped top cover's part number — a `panel` sticker spans its slope. */
  panel: string;
};

/** The blank label plate on the 4, 6 and 10 GPM; a full-width panel label covers it, so it's left off. */
const LABEL_PLATE = 'CPS-0452';

export const LINEUP: CadModel[] = [
  {
    id: 'c-uv200ps-4gpm',
    sku: 'C-UV200PS',
    flow: '4 GPM',
    url: 'models/c-uv200ps-4gpm.glb',
    rotationY: Math.PI / 2,
    // CAD tags the side/front covers blue; the sloped top cover (CPS-0571) is untagged,
    // and its two small instances are the thumb knobs.
    blue: ['CPS-0571'],
    blueMinVolume: 1,
    label: {onPart: 'CPS-0452'},
    panel: 'CPS-0571',
  },
  {
    id: 'c-uv200n-6gpm',
    sku: 'C-UV200n',
    flow: '6 GPM',
    url: 'models/c-uv200n-6gpm.glb',
    rotationY: 0,
    blue: ['CPS-0457', 'CPS-0458', 'CPS-0459', 'CPS-0460', 'CPS-0461'],
    blueMinVolume: 2,
    overrides: {'CPS-0438': 'polymer'}, // white base
    label: {onPart: 'CPS-0452'},
    panel: 'CPS-0461',
  },
  {
    id: 'c-uv200u-10gpm',
    sku: 'C-UV200u',
    flow: '10 GPM',
    url: 'models/c-uv200u-10gpm.glb',
    rotationY: Math.PI / 2,
    blue: ['CPS-0593'], // sloped top cover (untagged); small instances are the knobs
    blueMinVolume: 1,
    // pipe connections: silver like the base they bolt to (Samir), though the CAD tags them cream
    overrides: {'CPS-0529': 'stainless'},
    label: {onPart: 'CPS-0452'},
    panel: 'CPS-0593',
  },
  {
    id: 'c-uv200-20gpm',
    sku: 'C-UV200',
    flow: '20 GPM',
    url: 'models/c-uv200-20gpm.glb',
    rotationY: 0,
    blue: ['CPS-0507', 'CPS-0508', 'CPS-0509', 'CPS-0510', 'CPS-0511'],
    blueMinVolume: 1, // CPS-0510's small instances are the knobs
    // No label plate: same spot as the others' plates — centred on the sloped top cover —
    // at the 10 GPM plate's proportions (Samir, 2026-09-29).
    label: {onPart: 'CPS-0510', slope: true, card: [2.7, 0.62]},
    panel: 'CPS-0510',
  },
];

LINEUP.forEach((m) => useGLTF.preload(staticFile(m.url)));

const Hold: React.FC = () => {
  useLayoutEffect(() => {
    const handle = delayRender('Loading lineup models and labels');
    return () => continueRender(handle);
  }, []);
  return null;
};

/** Renders didn't redraw on their own (frameloop 'never') — draw once the content is in. */
const Redraw: React.FC = () => {
  const advance = useThree((t) => t.advance);
  useLayoutEffect(() => advance(performance.now()), [advance]);
  return null;
};

/**
 * Holds the frame until everything inside has loaded, then redraws. <ThreeCanvas> waits
 * for the canvas, not for assets that suspend inside it, and draws each frame once: five
 * full-size per-model labels (US Water) arrived after that draw and the lineup came out empty.
 */
export const Loaded: React.FC<{children: React.ReactNode}> = ({children}) => (
  <Suspense fallback={<Hold />}>
    {children}
    <Redraw />
  </Suspense>
);

/** Converter's marker for "this part has no colour in the CAD" — see step-to-glb.mjs. */
const NO_CAD_COLOR = [0.123, 0.456, 0.789] as const;

const near = (c: THREE.Color, r: number, g: number, b: number) =>
  Math.abs(c.r - r) < 0.06 && Math.abs(c.g - g) < 0.06 && Math.abs(c.b - b) < 0.06;

/**
 * Finish for one part. Order matters: explicit overrides, then the model's cover list,
 * then the CAD's own colour tags, then part-number conventions (ATS = heatsink, PI = John
 * Guest push-in fitting), then stainless.
 */
const classify = (model: CadModel, part: string, cad: THREE.Color | null, volume: number): Finish => {
  if (model.overrides?.[part]) return model.overrides[part];
  if (model.blue?.includes(part)) return volume >= (model.blueMinVolume ?? 0) ? 'capBlue' : 'knob';
  // three keeps glTF base colours as stored, so these are the CAD's raw values.
  if (cad) {
    if (near(cad, 0.04, 0.18, 1)) return 'capBlue';
    if (near(cad, 1, 1, 1)) return 'polymer';
    if (near(cad, 0.22, 0.22, 0.3)) return 'heatsink';
    if (near(cad, 1, 0.89, 0.81)) return 'stainless'; // cream-tagged pipe connectors ship silver
    if (near(cad, 0.53, 0.53, 0.53)) return 'stainless';
    // 0.59/0.64/0.85 is SolidWorks' default part colour — means nothing, fall through.
  }
  if (/^ATS|heat ?sink|^3-8923/i.test(part)) return 'heatsink';
  if (/^PI\d/i.test(part)) return 'fitting';
  // PennEngineering captive thumb screws — "BL" is their black finish code; black on every photo.
  if (/^PF11M.*BL/i.test(part)) return 'knob';
  // Everything else untagged: brackets, plates, hardware — stainless on every product photo.
  return 'stainless';
};

const useFinishes = (cap: string, knob?: string) =>
  useMemo<Record<Finish, THREE.MeshPhysicalMaterial>>(
    () => ({
      capBlue: new THREE.MeshPhysicalMaterial({color: cap, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.35}),
      polymer: new THREE.MeshPhysicalMaterial({color: MATERIAL.polymer, roughness: 0.55, sheen: 0.2}),
      stainless: new THREE.MeshPhysicalMaterial({color: MATERIAL.stainless, metalness: 0.55, roughness: 0.4}),
      heatsink: new THREE.MeshPhysicalMaterial({color: MATERIAL.heatsink, metalness: 0.5, roughness: 0.5}),
      fitting: new THREE.MeshPhysicalMaterial({color: MATERIAL.fitting, roughness: 0.5}),
      knob: knob
        ? new THREE.MeshPhysicalMaterial({color: knob, metalness: 0.7, roughness: 0.3})
        : new THREE.MeshPhysicalMaterial({color: MATERIAL.heatsink, metalness: 0.5, roughness: 0.5}),
    }),
    [cap, knob],
  );

type StickerPlacement = {pos: THREE.Vector3; quat: THREE.Quaternion; card: [number, number]};

/**
 * The same sticker as the 2 GPM: the livery's card and art, art fitted inside the card.
 * A panel label has no card — `card` is then the slope it spans, and the label fills its
 * width with a small margin each side (as on the US Water unit), never its full height.
 */
const Sticker: React.FC<StickerPlacement & {model: string}> = ({pos, quat, card, model}) => {
  const {sticker} = useLivery();
  const tex = useTexture(staticFile(stickerUrl(sticker, model)));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  // Keep the 2 GPM's margins (1.5 of 1.62 wide) and never overflow a short plate.
  const art = sticker.panel
    ? Math.min(card[0] * 0.92, card[1] * 0.86 * sticker.aspect)
    : Math.min(card[0] * (1.5 / 1.62), card[1] * sticker.fill * sticker.aspect);
  return (
    <group position={pos} quaternion={quat}>
      {!sticker.panel && (
        <mesh>
          <planeGeometry args={card} />
          <meshStandardMaterial color={sticker.card} roughness={0.6} />
        </mesh>
      )}
      <mesh position={[0, 0, 0.003]}>
        <planeGeometry args={[art, art / sticker.aspect]} />
        <meshStandardMaterial map={tex} transparent roughness={0.6} />
      </mesh>
    </group>
  );
};

/**
 * Lay a sticker flush on the front face of a CAD part (in turned, front = +Z space):
 * the face normal is the area-weighted normal of the part's front-facing triangles, the
 * card fills the face's extent along the in-plane right/up axes. `panel` takes the
 * up-and-forward faces (the 42° slope of the top cover) and returns the slope's extent.
 */
const stickerOnPart = (
  geometry: THREE.BufferGeometry,
  rotationY: number,
  opts: {slope?: boolean; card?: [number, number]; panel?: boolean} = {},
): StickerPlacement => {
  const g = geometry.clone().rotateY(rotationY);
  const pos = g.getAttribute('position');
  const idx = g.getIndex();
  const tri = idx ? idx.count / 3 : pos.count / 3;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const n = new THREE.Vector3(), acc = new THREE.Vector3();
  const used: number[] = [];
  const onPlane = new THREE.Vector3(), planeNormal = new THREE.Vector3();
  let biggest = 0;
  for (let t = 0; t < tri; t++) {
    const i = idx ? [idx.getX(t * 3), idx.getX(t * 3 + 1), idx.getX(t * 3 + 2)] : [t * 3, t * 3 + 1, t * 3 + 2];
    a.fromBufferAttribute(pos, i[0]);
    b.fromBufferAttribute(pos, i[1]);
    c.fromBufferAttribute(pos, i[2]);
    n.subVectors(c, b).cross(a.clone().sub(b)); // length = 2 × area
    if (n.lengthSq() === 0) continue;
    const u = n.clone().normalize();
    // front-facing only; for a cover with no plate, only the upper front panel's own faces
    // (mostly forward, not the rounded top edge) so the sticker centres on that panel
    if (opts.panel ? u.z > 0.3 && u.y > 0.3 : opts.slope ? u.z > 0.75 && u.y > -0.05 : u.z > 0.3) {
      acc.add(n);
      used.push(i[0], i[1], i[2]);
      if (n.lengthSq() > biggest) {
        biggest = n.lengthSq();
        onPlane.copy(a);
        planeNormal.copy(u);
      }
    }
  }
  // a panel faces exactly as its slope does — the average also leans toward the top fillet
  const normal = opts.panel ? planeNormal : acc.normalize();
  const right = new THREE.Vector3(1, 0, 0).addScaledVector(normal, -normal.x).normalize();
  const up = new THREE.Vector3().crossVectors(normal, right);
  const v = new THREE.Vector3();
  let [r0, r1, u0, u1, f1] = [Infinity, -Infinity, Infinity, -Infinity, -Infinity];
  // A panel's extents come from the slope's own plane (the one its largest face lies in):
  // the cover also carries small up-and-forward faces — at its top-back edge, round vents —
  // that would otherwise drag the label off the slope or shrink it to a strip.
  const plane = onPlane.dot(normal);
  // extents over the chosen faces only, so a slope sticker centres on the slope
  for (const i of used) {
    v.fromBufferAttribute(pos, i);
    const r = v.dot(right), u = v.dot(up), f = v.dot(normal);
    if (opts.panel && Math.abs(f - plane) > 0.05) continue;
    r0 = Math.min(r0, r); r1 = Math.max(r1, r);
    u0 = Math.min(u0, u); u1 = Math.max(u1, u);
    f1 = Math.max(f1, f);
  }
  const centre = new THREE.Vector3()
    .addScaledVector(right, (r0 + r1) / 2)
    .addScaledVector(up, (u0 + u1) / 2)
    // 0.02" proud: the 10 GPM plate carries raised detail that cut through a flusher decal
    .addScaledVector(normal, f1 + 0.02);
  const quat = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up, normal));
  if (opts.panel) return {pos: centre, quat, card: [r1 - r0, u1 - u0]};
  return {pos: centre, quat, card: opts.card ?? [(r1 - r0) * 0.97, (u1 - u0) * 0.92]};
};

/**
 * One model, turned front-to-camera and centred on its own bounding box (so turntables
 * spin about the unit, not about the CAD origin). `fit` scales its bounding-sphere
 * DIAMETER to that many inches — by sphere, not height, so a wide unit like the 20 GPM
 * never leaves frame mid-turn. Omit it to keep true scale. `floor` adds a contact shadow
 * at the unit's own base.
 */
/**
 * Per-part animation hooks (added 2026-11-08 for the 10 GPM LED Light Engine swap film).
 * All are in raw CAD space — before `model.rotationY` — and optional, so every existing
 * render is untouched.
 *   pose      rigid transform for a part (thumb screws backing out, the hood hinging up)
 *   hide      leave a part out of this frame
 *   tint      debug colour by part, to identify solids in a new CAD
 *   copies    draw selected parts a second time at another transform (the NEW engine
 *             coming in while the old one leaves)
 * Geometry is still never edited: these move whole solids, the way a technician does.
 */
export type PartFn<T> = (part: string, key: string) => T;
export type PartCopy = {select: PartFn<boolean>; matrix: THREE.Matrix4; tag: string};

export const LineupModel: React.FC<{
  model: CadModel;
  rotationY?: number;
  fit?: number;
  floor?: boolean;
  pose?: PartFn<THREE.Matrix4 | undefined>;
  hide?: PartFn<boolean>;
  tint?: PartFn<string | undefined>;
  copies?: PartCopy[];
}> = ({model, rotationY = 0, fit, floor, pose, hide, tint, copies}) => {
  const {scene} = useGLTF(staticFile(model.url));
  const livery = useLivery();
  const finishes = useFinishes(livery.cap, livery.knob);
  const panel = !!livery.sticker.panel;

  const {meshes, sticker, center, height, diameter} = useMemo(() => {
    const out: {geometry: THREE.BufferGeometry; finish: Finish; key: string; part: string}[] = [];
    let sticker: StickerPlacement | null = null;
    let coverVolume = 0;
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const part = m.name.replace(/#\d+$/, '').replace(/_\d+$/, '');
      const mat = m.material as THREE.MeshStandardMaterial;
      const cad = mat.color && !near(mat.color, ...NO_CAD_COLOR) ? mat.color : null;
      if (panel && part === LABEL_PLATE) return;
      m.geometry.computeBoundingBox();
      const s = new THREE.Vector3();
      m.geometry.boundingBox!.getSize(s);
      out.push({geometry: m.geometry, finish: classify(model, part, cad, s.x * s.y * s.z), key: m.name, part});
      if (panel) {
        // the cover's part number is shared with the thumb knobs — take the cover itself
        const v = s.x * s.y * s.z;
        if (part === model.panel && v > coverVolume) {
          coverVolume = v;
          sticker = stickerOnPart(m.geometry, model.rotationY, {panel});
        }
      } else if ('onPart' in model.label && part === model.label.onPart && !sticker) {
        sticker = stickerOnPart(m.geometry, model.rotationY, model.label);
      }
    });
    if (!sticker && 'pos' in model.label) {
      const {pos, width} = model.label;
      sticker = {pos: new THREE.Vector3(...pos), quat: new THREE.Quaternion(), card: [width, width * (0.52 / 1.62)]};
    }
    const box = new THREE.Box3().setFromObject(scene);
    const sphere = box.getBoundingSphere(new THREE.Sphere());
    return {
      meshes: out,
      sticker: sticker as StickerPlacement | null,
      center: box.getCenter(new THREE.Vector3()),
      height: box.max.y - box.min.y,
      diameter: sphere.radius * 2,
    };
  }, [scene, model, panel]);

  const labelKey = useMemo(() => {
    const onPart = 'onPart' in model.label ? model.label.onPart : model.panel;
    const hit = meshes.filter((m) => m.part === (panel ? model.panel : onPart));
    return hit.length ? {part: hit[0].part, key: hit[hit.length - 1].key} : null;
  }, [meshes, model, panel]);

  const k = fit ? fit / diameter : 1;
  // The CAD is turned first (front → +Z), then centred; the sticker is placed in turned space.
  const rotatedCenter = center.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), model.rotationY);
  return (
    <group scale={k}>
      {/* Shallow capture: a deep `far` shadows the whole body of a wide unit into a grey slab. */}
      {floor && <ContactShadows position={[0, -height / 2 - 0.01, 0]} scale={diameter * 1.3} blur={2.4} opacity={0.55} far={height * 0.45} />}
    <group rotation={[0, rotationY, 0]}>
      <group position={[-rotatedCenter.x, -rotatedCenter.y, -rotatedCenter.z]}>
        <group rotation={[0, model.rotationY, 0]}>
          {meshes.map(({geometry, finish, key, part}) => {
            if (hide?.(part, key)) return null;
            const m = pose?.(part, key);
            const t = tint?.(part, key);
            return (
              <mesh
                key={key}
                geometry={geometry}
                material={t ? debugMaterial(t) : finishes[finish]}
                castShadow
                receiveShadow
                {...(m ? {matrix: m, matrixAutoUpdate: false} : {})}
              />
            );
          })}
          {copies?.map(({select, matrix, tag}) => (
            <group key={tag} matrix={matrix} matrixAutoUpdate={false}>
              {meshes
                .filter(({part, key}) => select(part, key))
                .map(({geometry, finish, key}) => (
                  <mesh key={key} geometry={geometry} material={finishes[finish]} castShadow receiveShadow />
                ))}
            </group>
          ))}
        </group>
        {sticker && (
          <StickerPose model={model} pose={pose} hide={hide} labelKey={labelKey}>
            <Sticker {...sticker} model={model.id} />
          </StickerPose>
        )}
      </group>
    </group>
    </group>
  );
};

const debugCache: Record<string, THREE.MeshStandardMaterial> = {};
const debugMaterial = (c: string) =>
  (debugCache[c] ??= new THREE.MeshStandardMaterial({color: c, roughness: 0.6}));

/**
 * The sticker lives in turned space but rides on a CAD part (the label plate on the hood),
 * so it takes that part's pose conjugated by the model's turn: R · M · R⁻¹.
 */
const StickerPose: React.FC<{
  model: CadModel;
  pose?: PartFn<THREE.Matrix4 | undefined>;
  hide?: PartFn<boolean>;
  labelKey: {part: string; key: string} | null;
  children: React.ReactNode;
}> = ({model, pose, hide, labelKey, children}) => {
  if (!labelKey) return <>{children}</>;
  if (hide?.(labelKey.part, labelKey.key)) return null;
  const m = pose?.(labelKey.part, labelKey.key);
  if (!m) return <>{children}</>;
  const r = new THREE.Matrix4().makeRotationY(model.rotationY);
  const conj = r.clone().multiply(m).multiply(new THREE.Matrix4().makeRotationY(-model.rotationY));
  return (
    <group matrix={conj} matrixAutoUpdate={false}>
      {children}
    </group>
  );
};

/** Height of a model's bounding box in inches, for placing shadows under it. */
export const useModelHeight = (model: CadModel) => {
  const {scene} = useGLTF(staticFile(model.url));
  return useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    return box.max.y - box.min.y;
  }, [scene]);
};
