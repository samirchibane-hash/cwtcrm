import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {ContactShadows} from '@react-three/drei';
import * as THREE from 'three';
import {Canvas} from '../ui/Canvas';
import {Unit} from '../three/Unit';
import {Studio} from '../three/Studio';

/**
 * Geometry/material check for the CAD unit — not a deliverable. One revolution, so every
 * face and both ports are seen once. Render a few stills from it after re-converting the
 * STEP or changing a finish.
 */
export const UnitTurntable: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  return (
    <Canvas>
      <ThreeCanvas
        width={width}
        height={height}
        shadows
        gl={{antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping}}
        camera={{position: [7, 4, 11], fov: 26, near: 0.1, far: 200}}
        onCreated={({camera}) => camera.lookAt(0, 0.35, 0)}
      >
        <Studio shadowSize={6} />
        <Unit rotationY={(frame / durationInFrames) * Math.PI * 2} glow={frame > durationInFrames / 2 ? 1 : 0} xray={frame > durationInFrames * 0.75 ? 1 : 0} />
        <ContactShadows position={[0, -1.44, 0]} scale={10} blur={2.4} opacity={0.45} far={4} />
      </ThreeCanvas>
    </Canvas>
  );
};
