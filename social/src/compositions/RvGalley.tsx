import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, useCurrentFrame, useVideoConfig, interpolate, spring, staticFile} from 'remotion';
import {clipReady} from '../clips';
import {ThreeCanvas} from '@remotion/three';
import {ContactShadows} from '@react-three/drei';
import * as THREE from 'three';
import {COLOR, GRADIENT, LAYOUT, RADIUS, TYPE} from '../brand';
import {rise, tailOut, ramp, stagger, ENTER, POP, SNAP} from '../motion';
import {AUDIENCES, CLAIMS, CTA, MODELS} from '../products';
import {Canvas} from '../ui/Canvas';
import {Eyebrow, Headline, Strong, Sub, Label} from '../ui/Text';
import {ModelChip, Pill} from '../ui/Pill';
import {Lockup} from '../ui/Lockup';
import {PropRow} from '../ui/PropRow';
import {EfficacyCards} from '../ui/EfficacyCards';
import {Unit} from '../three/Unit';
import {Studio} from '../three/Studio';
import {CameraRig, CamKey} from '../three/CameraRig';
import {Galley, GalleyState, ROUTE_LENGTH} from '../three/Galley';

/**
 * C-UV200P in an RV galley.
 *
 * FOCUS IS THE LED UV-C, NOT THE RO (Samir, 2026-09-29). The 3-stage tankless RO is in
 * the set because UV needs pre-treatment and that's how a real galley is plumbed — it
 * stays unlabelled background. No copy, VO line or call-out is about the RO.
 * The hook copy is the Applications intro, re-aimed at the RV seat.
 *
 * Built on the Applications spine (hook → acts → efficacy → end card, VO-timed, same
 * type, palette and end card) with the live-action application beats replaced by one
 * continuous 3D shot rendered from the manufacturer's CAD (CPS-0407). The product is
 * never drawn by a generative model: the unit is the STEP geometry; the set around it
 * is generic and drawn in the brand palette.
 *
 * Audience: RV & marine OEMs, dealers and installers.
 *
 * Spine: hook 110 · cold 105 · galley 115 · install 120 · treat 128 · pour 100 ·
 *        efficacy 104 · dinner 78 · end 140 = 1000f @30 = 33.3s. Timed to the voiceover.
 *
 * Lifestyle footage (Veo via Pollo, src/clips.ts) bookends the 3D: the arrival shot
 * (straight after the hook — never before it) sets the scene the VO describes, the pour lands "it's on the moment the tap is" on a real
 * family, and dinner carries the music into the end card. The footage never shows the
 * unit — the 3D does that — so no frame has a model's idea of Canopus hardware.
 * The pour and dinner clips were cast by Veo as different families, so they're cut as
 * separate vignettes with the 3D between them, never back to back.
 *
 * The galley, install and treat beats share ONE camera move and one 3D scene: only the
 * copy cuts between them. That continuity is the point — it's one system, and the
 * viewer watches the unit go into it and switch on.
 */
export const BEATS = {
  // Copy first — Samir, 2026-09-29: every video hooks with copy in the first frames.
  hook: 110,
  cold: 105,
  galley: 115,
  install: 120,
  treat: 128,
  pour: 100,
  efficacy: 104,
  dinner: 78,
  end: 140,
} as const;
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
 * Voiceover: one ElevenLabs take (eleven-v3, American "Brian", via Pollo 2026-09-29),
 * cut by silence detection. `from`/`to` are seconds in the file, `at` is the frame within
 * the beat. Third take — the first two read the headlines back and used the British
 * voice, which mispronounced the name (see memory: VO argues, the frame specifies).
 *
 * The VO carries the argument; the frame carries the specifics. Side by side:
 *   cold     VO "On the road, water sits in tanks and lines for days."
 *            ON family arriving at a lakeside campsite (footage)
 *   hook     VO — (music; the headline gets the floor)
 *            ON "LED UV-C water disinfection, on demand."
 *   galley   VO "So the last thing it meets before the tap… is light."   (slot appears on "light")
 *            ON "Made for the RV galley." · Chemical-free water disinfection
 *   install  VO "The C-UV200P fits wherever the line runs."
 *            ON "Space-saving, by design." · Versatile compatibility · C-UV200P · 2 GPM
 *   treat    VO "No warm-up. No mercury. No lamp to replace."
 *            ON "Switches on, instantly." · Mercury-free
 *   pour     VO "It's on the moment the tap is."
 *            ON mother pours a glass at the galley tap, daughter drinks (footage)
 *   efficacy VO "Its performance has been validated by an independent lab." (pickup take)
 *            ON the two efficacy cards
 *   dinner   VO — (music)   ON family at dusk, pitcher pouring (footage)
 *   end      VO "Canopus. Innovation in disinfection."   ON lockup, SKU, CTA
 * Claims: instantOn ("no warm-up", "on the moment"), mercuryFree, noLamps, compact,
 * labValidated, brochureTagline. "Water sits in tanks and lines for days" is context
 * about RV plumbing, not a product claim.
 */
const VO_FILE = 'audio/vo-rv-galley.mp3';
const VO: {beat: BeatName; from: number; to: number; at: number; file?: string}[] = [
  {beat: 'cold', from: 0, to: 3.41, at: 8},
  {beat: 'galley', from: 3.92, to: 7.11, at: 6},
  {beat: 'install', from: 7.85, to: 11.24, at: 8},
  {beat: 'treat', from: 11.7, to: 15.36, at: 6},
  {beat: 'pour', from: 15.81, to: 17.67, at: 10},
  {beat: 'efficacy', from: 0, to: 3.32, at: 3, file: 'audio/vo-performance-validated.mp3'},
  {beat: 'end', from: 21.42, to: 24.53, at: 12},
];

/** Suno v5.5 "Clarity Stream", take B — take A carries the Applications ad. */
const MUSIC_FILE = 'audio/music-b.mp3';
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
        <Sequence key={`${beat}-${from}`} from={OFFSET[beat] + at} layout="none">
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

// ── Hook: the unit itself, from the CAD ───────────────────────────────────────────

const HOOK_CAM: CamKey[] = [
  // Sits low-right, under the three-line headline and beside the sub.
  {f: 0, pos: [13, 6.8, 20.4], target: [0, 0.35, 0], fov: 26, shift: [300, 236]},
  {f: BEATS.hook, pos: [10.8, 5.7, 17.2], target: [0, 0.35, 0], fov: 26, shift: [300, 236]},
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
          {/* A slow quarter-turn: front, label, side port and bracket all pass the lens. */}
          <Unit rotationY={interpolate(frame, [0, BEATS.hook], [-0.85, 0.3])} position={[0, (1 - enter) * -0.6, 0]} />
          <ContactShadows position={[0, -1.44, 0]} scale={10} blur={2.6} opacity={0.4} far={4} />
        </ThreeCanvas>
      </AbsoluteFill>
      <Lockup width={300} style={{position: 'absolute', top: 84, left: G, ...rise(frame, fps)}} />
      {/* Same copy as the Applications intro — the campaign line, re-aimed at the RV seat. */}
      <div style={{position: 'absolute', top: 248, left: G, width: 900}}>
        <Eyebrow style={rise(frame, fps, {delay: 3})}>For RV OEMs, dealers &amp; installers</Eyebrow>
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

// ── Galley · Install · Treat: one scene, one camera ───────────────────────────────

const SCENE_START = OFFSET.galley;
const SCENE_LEN = BEATS.galley + BEATS.install + BEATS.treat;
const I = BEATS.galley; // install, in scene frames
const T = BEATS.galley + BEATS.install; // treat, in scene frames

/**
 * Treat-beat timings (frames within the treat beat), locked to the VO. The tap opens
 * off-screen; the LED snaps on in close-up on "No warm-up", and the pull-back reveals the
 * running tap on "It's on the moment the tap is".
 */
const TAP_OPEN = 14;
const WATER_MOVES = 18;
const LED_ON = 20;
/** Inches per frame — ~15 in/s, a believable 1/4" line at an RO faucet. */
const FLOW_SPEED = 0.5;

const SCENE_CAM: CamKey[] = [
  // galley: wide establishing dolly
  {f: 0, pos: [24, 25, 106], target: [0, 12.5, -2], shift: [0, 205]},
  {f: 34, pos: [20, 22, 98], target: [0, 12.5, -2], shift: [0, 205]},
  // push past the RO (background) to the empty slot where the unit will go
  {f: I - 6, pos: [11.5, 10.5, 34], target: [7, 8.6, -8.5], fov: 28, shift: [0, 150]},
  // install: square up on the empty slot as the unit comes down
  // Camera stays inboard of x≈13: past that the open door's hinge edge crosses the lens.
  {f: I + 30, pos: [13, 9.6, 14], target: [7.2, 8.1, -8.5], fov: 28, shift: [0, 140]},
  {f: T - 1, pos: [12.4, 9.3, 12], target: [7.2, 8.1, -8.5], fov: 28, shift: [0, 140]},
  // treat: no cut — stay on the unit as it switches on, then cut to the family at the tap.
  {f: SCENE_LEN, pos: [11.6, 9.7, 7.6], target: [7.5, 7.9, -8.4], fov: 28, shift: [0, 150]},
];

const sceneState = (g: number, fps: number): GalleyState => {
  const t = g - T;
  const drop = spring({frame: g - (I + 6), fps, config: ENTER});
  const travel = t < WATER_MOVES ? 0 : (t - WATER_MOVES) * FLOW_SPEED * ramp(t, WATER_MOVES, WATER_MOVES + 8);
  const treatedTo = t < LED_ON ? -1 : (t - LED_ON) * FLOW_SPEED;
  return {
    drop,
    connect: ramp(g, I + 50, I + 76),
    ghost: ramp(g, I - 44, I - 30) * (1 - ramp(g, I + 26, I + 34)),
    lever: ramp(t, TAP_OPEN, TAP_OPEN + 10),
    travel,
    glow: ramp(t, LED_ON, LED_ON + 3),
    xray: ramp(t, LED_ON, LED_ON + 14),
    treatedTo,
    stream: ramp(t, WATER_MOVES, WATER_MOVES + 7),
    streamTreated: ramp(t, LED_ON + ROUTE_LENGTH.toFaucet / FLOW_SPEED, LED_ON + ROUTE_LENGTH.toFaucet / FLOW_SPEED + 8),
  };
};

const Scene: React.FC = () => {
  const g = useCurrentFrame();
  const {fps} = useVideoConfig();
  const fadeIn = interpolate(g, [0, 8], [0, 1], {extrapolateRight: 'clamp'});
  const fadeOut = tailOut(g, SCENE_LEN, 6);
  return (
    <AbsoluteFill style={{opacity: fadeIn * fadeOut}}>
      <ThreeCanvas width={1080} height={1080} shadows gl={GL} camera={{fov: 30, near: 0.5, far: 400}}>
        <CameraRig keys={SCENE_CAM} frame={g} />
        <Studio shadowSize={34} />
        <Galley s={sceneState(g, fps)} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};

/** One act's copy. `right` mirrors it, so consecutive acts read as new thoughts. */
const Act: React.FC<{
  duration: number;
  right?: boolean;
  headline: React.ReactNode;
  prop?: string;
  /** SKU chip under the copy — published posts keep the SKU with the headline. */
  chip?: string;
}> = ({duration, right, headline, prop, chip}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const side: React.CSSProperties = right ? {right: G, textAlign: 'right'} : {left: G};
  return (
    <Beat duration={duration}>
      <div style={{position: 'absolute', top: 92, ...side, ...rise(frame, fps, {config: SNAP})}}>
        <Pill>{AUDIENCES.rv}</Pill>
      </div>
      <Headline style={{position: 'absolute', top: 178, width: 900, ...side, ...rise(frame, fps, {delay: 4, config: SNAP})}}>
        {headline}
      </Headline>
      {prop && (
        <PropRow
          style={{
            position: 'absolute',
            top: 364,
            ...side,
            flexDirection: right ? 'row-reverse' : 'row',
            ...rise(frame, fps, {delay: 9 + stagger(1), config: SNAP}),
          }}
        >
          {prop}
        </PropRow>
      )}
      {chip && (
        <div style={{position: 'absolute', top: 428, ...side, ...rise(frame, fps, {delay: 14, config: SNAP})}}>
          <ModelChip>{chip}</ModelChip>
        </div>
      )}
    </Beat>
  );
};

/**
 * Behind the copy, the 3D frame keeps a pale scrim at the top so the headline never
 * sits on a busy faucet or a sump. It's the published ground colour, not a new tint.
 * It fades IN from transparent at the very top: in the Story the square sits 420px down
 * a taller gradient, and a scrim that starts opaque draws a hard seam across the frame.
 */
const CopyScrim: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, ${COLOR.iceDeep}00 0%, ${COLOR.iceDeep}E6 9%, ${COLOR.iceDeep}F2 22%, ${COLOR.iceDeep}00 40%)`,
    }}
  />
);

// ── Lifestyle footage ─────────────────────────────────────────────────────────────

/**
 * Full-bleed footage beat. Full-bleed rather than the Applications card: here the clips
 * are the emotional payoff, not an application example, and a card would keep the family
 * at arm's length. A slow push (1.0 → 1.05) keeps a 4s clip alive; a deep-blue foot
 * gradient gives the white lockup/chip something to sit on without a box.
 */
const Footage: React.FC<{
  clip: string;
  duration: number;
  /** Start this far into the clip, in frames — skip a slow first second. */
  trim?: number;
  children?: React.ReactNode;
}> = ({clip, duration, trim = 0, children}) => {
  const frame = useCurrentFrame();
  const inFade = interpolate(frame, [0, 6], [0, 1], {extrapolateRight: 'clamp'});
  const push = interpolate(frame, [0, duration], [1, 1.05]);
  return (
    <Beat duration={duration}>
      <AbsoluteFill style={{opacity: inFade, overflow: 'hidden', background: COLOR.blueDeep}}>
        {clipReady(clip) && (
          <OffthreadVideo
            src={staticFile(`clips/${clip}.mp4`)}
            trimBefore={trim}
            muted
            style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${push})`}}
          />
        )}
        <AbsoluteFill
          style={{
            // Heavier at the top: the cold open's sun sits right behind the white lockup.
            background: `linear-gradient(180deg, ${COLOR.blueDeep}CC 0%, ${COLOR.blueDeep}66 14%, ${COLOR.blueDeep}00 32%, ${COLOR.blueDeep}00 62%, ${COLOR.blueDeep}B3 100%)`,
          }}
        />
        {children}
      </AbsoluteFill>
    </Beat>
  );
};

/** Audience pill on footage — the published pill, on a frosted ground so it reads on video. */
const FootagePill: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{position: 'absolute', top: 92, right: G, ...rise(frame, fps, {delay: 4, config: SNAP})}}>
      <Pill style={{background: 'rgba(255,255,255,0.88)'}}>{AUDIENCES.rv}</Pill>
    </div>
  );
};

const ColdOpen: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Footage clip="rv-arrival" duration={BEATS.cold}>
      <Lockup width={300} white style={{position: 'absolute', top: 84, left: G, ...rise(frame, fps)}} />
      <FootagePill />
    </Footage>
  );
};

const Pour: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Footage clip="rv-pour" duration={BEATS.pour} trim={6}>
      <FootagePill />
      {/* The product, named on the payoff frame — the footage itself never shows it. */}
      <ModelChip style={{position: 'absolute', bottom: 90, left: G, ...rise(frame, fps, {delay: 14, config: SNAP})}}>
        {CHIP} · under the sink
      </ModelChip>
    </Footage>
  );
};

const Dinner: React.FC = () => (
  <Footage clip="rv-dinner" duration={BEATS.dinner} trim={20}>
    <FootagePill />
  </Footage>
);

// ── End card ──────────────────────────────────────────────────────────────────────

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
      {/* The same white disc as ProductBadge — on the blue ground the blue cap needs it. */}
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
      <Label style={{marginTop: 26, color: COLOR.ice, ...rise(frame, fps, {delay: 16})}}>RV OEMs · Dealers · Installers</Label>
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
      {/* The unit on the disc: the CAD again, still lit, turning slowly. */}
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
/** Vertical offset of the disc centre from frame centre, measured from the column above. */
const END_UNIT_Y = -58;

// ── Assembly ──────────────────────────────────────────────────────────────────────

export const Core: React.FC<{embedded?: boolean}> = ({embedded}) => (
  <Canvas embedded={embedded}>
    <Soundtrack />
    <Sequence from={OFFSET.cold} durationInFrames={BEATS.cold}>
      <ColdOpen />
    </Sequence>
    <Sequence from={OFFSET.hook} durationInFrames={BEATS.hook}>
      <Hook />
    </Sequence>
    <Sequence from={SCENE_START} durationInFrames={SCENE_LEN}>
      <Scene />
      <CopyScrim />
    </Sequence>
    <Sequence from={OFFSET.galley} durationInFrames={BEATS.galley}>
      <Act
        duration={BEATS.galley}
        headline={
          <>
            Made for
            <br />
            <Strong>the RV galley.</Strong>
          </>
        }
        prop={CLAIMS.chemicalFree}
      />
    </Sequence>
    <Sequence from={OFFSET.install} durationInFrames={BEATS.install}>
      <Act
        duration={BEATS.install}
        right
        headline={
          <>
            {/* CLAIMS.compact, as a headline. The VO says where it fits; the frame says why. */}
            Space-saving,
            <br />
            <Strong>by design.</Strong>
          </>
        }
        prop={CLAIMS.versatile}
        chip={CHIP}
      />
    </Sequence>
    <Sequence from={OFFSET.treat} durationInFrames={BEATS.treat}>
      <Act
        duration={BEATS.treat}
        headline={
          <>
            Switches on,
            <br />
            <Strong>instantly.</Strong>
          </>
        }
        prop={CLAIMS.mercuryFree}
      />
    </Sequence>
    <Sequence from={OFFSET.pour} durationInFrames={BEATS.pour}>
      <Pour />
    </Sequence>
    <Sequence from={OFFSET.efficacy} durationInFrames={BEATS.efficacy}>
      <Beat duration={BEATS.efficacy}>
        <EfficacyCards />
      </Beat>
    </Sequence>
    <Sequence from={OFFSET.dinner} durationInFrames={BEATS.dinner}>
      <Dinner />
    </Sequence>
    <Sequence from={OFFSET.end} durationInFrames={BEATS.end}>
      <End />
    </Sequence>
  </Canvas>
);

export const Square: React.FC = () => <Core />;

const STORY_MASK = 'linear-gradient(to bottom, transparent 0%, black 9%, black 88%, transparent 100%)';

/** Same furniture as the Applications Story — see the gotchas in README for why. */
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
          // Top AND bottom fade: the 3D set runs edge to edge in close-ups, so the top of
          // the embedded square would otherwise draw a hard seam across the Story.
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

/**
 * Starts 30f into the hook (now the first beat), so frame 1 already carries the headline
 * and the unit — Outlook shows the first frame only.
 */
export const EMAIL_HEAD_START = 30;

/**
 * Email GIF. Unlike the other campaigns this is NOT a 600px frame with Core CSS-scaled
 * inside it: three.js sizes its canvas from the on-screen (already scaled) box, so the
 * 3D got shrunk twice and filled only the top-left third. The composition is 1080 and the
 * render script downscales instead (--scale=0.2778 → a 300px GIF; footage beats pushed the
 * the Applications email ships at). Flat ice ground, for the GIF palette budget.
 */
export const Email: React.FC = () => (
  <AbsoluteFill style={{background: COLOR.ice, overflow: 'hidden'}}>
    <Sequence from={-EMAIL_HEAD_START}>
      <Core embedded />
    </Sequence>
  </AbsoluteFill>
);
