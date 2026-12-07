import React, {useLayoutEffect} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Easing, interpolate} from 'remotion';

type V3 = [number, number, number];

/**
 * One camera move = a list of keys. Between keys the camera eases (in-out cubic) on
 * position, target and lens together, so every move starts and lands like a dolly on a
 * track rather than a free-floating drone. Holding = two keys with the same values.
 *
 * `shift` is a lens shift in 1080-canvas px: it moves the subject on screen without
 * changing perspective. That's how the subject sits under the headline instead of dead
 * centre, the way a product photographer would frame for copy.
 */
export type CamKey = {f: number; pos: V3; target: V3; fov?: number; shift?: [number, number]};

const ease = Easing.inOut(Easing.cubic);

export const sampleCam = (keys: CamKey[], frame: number) => {
  let i = 0;
  while (i < keys.length - 2 && frame > keys[i + 1].f) i++;
  const a = keys[i];
  const b = keys[Math.min(i + 1, keys.length - 1)];
  const t = a.f === b.f ? 1 : interpolate(frame, [a.f, b.f], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const mix = (x: number, y: number) => x + (y - x) * t;
  const m3 = (x: V3, y: V3): V3 => [mix(x[0], y[0]), mix(x[1], y[1]), mix(x[2], y[2])];
  const sa = a.shift ?? [0, 0];
  const sb = b.shift ?? [0, 0];
  return {
    pos: m3(a.pos, b.pos),
    target: m3(a.target, b.target),
    fov: mix(a.fov ?? 30, b.fov ?? 30),
    shift: [mix(sa[0], sb[0]), mix(sa[1], sb[1])] as [number, number],
  };
};

export const CameraRig: React.FC<{keys: CamKey[]; frame: number}> = ({keys, frame}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const size = useThree((s) => s.size);
  useLayoutEffect(() => {
    const c = sampleCam(keys, frame);
    camera.position.set(...c.pos);
    camera.fov = c.fov;
    camera.lookAt(...c.target);
    const k = size.width / 1080;
    // Positive shift moves the subject right/down on screen.
    camera.setViewOffset(size.width, size.height, -c.shift[0] * k, -c.shift[1] * k, size.width, size.height);
    camera.updateProjectionMatrix();
  });
  return null;
};
