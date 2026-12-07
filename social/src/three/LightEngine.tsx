import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useGLTF} from '@react-three/drei';
import {MATERIAL} from '../brand';
import {staticFile} from 'remotion';
import {MODEL_URL} from './Unit';

/**
 * The C-UV200P (2 GPM) LED Light Engine on its own, for a "this is the part you replace"
 * moment (Stickman Ep01, 2026-12-02). It is part#3 of the same CAD (CPS-0407): the black
 * pin-fin heatsink, 1.46 × 0.38 × 2.28 in. As with the 10 GPM swap (LedSwap.tsx), the CAD
 * carries no LED board or harness, so the fins ARE the engine on screen. Nothing is drawn
 * in their place.
 *
 * Re-centred on its own bounding box (the CAD origin sits in the chamber), never rescaled.
 */
export const ENGINE = {width: 1.46, depth: 2.28, thickness: 0.38} as const;

export const LightEngine: React.FC<{rotationY?: number; tilt?: number; scale?: number}> = ({rotationY = 0, tilt = 0, scale = 1}) => {
  const {nodes} = useGLTF(MODEL_URL) as unknown as {nodes: Record<string, THREE.Mesh>};
  const geom = nodes['part#3'].geometry;
  const center = useMemo(() => {
    geom.computeBoundingBox();
    const c = new THREE.Vector3();
    geom.boundingBox!.getCenter(c);
    return c;
  }, [geom]);
  const material = useMemo(
    () => new THREE.MeshPhysicalMaterial({color: MATERIAL.heatsink, metalness: 0.5, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3}),
    [],
  );
  return (
    <group rotation={[tilt, rotationY, 0]} scale={scale}>
      <mesh geometry={geom} material={material} position={[-center.x, -center.y, -center.z]} />
    </group>
  );
};

/**
 * The C-UV200PS (4 GPM) LED Light Engine on its own (Stickman Ep02, 2026-12-02): the
 * ATS054054025-PF041 pin-fin heatsink (165 fused solids, 54 × 54 × 25 mm) on top of the
 * 4 GPM CAD. Samir confirmed the fins stand for the engine, as on the 2 GPM; the CAD has no
 * LED board, so nothing is drawn in its place. World transforms are baked from the GLB,
 * then the group is re-centred on its own box. Never rescaled.
 */
const URL_4GPM = staticFile('models/c-uv200ps-4gpm.glb');
export const LightEngine4gpm: React.FC<{rotationY?: number; tilt?: number; scale?: number}> = ({rotationY = 0, tilt = 0, scale = 1}) => {
  const {scene} = useGLTF(URL_4GPM);
  const {geoms, center} = useMemo(() => {
    scene.updateMatrixWorld(true);
    const out: THREE.BufferGeometry[] = [];
    scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh && m.name.startsWith('ATS054054025')) out.push(m.geometry.clone().applyMatrix4(m.matrixWorld));
    });
    const box = new THREE.Box3();
    out.forEach((g) => {
      g.computeBoundingBox();
      box.union(g.boundingBox!);
    });
    return {geoms: out, center: box.getCenter(new THREE.Vector3())};
  }, [scene]);
  const material = useMemo(
    () => new THREE.MeshPhysicalMaterial({color: MATERIAL.heatsink, metalness: 0.5, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3}),
    [],
  );
  return (
    <group rotation={[tilt, rotationY, 0]} scale={scale}>
      {geoms.map((g, i) => (
        <mesh key={i} geometry={g} material={material} position={[-center.x, -center.y, -center.z]} />
      ))}
    </group>
  );
};
