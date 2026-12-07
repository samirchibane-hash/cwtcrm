import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useGLTF, useTexture} from '@react-three/drei';
import {staticFile} from 'remotion';
import {COLOR, MATERIAL} from '../brand';
import {stickerUrl, useLivery} from './Livery';

/**
 * The C-UV200P (2 GPM), from the manufacturer's CAD — CPS-0407, converted by
 * scripts/step-to-glb.mjs. This is the real unit, not a lookalike: geometry is never
 * edited here, only finished. Scene units are inches; the origin is the CAD origin.
 *
 * Orientation as installed (Samir, 2026-09-29): vertical, white chamber at the bottom,
 * LED head on top. That is the CAD's own +Y, so no rotation is baked in.
 *
 *   +Y  LED head / heatsink        +Z  front cover (label side)
 *   ±X  1/4" push-in ports, low on each side — inlet on −X, outlet on +X
 */
export const MODEL_URL = staticFile('models/c-uv200p.glb');
useGLTF.preload(MODEL_URL);

/** Where things are on the unit, read off the CAD bounding boxes. */
export const UNIT = {
  inlet: new THREE.Vector3(-1.08, -0.83, 0.5),
  outlet: new THREE.Vector3(1.08, -0.83, -0.5),
  /** Back face of the mounting bracket — sits flush on the cabinet wall. */
  back: -1.52,
  height: 3.59,
  bottom: -1.43,
  top: 2.16,
} as const;

type Finish = 'capBlue' | 'polymer' | 'stainless' | 'heatsink' | 'fitting' | 'fittingCollet';

/** Part index (glb node `part#i`) → finish. Identified from each solid's extents. */
const PARTS: Finish[] = [
  'polymer', // 0  chamber body
  'stainless', // 1  plate between chamber and head
  'stainless', // 2  wall bracket
  'heatsink', // 3  LED heatsink fins
  'capBlue', // 4  head cap
  'capBlue', // 5  front cover
  'stainless', // 6  base plate
  'fitting', // 7  outlet fitting body
  'fittingCollet', // 8  outlet collet
  'fitting', // 9  inlet fitting body
  'fittingCollet', // 10 inlet collet
];

export const Unit: React.FC<{
  /** 0 = solid; 1 = chamber and cover go glass so the light inside reads. */
  xray?: number;
  /** 0–1: LED output. Drives the emitted light, not the product's colour. */
  glow?: number;
  position?: [number, number, number];
  rotationY?: number;
  shadows?: boolean;
  /**
   * Uniform scale. 1 everywhere the unit shares a frame with objects of known size; the
   * in-appliance shots use 2 (Samir, 2026-09-29) because the camera has to stay wide
   * enough to hold the machine's outline, and at 1 the unit read too small in it.
   */
  scale?: number;
  /**
   * Whether the x-ray also fades the blue front cover. Off inside the appliances: seen
   * through a frosted housing, a faded cover washes out and the unit reads incomplete, so
   * there only the white chamber goes clear (the light still shows below and through it).
   */
  xrayCover?: boolean;
}> = ({xray = 0, glow = 0, position = [0, 0, 0], rotationY = 0, shadows = true, scale = 1, xrayCover = true}) => {
  const {nodes} = useGLTF(MODEL_URL) as unknown as {nodes: Record<string, THREE.Mesh>};
  const {cap, sticker} = useLivery();
  const label = useTexture(staticFile(stickerUrl(sticker, 'c-uv200p-2gpm')));
  // 1.5 = the lockup's width on the 1.62" card. A panel label has no slope to sit on here
  // (the 2 GPM's front cover is flat): it spans the 2" cover with the lineup's margins.
  const labelArt = sticker.panel ? 2 * 0.92 : Math.min(1.5, 0.52 * sticker.fill * sticker.aspect);
  label.colorSpace = THREE.SRGBColorSpace;
  label.anisotropy = 8;

  const materials = useMemo(() => {
    const m: Record<Finish, THREE.MeshPhysicalMaterial> = {
      capBlue: new THREE.MeshPhysicalMaterial({
        color: cap,
        roughness: 0.42,
        clearcoat: 0.6,
        clearcoatRoughness: 0.35,
      }),
      polymer: new THREE.MeshPhysicalMaterial({color: MATERIAL.polymer, roughness: 0.55, sheen: 0.2}),
      // Brushed, not mirror: a mirror-polished bracket reflects the empty studio and goes black.
      stainless: new THREE.MeshPhysicalMaterial({color: MATERIAL.stainless, metalness: 0.55, roughness: 0.4}),
      heatsink: new THREE.MeshPhysicalMaterial({color: MATERIAL.heatsink, metalness: 0.5, roughness: 0.5}),
      fitting: new THREE.MeshPhysicalMaterial({color: MATERIAL.fitting, roughness: 0.5}),
      fittingCollet: new THREE.MeshPhysicalMaterial({color: COLOR.line, roughness: 0.45}),
    };
    return m;
  }, [cap]);

  // The x-ray fades the housing parts only; the head, heatsink and fittings stay solid so
  // the unit keeps its silhouette and never reads as a different product.
  const see = [0, 5];
  // Flipping `transparent` needs a material refresh, or a sequential render keeps the old
  // state (see Commercial.tsx Housing) — set needsUpdate whenever it actually changes.
  const setClear = (m: THREE.Material, fade: number) => {
    const t = fade > 0.001;
    if (m.transparent !== t) {
      m.transparent = t;
      m.needsUpdate = true;
    }
    m.depthWrite = fade < 0.5;
  };
  setClear(materials.polymer, xray);
  materials.polymer.opacity = 1 - 0.78 * xray;
  const coverXray = useMemo(() => materials.capBlue.clone(), [materials]);
  const coverFade = xrayCover ? xray : 0;
  setClear(coverXray, coverFade);
  coverXray.opacity = 1 - 0.8 * coverFade;

  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      {PARTS.map((finish, i) => {
        const node = nodes[`part#${i}`];
        if (!node) return null;
        return (
          <mesh
            key={i}
            geometry={node.geometry}
            material={i === 5 ? coverXray : materials[finish]}
            castShadow={shadows}
            receiveShadow={shadows}
            renderOrder={see.includes(i) ? 2 : 0}
          />
        );
      })}
      {/* Front label, as on the production unit: the livery's card and art (white card, blue lockup). */}
      <group position={[0, 1.18, 2.14]}>
        {!sticker.panel && (
          <mesh>
            <planeGeometry args={[1.62, 0.52]} />
            <meshStandardMaterial color={sticker.card} roughness={0.6} transparent opacity={1 - 0.8 * (xrayCover ? xray : 0)} />
          </mesh>
        )}
        <mesh position={[0, 0, 0.002]}>
          <planeGeometry args={[labelArt, labelArt / sticker.aspect]} />
          <meshStandardMaterial map={label} transparent roughness={0.6} opacity={1 - 0.8 * (xrayCover ? xray : 0)} />
        </mesh>
      </group>
      <UvLight glow={glow} xray={xray} />
    </group>
  );
};

/**
 * What the LED does, drawn as light rather than as parts. The CAD is a customer outline
 * with no internals, so nothing inside the chamber is modelled — inventing a reactor
 * would be exactly the fake hardware the brief forbids. A cone of beam-cyan light from
 * the head down through the chamber says "the LED is on" without claiming geometry.
 */
const UvLight: React.FC<{glow: number; xray: number}> = ({glow, xray}) => {
  if (glow <= 0.001) return null;
  const inside = 0.35 + 0.65 * xray;
  return (
    <group>
      {[0.95, 0.7, 0.45].map((r, i) => (
        <mesh key={r} position={[0, -0.05, 0.1]} renderOrder={3}>
          <cylinderGeometry args={[r * 0.35, r, 2.5, 48, 1, true]} />
          <meshBasicMaterial
            color={COLOR.beam}
            transparent
            opacity={glow * inside * (0.16 + i * 0.1)}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}
      <pointLight position={[0, 0.2, 0.4]} color={COLOR.beam} intensity={glow * 6} distance={9} decay={1.6} />
      {/* Spill through the port seams and chamber walls onto whatever is nearby. */}
      <pointLight position={[0, -0.6, 2.4]} color={COLOR.beam} intensity={glow * 3} distance={6} decay={2} />
    </group>
  );
};
