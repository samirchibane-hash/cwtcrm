import React from 'react';
import {Environment, Lightformer} from '@react-three/drei';
import {COLOR} from '../brand';

/**
 * Product-viz lighting: a big soft key from upper left, a cool rim from behind right, and
 * a studio environment built from Lightformers so the stainless and the clearcoat have
 * something to reflect. Built in-scene rather than from an HDRI download — renders must
 * not depend on the network, and every value here is deterministic frame to frame.
 *
 * `deep` rebalances for the blue end card: the blue cap would sink into a blue ground, so
 * the rim comes up hard and white to cut the silhouette out.
 *
 * `neutral` lights white instead of ice-blue — for a private-label livery, where a cool
 * fill would turn a yellow housing green.
 */
export const Studio: React.FC<{deep?: boolean; shadowSize?: number; neutral?: boolean}> = ({deep, shadowSize = 30, neutral}) => {
  const ice = neutral ? COLOR.paper : COLOR.ice;
  const iceDeep = neutral ? COLOR.paper : COLOR.iceDeep;
  return (
  <>
    <hemisphereLight args={[COLOR.paper, deep ? COLOR.blueDeep : ice, deep ? 0.5 : 0.9]} />
    <directionalLight
      position={[-18, 30, 22]}
      intensity={deep ? 1.6 : 2.2}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0004}
      shadow-normalBias={0.02}
      shadow-camera-left={-shadowSize}
      shadow-camera-right={shadowSize}
      shadow-camera-top={shadowSize}
      shadow-camera-bottom={-shadowSize}
      shadow-camera-near={1}
      shadow-camera-far={120}
    />
    <directionalLight position={[20, 12, -18]} intensity={deep ? 3.2 : 1.2} color={deep ? COLOR.paper : ice} />
    <directionalLight position={[6, -4, 20]} intensity={0.35} color={ice} />
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={2.2} position={[-6, 8, 6]} scale={[10, 6, 1]} color={COLOR.paper} />
      <Lightformer form="rect" intensity={1.4} position={[8, 3, 4]} scale={[4, 10, 1]} color={ice} />
      <Lightformer form="rect" intensity={deep ? 3 : 1} position={[4, 4, -8]} scale={[12, 3, 1]} color={COLOR.paper} />
      <Lightformer form="ring" intensity={0.8} position={[0, -6, 2]} scale={6} color={iceDeep} />
    </Environment>
  </>
  );
};
