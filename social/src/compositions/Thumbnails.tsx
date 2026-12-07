import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import * as THREE from 'three';
import {COLOR, LAYOUT, RADIUS} from '../brand';
import {MODELS} from '../products';
import {Canvas} from '../ui/Canvas';
import {Eyebrow, Headline, Strong} from '../ui/Text';
import {ModelChip} from '../ui/Pill';
import {Lockup} from '../ui/Lockup';
import {Studio} from '../three/Studio';
import {CameraRig} from '../three/CameraRig';
import {Unit} from '../three/Unit';

/**
 * LinkedIn thumbnail for PointOfUse (1080×1080 PNG). A thumbnail is read at ~300px in the
 * feed, so: the video's own hook as the headline, set big; the four points of use as real
 * frames from the ad's clips (public/thumbs/, pulled at each clip's best moment); the CAD
 * unit in the white disc Canopus posts use for product badges. No play button — LinkedIn
 * draws its own over video posts, and a second one would sit on top of it.
 */
const P = MODELS[0];
const G = LAYOUT.gutter - 18; // a thumbnail can run slightly wider than the ad's gutter
const GL = {antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05};

const TILES = [
  {src: 'thumbs/rv-pour.jpg', label: 'RVs', pos: 'center 30%'},
  {src: 'thumbs/ice-machine.jpg', label: 'Ice machines', pos: 'center 55%'},
  {src: 'thumbs/pou-soda.jpg', label: 'Soda fountains', pos: 'center 40%'},
  {src: 'thumbs/pou-kitchen.jpg', label: 'Kitchen sinks', pos: 'center 35%'},
] as const;

const GRID = {top: 408, gap: 16, height: 612} as const;
const TILE_W = (1080 - G * 2 - GRID.gap) / 2;
const TILE_H = (GRID.height - GRID.gap) / 2;
const DISC = 290;

export const PointOfUseThumbnail: React.FC = () => {
  const frame = useCurrentFrame();
  const discCx = 540;
  const discCy = GRID.top + GRID.height / 2;
  return (
    <Canvas>
      <Lockup width={250} style={{position: 'absolute', top: 64, left: G}} />
      <Eyebrow style={{position: 'absolute', top: 166, left: G, fontSize: 24}}>One module · four points of use</Eyebrow>
      <Headline style={{position: 'absolute', top: 204, left: G, width: 940, fontSize: 80, lineHeight: 1.02}}>
        LED UV-C <Strong>water</Strong>
        <br />
        <Strong>disinfection</Strong>, on demand.
      </Headline>
      <ModelChip style={{position: 'absolute', top: 64, right: G, fontSize: 28}}>
        {P.sku} · {P.flow}
      </ModelChip>

      {TILES.map((t, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const left = G + col * (TILE_W + GRID.gap);
        const top = GRID.top + row * (TILE_H + GRID.gap);
        // Labels sit in the tile's OUTER corner so the centre disc never covers them.
        const labelSide: React.CSSProperties = col === 0 ? {left: 18} : {right: 18};
        const labelV: React.CSSProperties = row === 0 ? {top: 18} : {bottom: 18};
        return (
          <div
            key={t.src}
            style={{
              position: 'absolute',
              left,
              top,
              width: TILE_W,
              height: TILE_H,
              borderRadius: RADIUS.md,
              overflow: 'hidden',
              border: `2px solid ${COLOR.paper}`,
              boxShadow: '0 14px 34px rgba(28,102,152,0.16)',
            }}
          >
            <Img src={staticFile(t.src)} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: t.pos}} />
            <div
              style={{
                position: 'absolute',
                ...labelSide,
                ...labelV,
                padding: '8px 16px',
                borderRadius: RADIUS.pill,
                background: 'rgba(255,255,255,0.92)',
                color: COLOR.blue,
                fontSize: 24,
                fontWeight: 700,
                boxShadow: '0 6px 16px rgba(3,20,35,0.18)',
              }}
            >
              {t.label}
            </div>
          </div>
        );
      })}

      {/* the unit, in the badge disc, at the crossing of the four tiles */}
      <div
        style={{
          position: 'absolute',
          left: discCx - DISC / 2,
          top: discCy - DISC / 2,
          width: DISC,
          height: DISC,
          borderRadius: '50%',
          background: COLOR.paper,
          boxShadow: `0 0 0 10px rgba(255,255,255,0.55), 0 0 50px 6px ${COLOR.beam}55, 0 24px 50px rgba(3,20,35,0.35)`,
        }}
      />
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <ThreeCanvas width={1080} height={1080} gl={GL} camera={{fov: 20, near: 0.1, far: 200}}>
          <CameraRig
            keys={[{f: 0, pos: [35.5, 17.5, 59], target: [0, 0.35, 0], fov: 20, shift: [0, discCy - 540]}]}
            frame={frame}
          />
          <Studio />
          <Unit rotationY={-0.2} glow={1} shadows={false} />
        </ThreeCanvas>
      </AbsoluteFill>
    </Canvas>
  );
};
