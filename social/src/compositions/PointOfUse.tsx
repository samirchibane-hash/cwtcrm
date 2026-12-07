import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {ContactShadows} from '@react-three/drei';
import * as THREE from 'three';
import {COLOR, GRADIENT, LAYOUT, RADIUS, TYPE} from '../brand';
import {rise, tailOut, ramp, ENTER, POP, SNAP} from '../motion';
import {AUDIENCES, CLAIMS, CTA, MODELS} from '../products';
import {clipReady} from '../clips';
import {Canvas} from '../ui/Canvas';
import {Eyebrow, Headline, Strong, Sub, Label} from '../ui/Text';
import {ModelChip, Pill} from '../ui/Pill';
import {Lockup} from '../ui/Lockup';
import {PropRow} from '../ui/PropRow';
import {EfficacyCards} from '../ui/EfficacyCards';
import {Unit} from '../three/Unit';
import {Studio} from '../three/Studio';
import {CameraRig, CamKey} from '../three/CameraRig';
import {Galley, GalleyState, MARKS} from '../three/Galley';
import {IceMachineSet, ICE_MARKS, PlacementState, SodaSet, SODA_MARKS} from '../three/Commercial';

/**
 * C-UV200P — one 2 GPM module, four points of use: RV galley, gas-station ice machine,
 * fast-food soda fountain, home kitchen sink.
 *
 * Opens on copy (Samir, 2026-09-29: every video hooks with copy in the first frames) —
 * the Applications intro verbatim, at his request. Each application beat opens on its own
 * copy too, with a media window below that starts on a 3D cut-away of the unit installed
 * in that appliance (the manufacturer's CAD, lit, water running through) and crossfades
 * to lifestyle footage of the people it serves. A beat whose clip isn't generated yet
 * holds its 3D for the whole beat, so the ad always renders.
 *
 * Spine: hook 130 · rv 150 · ice 150 · soda 150 · kitchen 150 · efficacy 100 · end 140
 *        = 970f @30 = 32.3s.
 *
 * VO argues, the frame specifies (see memory) — nothing on screen is read back:
 *   hook     "Wherever people fill a glass, there's a line behind the wall."
 *   rv       "In an RV, it rides right under the galley sink."
 *   ice      "Inside the ice machine, it's the last thing the water meets before it freezes."
 *   soda     "Inside the fountain: no warm-up. No mercury. Just light."
 *            (re-recorded: the unit goes IN these appliances, not behind/under them)
 *   kitchen  "And at home, it fits in the space you already have."
 *   efficacy "Its performance has been validated by an independent lab."  (Samir's wording,
 *            2026-09-29 — replaces "Its dose is validated…"; pickup take)
 *   end      "Canopus. Innovation in disinfection."
 * Claims: instantOn ("no warm-up"), mercuryFree, compact, labValidated, brochureTagline.
 * No line implies the LED is flow-switched — that behaviour is unconfirmed.
 */
export const BEATS = {hook: 130, rv: 150, ice: 150, soda: 150, kitchen: 150, efficacy: 100, end: 140} as const;
type BeatName = keyof typeof BEATS;
export const TOTAL = Object.values(BEATS).reduce((a, b) => a + b, 0);
export const OFFSET = (() => {
  let at = 0;
  const out = {} as Record<BeatName, number>;
  for (const k of Object.keys(BEATS) as BeatName[]) {
    out[k] = at;
    at += BEATS[k];
  }
  return out;
})();

/**
 * ElevenLabs eleven-v3, American "Brian", via the Pollo API 2026-09-29; one take cut by
 * silence detection. `from`/`to` are seconds in the file, `at` the frame within the beat.
 */
const VO_FILE = 'audio/vo-point-of-use.mp3';
/** Pickup take, same voice/model: the ice and soda lines corrected to "Inside…". */
const VO_INSIDE = 'audio/vo-point-of-use-inside.mp3';
/** Pickup take: the efficacy line in Samir's wording. Shared with RvGalley. */
const VO_PERF = 'audio/vo-performance-validated.mp3';
const VO: {beat: BeatName; from: number; to: number; at: number; file?: string}[] = [
  {beat: 'hook', from: 0, to: 3.65, at: 12},
  {beat: 'rv', from: 4.3, to: 7.11, at: 10},
  {beat: 'ice', from: 0, to: 4.53, at: 6, file: VO_INSIDE},
  {beat: 'soda', from: 5.12, to: 9.46, at: 6, file: VO_INSIDE},
  {beat: 'kitchen', from: 17.78, to: 20.71, at: 8},
  {beat: 'efficacy', from: 0, to: 3.32, at: 2, file: VO_PERF},
  {beat: 'end', from: 24.83, to: 28.03, at: 12},
];

/** Suno v5.5 "Clarity Stream", take A — shared with Applications, the sibling ad. */
const MUSIC_FILE = 'audio/music-a.mp3';
const MUSIC_LEVEL = 0.16;

const Soundtrack: React.FC = () => {
  const {fps} = useVideoConfig();
  return (
    <>
      <Audio
        src={staticFile(MUSIC_FILE)}
        trimAfter={TOTAL}
        volume={(f) =>
          interpolate(f, [0, 12, TOTAL - 36, TOTAL], [0, MUSIC_LEVEL, MUSIC_LEVEL, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />
      {VO.map(({beat, from, to, at, file = VO_FILE}) => (
        <Sequence key={beat} from={OFFSET[beat] + at} layout="none">
          <Audio src={staticFile(file)} trimBefore={Math.round(from * fps)} trimAfter={Math.round(to * fps)} />
        </Sequence>
      ))}
    </>
  );
};

const G = LAYOUT.gutter;
const P = MODELS[0]; // C-UV200P, 2 GPM
const CHIP = `${P.sku} · ${P.flow}`;
const GL = {antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05};

const Beat: React.FC<{duration: number; children: React.ReactNode}> = ({duration, children}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{opacity: tailOut(frame, duration)}}>{children}</AbsoluteFill>;
};

// ── Hook: the Applications intro, verbatim ────────────────────────────────────────

const HOOK_CAM: CamKey[] = [
  {f: 0, pos: [13, 6.8, 20.4], target: [0, 0.35, 0], fov: 26, shift: [300, 236]},
  {f: BEATS.hook, pos: [11, 5.8, 17.6], target: [0, 0.35, 0], fov: 26, shift: [300, 236]},
];

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame: frame - 10, fps, config: ENTER});
  return (
    <Beat duration={BEATS.hook}>
      <AbsoluteFill style={{opacity: enter}}>
        <ThreeCanvas width={1080} height={1080} shadows gl={GL} camera={{fov: 26, near: 0.1, far: 200}}>
          <CameraRig keys={HOOK_CAM} frame={frame} />
          <Studio shadowSize={6} />
          <Unit rotationY={interpolate(frame, [0, BEATS.hook], [-0.85, 0.2])} position={[0, (1 - enter) * -0.6, 0]} />
          <ContactShadows position={[0, -1.44, 0]} scale={10} blur={2.6} opacity={0.4} far={4} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Lockup width={300} style={{position: 'absolute', top: 84, left: G, ...rise(frame, fps)}} />
      <div style={{position: 'absolute', top: 248, left: G, width: 900}}>
        <Eyebrow style={rise(frame, fps, {delay: 3})}>For OEMs, distributors &amp; installers</Eyebrow>
        <Headline style={{marginTop: 24, ...rise(frame, fps, {delay: 7})}}>
          LED UV-C
          <br />
          <Strong>water disinfection</Strong>,
          <br />
          on demand.
        </Headline>
      </div>
      <Sub style={{position: 'absolute', top: 612, left: G, width: 470, ...rise(frame, fps, {delay: 14})}}>
        Canopus LED UV-C is setting a new standard for inline disinfection &mdash;
        with&nbsp;long&nbsp;lifespans.
      </Sub>
      <ModelChip style={{position: 'absolute', top: 836, left: G, ...rise(frame, fps, {delay: 19})}}>{CHIP}</ModelChip>
    </Beat>
  );
};

// ── Application beats ─────────────────────────────────────────────────────────────

const WIN = {top: 360, width: 900, height: 630} as const;
/** When the window crossfades from the 3D placement to the lifestyle clip. */
const TO_CLIP = 82;
const XFADE = 10;

type SetKind = 'rv' | 'ice' | 'soda' | 'kitchen';

type V3 = [number, number, number];
const v = (x: THREE.Vector3): V3 => [x.x, x.y, x.z];

/**
 * Camera for each set: a wide that says "this is the appliance", pushing in to the unit
 * on the wall as it lights. Positions stay inside each cabinet's footprint so no wall or
 * door edge crosses the lens.
 */
const CAMS: Record<SetKind, CamKey[]> = {
  // Hold the wide long enough to read as the appliance, then land on a medium that keeps
  // the appliance in frame beside the unit — a tight push made all four sets look alike.
  rv: [
    {f: 0, pos: [24, 23, 82], target: [1, 13, -3], fov: 30},
    {f: 34, pos: [22, 22, 77], target: [1, 13, -3], fov: 30},
    {f: 78, pos: [16, 14, 27], target: [6.4, 10.5, -7], fov: 30},
    {f: 150, pos: [15, 13.4, 23], target: [6.6, 10.2, -7], fov: 30},
  ],
  // Ice and soda end looking INTO the ghosted housing, with its outline still in frame.
  ice: [
    {f: 0, pos: [-60, 50, 92], target: [-2, 32, 0], fov: 30},
    {f: 34, pos: [-54, 47, 86], target: [-2, 38, 0], fov: 30},
    {f: 78, pos: [-26, 68, 58], target: [5, 47, 2], fov: 30},
    {f: 150, pos: [-24, 66.5, 54], target: [5, 47, 2], fov: 30},
  ],
  soda: [
    {f: 0, pos: [-44, 60, 94], target: [0, 40, 0], fov: 30},
    {f: 34, pos: [-40, 58, 89], target: [0, 42, 0], fov: 30},
    {f: 78, pos: [-24, 68, 62], target: [3.5, 48, 0], fov: 30},
    {f: 150, pos: [-22, 66.5, 58], target: [3.5, 48, 0], fov: 30},
  ],
  kitchen: [
    {f: 0, pos: [-28, 24, 80], target: [0, 13, -3], fov: 30},
    {f: 34, pos: [-25, 23, 75], target: [0, 13, -3], fov: 30},
    {f: 78, pos: [-2, 14, 27], target: [6.4, 10.5, -7], fov: 30},
    {f: 150, pos: [-0.6, 13.4, 23], target: [6.6, 10.2, -7], fov: 30},
  ],
};

/** Everything installed and running: the tap is open, the LED is lit, water is moving. */
const galleyRunning = (frame: number, xray: number): GalleyState => ({
  drop: 1,
  connect: 1,
  ghost: 0,
  lever: 1,
  travel: 40 + frame * 0.5,
  glow: 1,
  xray,
  treatedTo: 1e6,
  stream: 1,
  streamTreated: 1,
});

const Placement: React.FC<{kind: SetKind; frame: number}> = ({kind, frame}) => {
  // The chamber goes glass as the camera arrives, so the wide reads as "the product" first.
  const xray = ramp(frame, 50, 74);
  // Ice and soda: the housing goes glass first, so the viewer sees the unit is INSIDE.
  const s: PlacementState = {travel: 40 + frame * 0.5, glow: 1, xray, reveal: ramp(frame, 30, 56)};
  return (
    <ThreeCanvas width={WIN.width} height={WIN.height} shadows gl={GL} camera={{fov: 30, near: 0.5, far: 500}}>
      <CameraRig keys={CAMS[kind]} frame={frame} />
      <Studio shadowSize={kind === 'ice' || kind === 'soda' ? 60 : 34} />
      {kind === 'rv' && <Galley s={galleyRunning(frame, xray)} />}
      {kind === 'kitchen' && <Galley s={galleyRunning(frame, xray)} variant="kitchen" />}
      {kind === 'ice' && <IceMachineSet s={s} />}
      {kind === 'soda' && <SodaSet s={s} />}
    </ThreeCanvas>
  );
};

/**
 * One point of use. Copy first (it's the frame the viewer lands on), media window below:
 * 3D placement, then the people it's for. The 3D canvas unmounts once the clip has fully
 * covered it — four live WebGL contexts in one ad would be wasted render time.
 */
const Application: React.FC<{
  kind: SetKind;
  duration: number;
  audience: string;
  eyebrow: string;
  headline: React.ReactNode;
  prop: string;
  /** First clip on disk wins; none on disk = 3D holds for the whole beat. */
  clips: string[];
  trim?: number;
  right?: boolean;
}> = ({kind, duration, audience, eyebrow, headline, prop, clips, trim = 0, right}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const clip = clips.find(clipReady);
  const clipIn = clip ? interpolate(frame, [TO_CLIP, TO_CLIP + XFADE], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
  const side: React.CSSProperties = right ? {right: G, textAlign: 'right'} : {left: G};
  const chipRise = rise(frame, fps, {delay: 12, config: SNAP});
  return (
    <Beat duration={duration}>
      <div style={{position: 'absolute', top: 84, ...side, ...rise(frame, fps, {config: SNAP})}}>
        <Pill>{audience}</Pill>
      </div>
      <Eyebrow style={{position: 'absolute', top: 166, ...side, ...rise(frame, fps, {delay: 2, config: SNAP})}}>{eyebrow}</Eyebrow>
      <Headline small style={{position: 'absolute', top: 206, width: 900, ...side, ...rise(frame, fps, {delay: 4, config: SNAP})}}>
        {headline}
      </Headline>
      <PropRow
        style={{
          position: 'absolute',
          top: 290,
          ...side,
          flexDirection: right ? 'row-reverse' : 'row',
          ...rise(frame, fps, {delay: 8, config: SNAP}),
        }}
      >
        {prop}
      </PropRow>
      <div
        style={{
          position: 'absolute',
          top: WIN.top,
          left: G,
          width: WIN.width,
          height: WIN.height,
          borderRadius: RADIUS.lg,
          overflow: 'hidden',
          background: COLOR.ice,
          border: `2px solid ${COLOR.paper}`,
          boxShadow: '0 18px 44px rgba(28,102,152,0.18)',
          ...rise(frame, fps, {delay: 3, distance: 40, config: SNAP}),
        }}
      >
        {clipIn < 1 && (
          <AbsoluteFill>
            <Placement kind={kind} frame={frame} />
          </AbsoluteFill>
        )}
        {clip && frame >= TO_CLIP - 1 && (
          <AbsoluteFill style={{opacity: clipIn}}>
            <OffthreadVideo
              src={staticFile(`clips/${clip}.mp4`)}
              trimBefore={trim}
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${interpolate(frame, [TO_CLIP, duration], [1.02, 1.07])})`,
              }}
            />
          </AbsoluteFill>
        )}
        {/* The SKU rides the 3D shot — it's the product in frame; the footage is the people. */}
        <ModelChip
          style={{
            position: 'absolute',
            left: 28,
            bottom: 28,
            ...chipRise,
            // rise() writes opacity too — multiply, don't overwrite.
            opacity: chipRise.opacity * (1 - clipIn),
          }}
        >
          {CHIP}
        </ModelChip>
      </div>
    </Beat>
  );
};

// ── End card ──────────────────────────────────────────────────────────────────────

const END_UNIT_Y = -58;

const End: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const glow = interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp'});
  const disc = rise(frame, fps, {delay: 8, distance: 40});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <AbsoluteFill style={{background: GRADIENT.groundDeep}} />
      <AbsoluteFill style={{background: GRADIENT.beamGlow, opacity: 0.28 * glow, transform: 'translateY(130px) scale(1.25)'}} />
      <Lockup width={360} white style={rise(frame, fps, {config: POP})} />
      <div
        style={{
          marginTop: 40,
          width: 300,
          height: 300,
          borderRadius: '50%',
          background: COLOR.paper,
          boxShadow: `0 0 0 12px rgba(255,255,255,0.10), 0 0 60px 8px ${COLOR.beam}40, 0 30px 60px rgba(3,20,35,0.45)`,
          ...disc,
        }}
      />
      <ModelChip style={{marginTop: 30, ...rise(frame, fps, {delay: 12})}}>{P.sku}</ModelChip>
      <Label style={{marginTop: 26, color: COLOR.ice, ...rise(frame, fps, {delay: 16})}}>OEMs · Distributors · Installers</Label>
      <div
        style={{
          ...TYPE.cta,
          marginTop: 46,
          padding: '18px 38px',
          borderRadius: RADIUS.pill,
          background: COLOR.orange,
          color: COLOR.paper,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          ...rise(frame, fps, {delay: 20}),
        } as React.CSSProperties}
      >
        <span style={{fontWeight: 500}}>{CTA.line}</span>
        <span style={{fontWeight: 800}}>{CTA.target}</span>
      </div>
      <AbsoluteFill style={{opacity: disc.opacity, transform: disc.transform}}>
        <ThreeCanvas width={1080} height={1080} gl={GL} camera={{fov: 22, near: 0.1, far: 200}}>
          <CameraRig keys={[{f: 0, pos: [27.5, 13.3, 46], target: [0, 0.35, 0], fov: 22, shift: [0, END_UNIT_Y]}]} frame={frame} />
          <Studio />
          <Unit rotationY={interpolate(frame, [0, BEATS.end], [-0.55, 0.45])} glow={1} shadows={false} />
        </ThreeCanvas>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── Assembly ──────────────────────────────────────────────────────────────────────

export const Core: React.FC<{embedded?: boolean}> = ({embedded}) => (
  <Canvas embedded={embedded}>
    <Soundtrack />
    <Sequence from={OFFSET.hook} durationInFrames={BEATS.hook}>
      <Hook />
    </Sequence>
    <Sequence from={OFFSET.rv} durationInFrames={BEATS.rv}>
      <Application
        kind="rv"
        duration={BEATS.rv}
        audience={AUDIENCES.rv}
        eyebrow="RVs"
        headline={
          <>
            Rugged <Strong>for the road.</Strong>
          </>
        }
        prop={CLAIMS.compact}
        clips={['rv-pour']}
        trim={6}
      />
    </Sequence>
    <Sequence from={OFFSET.ice} durationInFrames={BEATS.ice}>
      <Application
        kind="ice"
        duration={BEATS.ice}
        audience={AUDIENCES.ice}
        eyebrow="Ice machines"
        headline={
          <>
            Cold water <Strong>stays cold.</Strong>
          </>
        }
        prop={CLAIMS.fastService}
        // Product-only ice shot (Samir, 2026-09-29): the man at the dispenser read too close to the
        // kids at the soda fountain. pou-ice-station stays on disk, unused.
        clips={['ice-machine']}
        right
      />
    </Sequence>
    <Sequence from={OFFSET.soda} durationInFrames={BEATS.soda}>
      <Application
        kind="soda"
        duration={BEATS.soda}
        audience={AUDIENCES.hospitality}
        eyebrow="Soda fountains"
        headline={
          <>
            On for <Strong>every refill.</Strong>
          </>
        }
        prop={CLAIMS.instantOn}
        clips={['pou-soda']}
      />
    </Sequence>
    <Sequence from={OFFSET.kitchen} durationInFrames={BEATS.kitchen}>
      <Application
        kind="kitchen"
        duration={BEATS.kitchen}
        audience={AUDIENCES.residential}
        eyebrow="Kitchen sinks"
        headline={
          <>
            {/* CLAIMS.longLife, Samir's wording (2026-09-29). */}
            Long lifespan <Strong>at the tap.</Strong>
          </>
        }
        prop={CLAIMS.mercuryFree}
        clips={['pou-kitchen']}
        // the clip opens with her head out of frame; start a second in
        trim={30}
        right
      />
    </Sequence>
    <Sequence from={OFFSET.efficacy} durationInFrames={BEATS.efficacy}>
      <Beat duration={BEATS.efficacy}>
        <EfficacyCards />
      </Beat>
    </Sequence>
    <Sequence from={OFFSET.end} durationInFrames={BEATS.end}>
      <End />
    </Sequence>
  </Canvas>
);

export const Square: React.FC = () => <Core />;

const STORY_MASK = 'linear-gradient(to bottom, transparent 0%, black 9%, black 88%, transparent 100%)';

/** Same Story furniture as the sibling ads. */
export const Story: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const furniture = interpolate(frame, [OFFSET.end - 14, OFFSET.end + 4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const endGround = interpolate(frame, [OFFSET.end - 8, OFFSET.end + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const intro = rise(frame, fps);
  const introDelayed = rise(frame, fps, {delay: 8});
  return (
    <Canvas>
      <AbsoluteFill style={{background: GRADIENT.groundDeep, opacity: endGround}} />
      <Lockup width={250} style={{position: 'absolute', top: 150, left: G, ...intro, opacity: intro.opacity * furniture}} />
      <div
        style={{
          position: 'absolute',
          top: 420,
          left: 0,
          width: 1080,
          height: 1080,
          overflow: 'hidden',
          WebkitMaskImage: STORY_MASK,
          maskImage: STORY_MASK,
        }}
      >
        <Core embedded />
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: LAYOUT.storySafeBottom,
          left: G,
          width: 1080 - G * 2,
          ...introDelayed,
          opacity: introDelayed.opacity * furniture,
        }}
      >
        <div style={{height: 2, background: COLOR.line, marginBottom: 28}} />
        <div style={{...TYPE.cta, color: COLOR.blue, fontWeight: 500} as React.CSSProperties}>
          {CTA.line} <span style={{color: COLOR.orange, fontWeight: 800}}>{CTA.target}</span>
        </div>
      </div>
    </Canvas>
  );
};

/** 1080 composition, downscaled at render time — never CSS-scale a ThreeCanvas (README). */
export const EMAIL_HEAD_START = 30;

export const Email: React.FC = () => (
  <AbsoluteFill style={{background: COLOR.ice, overflow: 'hidden'}}>
    <Sequence from={-EMAIL_HEAD_START}>
      <Core embedded />
    </Sequence>
  </AbsoluteFill>
);
