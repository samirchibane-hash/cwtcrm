import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {COLOR, GRADIENT, LAYOUT, RADIUS, TYPE} from '../brand';
import {rise, glideIn, ramp, tailOut, POP} from '../motion';
import {AUDIENCES, CLAIMS, COMPANY, CTA, MODELS} from '../products';
import {Canvas} from '../ui/Canvas';
import {Eyebrow, Headline, Strong, Sub, Label} from '../ui/Text';
import {Pill} from '../ui/Pill';
import {Lockup} from '../ui/Lockup';
import {FlowChannel} from '../ui/FlowChannel';
import {LampVsLed} from '../ui/LampVsLed';
import {LifeBar} from '../ui/LifeBar';
import {TempHold} from '../ui/TempHold';
import {Stage} from '../ui/Stage';

/**
 * "The lamp you never replace" — the reference campaign.
 *
 * Spine: hook 96 · mercury-free 84 · service life 84 · temperature 78 · end 78 = 420f @30 = 14s.
 * Acts mirror: A reads left, B reads right, C reads left.
 */
export const BEATS = {hook: 96, mercury: 84, life: 84, temp: 78, end: 78} as const;
export const TOTAL = Object.values(BEATS).reduce((a, b) => a + b, 0);
export const OFFSET = {
  hook: 0,
  mercury: BEATS.hook,
  life: BEATS.hook + BEATS.mercury,
  temp: BEATS.hook + BEATS.mercury + BEATS.life,
  end: BEATS.hook + BEATS.mercury + BEATS.life + BEATS.temp,
} as const;

const G = LAYOUT.gutter;

/** Beat wrapper: every act fades its tail so acts butt-join instead of cutting hard. */
const Beat: React.FC<{duration: number; children: React.ReactNode}> = ({duration, children}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{opacity: tailOut(frame, duration)}}>{children}</AbsoluteFill>;
};

const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const on = ramp(frame, 26, 56);
  return (
    <Beat duration={BEATS.hook}>
      <Lockup width={300} style={{position: 'absolute', top: 84, left: G, ...rise(frame, fps)}} />
      <div style={{position: 'absolute', top: 252, left: G, width: 900}}>
        <Eyebrow style={rise(frame, fps, {delay: 6})}>For {AUDIENCES.oem}</Eyebrow>
        <Headline style={{marginTop: 26, ...rise(frame, fps, {delay: 12})}}>
          The UV-C lamp
          <br />
          <Strong>you never replace.</Strong>
        </Headline>
        <Sub style={{marginTop: 30, width: 720, ...rise(frame, fps, {delay: 20})}}>
          LED UV-C disinfection, designed into your product.
        </Sub>
      </div>
      <div style={{position: 'absolute', top: 700, left: 80, ...rise(frame, fps, {delay: 26, distance: 46})}}>
        <FlowChannel frame={frame} on={on} width={920} />
      </div>
    </Beat>
  );
};

const Mercury: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const on = ramp(frame, 14, 48);
  return (
    <Beat duration={BEATS.mercury}>
      <Pill style={{position: 'absolute', top: 92, left: G, ...rise(frame, fps)}}>{AUDIENCES.oem}</Pill>
      <div style={{position: 'absolute', top: 196, left: G, width: 880}}>
        <Headline style={rise(frame, fps, {delay: 6})}>{CLAIMS.mercuryFree}.</Headline>
        <Sub style={{marginTop: 26, width: 760, ...rise(frame, fps, {delay: 14})}}>
          No quartz sleeve, no lamp disposal, no mercury clause in your compliance file.
        </Sub>
      </div>
      <Stage top={396} style={glideIn(frame, fps, {delay: 18})}>
        <LampVsLed on={on} width={760} />
      </Stage>
    </Beat>
  );
};

const Life: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const on = ramp(frame, 16, 62);
  return (
    <Beat duration={BEATS.life}>
      <div style={{position: 'absolute', top: 92, right: G, ...rise(frame, fps)}}>
        <Pill>{AUDIENCES.oem}</Pill>
      </div>
      <div style={{position: 'absolute', top: 196, right: G, width: 880, textAlign: 'right'}}>
        <Headline style={rise(frame, fps, {delay: 6})}>
          {CLAIMS.noLamps}.
        </Headline>
        <Sub style={{marginTop: 26, marginLeft: 'auto', width: 700, ...rise(frame, fps, {delay: 14})}}>
          The array lasts as long as the system it ships in. Service is external, and it takes seconds.
        </Sub>
      </div>
      <Stage top={420} style={glideIn(frame, fps, {delay: 18, distance: -60})}>
        <LifeBar on={on} width={850} />
      </Stage>
    </Beat>
  );
};

const Temp: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const on = ramp(frame, 18, 58);
  return (
    <Beat duration={BEATS.temp}>
      <Pill style={{position: 'absolute', top: 92, left: G, ...rise(frame, fps)}}>{AUDIENCES.coolers}</Pill>
      <div style={{position: 'absolute', top: 196, left: G, width: 880}}>
        <Headline style={rise(frame, fps, {delay: 6})}>
          Doesn&rsquo;t touch
          <br />
          water temperature.
        </Headline>
        <Sub style={{marginTop: 26, width: 720, ...rise(frame, fps, {delay: 14})}}>
          Cold stays cold. Compact enough to sit inside the cabinet you already build.
        </Sub>
      </div>
      <Stage top={410} style={rise(frame, fps, {delay: 18, distance: 40})}>
        <TempHold on={on} width={470} />
        <FlowChannel frame={frame} on={1} width={880} />
      </Stage>
    </Beat>
  );
};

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
          opacity: 0.3 * glow,
          transform: 'translateY(140px) scale(1.25)',
        }}
      />
      <Lockup width={392} white style={{...rise(frame, fps, {config: POP})}} />
      <div
        style={{
          display: 'flex',
          gap: 18,
          marginTop: 54,
          ...rise(frame, fps, {delay: 10}),
        }}
      >
        {MODELS.map((m) => (
          <div
            key={m.sku}
            style={{
              padding: '14px 24px',
              borderRadius: RADIUS.sm,
              border: `1.5px solid ${COLOR.beam}55`,
              background: '#FFFFFF14',
              textAlign: 'center',
            }}
          >
            <div style={{...TYPE.spec, fontSize: 30, color: COLOR.paper} as React.CSSProperties}>
              {m.sku}
            </div>
            <div style={{fontSize: 21, fontWeight: 600, color: COLOR.beam, marginTop: 4}}>
              {m.flow}
            </div>
          </div>
        ))}
      </div>
      <Label style={{marginTop: 34, color: COLOR.ice, ...rise(frame, fps, {delay: 14})}}>
        {COMPANY.tagline}
      </Label>
      <div
        style={{
          ...TYPE.cta,
          marginTop: 72,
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

/**
 * The 1080×1080 timeline every format is cut from.
 * `embedded` drops the opaque ground so a Story/Email wrapper can own the background.
 */
export const Core: React.FC<{embedded?: boolean}> = ({embedded}) => (
  <Canvas embedded={embedded}>
    <Sequence from={OFFSET.hook} durationInFrames={BEATS.hook}>
      <Hook />
    </Sequence>
    <Sequence from={OFFSET.mercury} durationInFrames={BEATS.mercury}>
      <Mercury />
    </Sequence>
    <Sequence from={OFFSET.life} durationInFrames={BEATS.life}>
      <Life />
    </Sequence>
    <Sequence from={OFFSET.temp} durationInFrames={BEATS.temp}>
      <Temp />
    </Sequence>
    <Sequence from={OFFSET.end} durationInFrames={BEATS.end}>
      <End />
    </Sequence>
  </Canvas>
);

export const Square: React.FC = () => <Core />;

/** 1080×1920 — the square timeline with story furniture above and below the safe areas. */
export const Story: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  /**
   * Story furniture steps aside for the end card, which carries its own lockup and CTA —
   * otherwise the last three seconds show the CTA line twice.
   */
  const furniture = interpolate(frame, [OFFSET.end - 14, OFFSET.end + 4], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  // rise() writes opacity too — combine, don't overwrite (tsc catches this as TS2783).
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

/** Frames skipped at the head of the email GIF so frame 1 already carries the message. */
export const EMAIL_HEAD_START = 34;

/**
 * 600×600 — authored in 1080-space, so it must be scaled or it renders a cropped corner.
 *
 * The scaled box MUST be `position: relative`: Core's AbsoluteFill otherwise resolves
 * against the 600px wrapper and its background covers only the top 55% of the frame,
 * leaving a seam across the GIF.
 *
 * Flat ground, not the gradient: a GIF is a 256-colour palette, and a full-frame gradient
 * spends most of it on dither noise — the same ad came out 2.2MB gradient vs 806KB flat.
 */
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
