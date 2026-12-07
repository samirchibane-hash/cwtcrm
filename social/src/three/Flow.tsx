import React, {useLayoutEffect, useMemo, useRef} from 'react';
import * as THREE from 'three';
import {COLOR, MATERIAL} from '../brand';

type V3 = [number, number, number];

/**
 * Plumbing path: straight runs joined by bends of radius `bend`, the way tubing is
 * actually routed. Catmull-Rom through the same points would wander and overshoot.
 */
export const pipe = (points: V3[], bend = 0.9): THREE.CurvePath<THREE.Vector3> => {
  const p = points.map((v) => new THREE.Vector3(...v));
  const path = new THREE.CurvePath<THREE.Vector3>();
  let cursor = p[0].clone();
  for (let i = 1; i < p.length; i++) {
    const corner = p[i];
    if (i === p.length - 1) {
      path.add(new THREE.LineCurve3(cursor, corner));
      break;
    }
    const inDir = corner.clone().sub(p[i - 1]).normalize();
    const outDir = p[i + 1].clone().sub(corner).normalize();
    const r = Math.min(bend, corner.distanceTo(p[i - 1]) / 2, corner.distanceTo(p[i + 1]) / 2);
    const a = corner.clone().addScaledVector(inDir, -r);
    const b = corner.clone().addScaledVector(outDir, r);
    path.add(new THREE.LineCurve3(cursor, a));
    path.add(new THREE.QuadraticBezierCurve3(a, corner, b));
    cursor = b;
  }
  return path;
};

const RADIAL = 14;

/** A tube whose visible length is a fraction of the whole — for tubing that "grows". */
const useTube = (curve: THREE.Curve<THREE.Vector3>, radius: number) =>
  useMemo(() => {
    const length = curve.getLength();
    const segments = Math.max(24, Math.round(length * 5));
    return {geometry: new THREE.TubeGeometry(curve, segments, radius, RADIAL, false), segments, length};
  }, [curve, radius]);

const reveal = (g: THREE.TubeGeometry, segments: number, p: number) => {
  const per = RADIAL * 6;
  g.setDrawRange(0, Math.round(THREE.MathUtils.clamp(p, 0, 1) * segments) * per);
};

export type FlowLineProps = {
  curve: THREE.Curve<THREE.Vector3>;
  /** Outer diameter/2 in inches. 1/4" RO tubing = 0.125; drawn a touch fat to read on screen. */
  radius?: number;
  /** 0–1: how much of the tubing exists (install animation). */
  build?: number;
  /** 0–1: how much of the tubing holds water. */
  fill?: number;
  /** Distance in inches the water has moved — drives the particles. Constant = still water. */
  travel?: number;
  /**
   * Distance along this line (inches from its start) behind which water is treated —
   * particles there render beam-cyan. -1 = none treated.
   */
  treatedTo?: number;
  /** Same, from the far end: particles at or beyond this distance are treated. */
  treatedFrom?: number;
  /** Inches between particles. */
  spacing?: number;
  /** Waste/drain lines: muted, no particles. */
  quiet?: boolean;
  /** Shows an open tube end with a cap ring — the line before it's connected. */
  openEnd?: boolean;
  /** Particles only, no tubing — water moving through a housing we don't model. */
  dotsOnly?: boolean;
  /** 0–1 particle opacity. */
  dotOpacity?: number;
};

export const FlowLine: React.FC<FlowLineProps> = ({
  curve,
  radius = 0.19,
  build = 1,
  fill = 1,
  travel = 0,
  treatedTo = -1,
  treatedFrom = -1,
  spacing = 0.85,
  quiet = false,
  openEnd = false,
  dotsOnly = false,
  dotOpacity = 1,
}) => {
  const outer = useTube(curve, radius);
  const inner = useTube(curve, radius * 0.58);
  reveal(outer.geometry, outer.segments, build);
  reveal(inner.geometry, inner.segments, Math.min(build, fill));

  const count = quiet ? 0 : Math.floor(outer.length / spacing);
  const dots = useRef<THREE.InstancedMesh>(null);
  const tmp = useMemo(() => new THREE.Object3D(), []);
  const raw = useMemo(() => new THREE.Color(COLOR.blue), []);
  const treated = useMemo(() => new THREE.Color(COLOR.beam), []);

  useLayoutEffect(() => {
    const mesh = dots.current;
    if (!mesh) return;
    const visible = outer.length * Math.min(build, fill);
    for (let i = 0; i < count; i++) {
      const s = (((i * spacing + travel) % outer.length) + outer.length) % outer.length;
      const on = s < visible - 0.1;
      const pt = curve.getPointAt(Math.min(0.9999, s / outer.length));
      tmp.position.copy(pt);
      tmp.scale.setScalar(on ? 1 : 0);
      tmp.updateMatrix();
      mesh.setMatrixAt(i, tmp.matrix);
      const isTreated = (treatedTo >= 0 && s <= treatedTo) || (treatedFrom >= 0 && s >= treatedFrom);
      mesh.setColorAt(i, isTreated ? treated : raw);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  const tip = useMemo(() => {
    const at = Math.max(0.0001, Math.min(1, build));
    return {p: curve.getPointAt(at), q: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), curve.getTangentAt(at))};
  }, [curve, build]);

  return (
    <group>
      {!dotsOnly && (
        <mesh geometry={outer.geometry} castShadow renderOrder={1}>
          <meshPhysicalMaterial
            color={quiet ? COLOR.line : MATERIAL.tubing}
            roughness={0.25}
            transparent
            opacity={quiet ? 0.9 : 0.4}
            depthWrite={false}
          />
        </mesh>
      )}
      {!quiet && !dotsOnly && (
        <mesh geometry={inner.geometry} renderOrder={0}>
          <meshStandardMaterial color={COLOR.iceDeep} roughness={0.3} transparent opacity={0.85} />
        </mesh>
      )}
      {count > 0 && (
        // Transparent so they sort AFTER the tube wall; opaque dots get drawn first and
        // the white tube washes them out to grey.
        <instancedMesh ref={dots} args={[undefined, undefined, count]} renderOrder={3}>
          <sphereGeometry args={[radius * 0.62, 12, 10]} />
          <meshBasicMaterial toneMapped={false} transparent opacity={dotOpacity} depthWrite={false} />
        </instancedMesh>
      )}
      {openEnd && build > 0.01 && (
        <mesh position={tip.p} quaternion={tip.q}>
          <cylinderGeometry args={[radius * 1.02, radius * 1.02, 0.05, RADIAL]} />
          <meshStandardMaterial color={COLOR.line} roughness={0.5} />
        </mesh>
      )}
    </group>
  );
};
