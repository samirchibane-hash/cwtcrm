import React from 'react';
import {AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig, interpolate, Img, staticFile} from 'remotion';
import {COLOR, GRADIENT, LAYOUT, RADIUS, TYPE} from '../brand';
import {rise, glideIn, tailOut, stagger, POP, SNAP} from '../motion';
import {CLAIMS, CTA, MODELS} from '../products';
import {Canvas} from '../ui/Canvas';
import {Eyebrow, Headline, Strong, Sub, Label} from '../ui/Text';
import {ModelChip} from '../ui/Pill';
import {Lockup} from '../ui/Lockup';
import {ClipCard} from '../ui/ClipCard';
import {ProductBadge} from '../ui/ProductBadge';
import {PropRow} from '../ui/PropRow';
import {EfficacyCards} from '../ui/EfficacyCards';

/**
 * C-UV200P — one 2 GPM module, three applications.
 *
 * Brief: call out water disinfection in the headline, light ground with dark headlines,
 * professional, aimed at water treatment OEMs, distributors and installers.
 *
 * Spine: hook 120 · ice 138 · rv 84 · emergency 84 · efficacy 168 · end 186 = 780f @30 = 26s.
 * The ice clip is 4.04s, so that beat plays it at 0.85x to cover 138f.
 * Timed to the voiceover (see VO below) — change a VO line and these beats move with it.
 * Efficacy is two cards (bacteria, cysts) — viruses dropped at Samir's request 2026-09-29.
 * The three application beats share one layout on purpose — the footage changes, the
 * frame doesn't, so the ad reads as one product in three places rather than three ads.
 */
export const BEATS = {hook: 120, ice: 138, rv: 84, emergency: 84, efficacy: 168, end: 186} as const;
export const TOTAL = Object.values(BEATS).reduce((a, b) => a + b, 0);
export const OFFSET = {
  hook: 0,
  ice: BEATS.hook,
  rv: BEATS.hook + BEATS.ice,
  emergency: BEATS.hook + BEATS.ice + BEATS.rv,
  efficacy: BEATS.hook + BEATS.ice + BEATS.rv + BEATS.emergency,
  end: BEATS.hook + BEATS.ice + BEATS.rv + BEATS.emergency + BEATS.efficacy,
} as const;

/**
 * Voiceover: one ElevenLabs take (eleven-v3, voice "Brian" nPczCjzI2devNBz1zQrb, US accent,
 * via Pollo 2026-09-29), cut into lines by silence detection and placed on each beat.
 * Values are seconds in the file.
 *
 * PRONUNCIATION: Canopus is "CAN-uh-pus". The TTS script spells it "Canna-pus"; the British
 * voice ("George", vo-applications-v2-george.mp3) got it wrong, so stay on a US voice.
 *
 * The VO does NOT read the screen — the frame carries the proof, the voice the argument.
 * Opening line is Samir's. Script:
 *   hook       "Introducing the new standard in water disinfection."
 *   ice        "Canopus LED UV-C, built right into your equipment."
 *   rv         "Compact enough for the road."
 *   emergency  "Instant-on, the moment it's needed."
 *   efficacy   "Inactivating at least 99.99% of common waterborne bacteria."
 *   end        "Canopus. Water disinfection, on demand. CanopusWater.co."
 * Every claim is in products.ts (compact, instantOn/onDemand, EFFICACY.bacteria).
 */
const VO_FILE = 'audio/vo-applications.mp3';
const VO: Record<keyof typeof BEATS, {from: number; to: number; lead: number}> = {
  hook: {from: 0, to: 3.1, lead: 12},
  ice: {from: 3.4, to: 7.7, lead: 6},
  rv: {from: 8.0, to: 9.75, lead: 6},
  emergency: {from: 9.98, to: 12.2, lead: 6},
  efficacy: {from: 12.55, to: 17.9, lead: 6},
  end: {from: 18.4, to: 24.19, lead: 8},
};

/** Suno v5.5 instrumental "Clarity Stream" (take A; take B is music-b.mp3). A bed, not a feature. */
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
      {(Object.keys(VO) as (keyof typeof BEATS)[]).map((beat) => {
        const {from, to, lead} = VO[beat];
        return (
          <Sequence key={beat} from={OFFSET[beat] + lead} layout="none">
            <Audio
              src={staticFile(VO_FILE)}
              trimBefore={Math.round(from * fps)}
              trimAfter={Math.round(to * fps)}
            />
          </Sequence>
        );
      })}
    </>
  );
};

const G = LAYOUT.gutter;
const P = MODELS[0]; // C-UV200P, 2 GPM

const Beat: React.FC<{duration: number; children: React.ReactNode}> = ({duration, children}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{opacity: tailOut(frame, duration)}}>{children}</AbsoluteFill>;
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Beat duration={BEATS.hook}>
      <Lockup width={300} style={{position: 'absolute', top: 84, left: G, ...rise(frame, fps)}} />
      <div style={{position: 'absolute', top: 248, left: G, width: 900}}>
        <Eyebrow style={rise(frame, fps, {delay: 5})}>
          For OEMs, distributors &amp; installers
        </Eyebrow>
        <Headline style={{marginTop: 24, ...rise(frame, fps, {delay: 11})}}>
          LED UV-C
          <br />
          <Strong>water disinfection</Strong>,
          <br />
          on demand.
        </Headline>
      </div>
      <Sub style={{position: 'absolute', top: 612, left: G, width: 590, ...rise(frame, fps, {delay: 19})}}>
        Canopus LED UV-C is setting a new standard for inline disinfection &mdash;
        with&nbsp;long&nbsp;lifespans.
      </Sub>
      <ModelChip style={{position: 'absolute', top: 596, left: 726, ...rise(frame, fps, {delay: 24})}}>
        {P.sku}
      </ModelChip>
      <Img
        src={staticFile(P.image)}
        style={{
          position: 'absolute',
          top: 666,
          left: 700,
          width: 300,
          ...rise(frame, fps, {delay: 26, distance: 44}),
        }}
      />
    </Beat>
  );
};

/**
 * One layout, three applications.
 *
 * COPY NOTE: "Rugged for the road" is Samir's call and rests on a durability claim that
 * has no source in products.ts — there is no IP rating, vibration spec or operating
 * temperature range in the Figma file or the outreach copy. The props under it are the
 * sourced ones. If a spec turns up, put it in a prop so the headline is backed on frame.
 */
const Application: React.FC<{
  duration: number;
  clip: string;
  eyebrow: string;
  headline: string;
  props: readonly [string, string];
  /** Mirrors the clip entrance so consecutive beats don't read as a stall. */
  fromLeft?: boolean;
  playbackRate?: number;
}> = ({duration, clip, eyebrow, headline, props, fromLeft, playbackRate}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Beat duration={duration}>
      <div
        style={{
          position: 'absolute',
          top: 110,
          left: G,
          ...glideIn(frame, fps, {distance: fromLeft ? -70 : 70, config: SNAP}),
        }}
      >
        <ClipCard clip={clip} width={900} frame={frame} playbackRate={playbackRate} />
      </div>
      <Eyebrow style={{position: 'absolute', top: 666, left: G, ...rise(frame, fps, {delay: 3, config: SNAP})}}>
        {eyebrow}
      </Eyebrow>
      <Headline
        small
        style={{position: 'absolute', top: 706, left: G, width: 640, ...rise(frame, fps, {delay: 6, config: SNAP})}}
      >
        {headline}
      </Headline>
      {props.map((p, i) => (
        <PropRow
          key={p}
          style={{
            position: 'absolute',
            top: 814 + i * 62,
            left: G,
            ...rise(frame, fps, {delay: 10 + stagger(i, 5), config: SNAP}),
          }}
        >
          {p}
        </PropRow>
      ))}
      {/*
        The unit stays on screen through all three applications — the whole point is that
        one module covers them. It overlaps the footage card's bottom-right corner, which
        is the device the published application posts already use.
      */}
      <ProductBadge
        image={P.image}
        size={230}
        style={{
          position: 'absolute',
          top: 500,
          left: 758,
          ...rise(frame, fps, {delay: 6, config: SNAP}),
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 752,
          left: 703,
          width: 340,
          textAlign: 'center',
          ...rise(frame, fps, {delay: 10, config: SNAP}),
        }}
      >
        <ModelChip>
          {P.sku} · {P.flow}
        </ModelChip>
      </div>
    </Beat>
  );
};

const Efficacy: React.FC = () => (
  <Beat duration={BEATS.efficacy}>
    <EfficacyCards />
  </Beat>
);

const End: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const glow = interpolate(frame, [0, 30], [0, 1], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <AbsoluteFill style={{background: GRADIENT.groundDeep}} />
      <AbsoluteFill
        style={{
          background: GRADIENT.beamGlow,
          opacity: 0.28 * glow,
          transform: 'translateY(130px) scale(1.25)',
        }}
      />
      <Lockup width={360} white style={rise(frame, fps, {config: POP})} />
      <ProductBadge
        image={P.image}
        size={300}
        onDark
        style={{marginTop: 40, ...rise(frame, fps, {delay: 8, distance: 40})}}
      />
      <ModelChip style={{marginTop: 30, ...rise(frame, fps, {delay: 12})}}>{P.sku}</ModelChip>
      <Label style={{marginTop: 26, color: COLOR.ice, ...rise(frame, fps, {delay: 16})}}>
        OEMs · Distributors · Installers
      </Label>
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
    </AbsoluteFill>
  );
};

export const Core: React.FC<{embedded?: boolean}> = ({embedded}) => (
  <Canvas embedded={embedded}>
    <Soundtrack />
    <Sequence from={OFFSET.hook} durationInFrames={BEATS.hook}>
      <Hook />
    </Sequence>
    <Sequence from={OFFSET.ice} durationInFrames={BEATS.ice}>
      <Application
        duration={BEATS.ice}
        clip="ice-machine"
        playbackRate={0.85}
        eyebrow="Ice machines"
        headline="Cold water stays cold."
        props={[CLAIMS.compact, CLAIMS.versatile]}
      />
    </Sequence>
    <Sequence from={OFFSET.rv} durationInFrames={BEATS.rv}>
      <Application
        duration={BEATS.rv}
        clip="rv"
        eyebrow="RVs &amp; mobile water"
        headline="Rugged for the road."
        props={[CLAIMS.chemicalFree, CLAIMS.fastService]}
        fromLeft
      />
    </Sequence>
    <Sequence from={OFFSET.emergency} durationInFrames={BEATS.emergency}>
      <Application
        duration={BEATS.emergency}
        clip="emergency"
        eyebrow="Emergency units"
        headline="Ready when you need it."
        props={[CLAIMS.onDemand, CLAIMS.longLife]}
      />
    </Sequence>
    <Sequence from={OFFSET.efficacy} durationInFrames={BEATS.efficacy}>
      <Efficacy />
    </Sequence>
    <Sequence from={OFFSET.end} durationInFrames={BEATS.end}>
      <End />
    </Sequence>
  </Canvas>
);

export const Square: React.FC = () => <Core />;

export const Story: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const furniture = interpolate(frame, [OFFSET.end - 14, OFFSET.end + 4], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // rise() writes opacity too — combine, don't overwrite.
  /**
   * The end card is a deep-blue full-bleed frame, but the embedded Core is clipped to a
   * 1080 box — so on its own it reads as a blue band floating in a light frame with a
   * hard seam. The Story flips its own ground to the same blue as the end card arrives.
   */
  const endGround = interpolate(frame, [OFFSET.end - 8, OFFSET.end + 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const intro = rise(frame, fps);
  const introDelayed = rise(frame, fps, {delay: 8});
  return (
    <Canvas>
      <AbsoluteFill style={{background: GRADIENT.groundDeep, opacity: endGround}} />
      <Lockup
        width={250}
        style={{position: 'absolute', top: 150, left: G, ...intro, opacity: intro.opacity * furniture}}
      />
      <div
        style={{
          position: 'absolute',
          top: 420,
          left: 0,
          width: 1080,
          height: 1080,
          overflow: 'hidden',
          WebkitMaskImage: GRADIENT.bottomFade,
          maskImage: GRADIENT.bottomFade,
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

export const EMAIL_HEAD_START = 30;

export const Email: React.FC = () => (
  <AbsoluteFill style={{background: COLOR.ice, overflow: 'hidden'}}>
    <div
      style={{
        position: 'relative',
        width: 1080,
        height: 1080,
        transform: 'scale(0.5556)',
        transformOrigin: 'top left',
      }}
    >
      <Sequence from={-EMAIL_HEAD_START}>
        <Core embedded />
      </Sequence>
    </div>
  </AbsoluteFill>
);
