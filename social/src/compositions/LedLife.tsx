import React from 'react';
import {AbsoluteFill, Audio, Sequence, useCurrentFrame, useVideoConfig, interpolate, Img, staticFile} from 'remotion';
import {COLOR, GRADIENT, LAYOUT, RADIUS, TYPE} from '../brand';
import {rise, glideIn, tailOut, stagger, POP, SNAP} from '../motion';
import {AUDIENCES, CLAIMS, CTA, MODELS} from '../products';
import {Canvas} from '../ui/Canvas';
import {Eyebrow, Headline, Strong, Sub, Label} from '../ui/Text';
import {ModelChip, Pill} from '../ui/Pill';
import {Lockup} from '../ui/Lockup';
import {ClipCard} from '../ui/ClipCard';
import {ProductBadge} from '../ui/ProductBadge';
import {PropRow} from '../ui/PropRow';
import {Stage} from '../ui/Stage';
import {FlowChannel} from '../ui/FlowChannel';
import {LifeYears} from '../ui/LifeYears';

/**
 * C-UV200u — the 10 GPM whole-home unit, sold on LED Light Engine life.
 *
 * Brief (Samir, 2026-11-08): 5–7 year LED Light Engine life, because the instant on/off
 * flow switch runs the LEDs only while water flows; standard mercury lamps last about a
 * year. Applications: whole home, well water, emergency units. Audience: dealers,
 * distributors & OEMs — one pill throughout. "Army" is phrased as "Emergency & field
 * water": an application, not a named military customer (Samir's call).
 *
 * Spine: hook 110 · flow 135 · life 135 · swap 120 · home 84 · well 84 · field 84 · end 135
 *      = 887 frames @30 = 29.6s (Story ceiling is 30s).
 * The argument runs cause → effect → where: the switch (why it lasts) comes before the
 * years (how long), so the 5–7 figure lands as a consequence, not a boast. The swap beat
 * (Samir, 2026-11-08: "highlight how EASY it is to replace") answers the obvious next
 * question — and when it is due, what then?
 * The three application beats share one layout on purpose: the footage changes and the
 * unit stays put, so it reads as one product in three places.
 */
export const BEATS = {hook: 110, flow: 135, life: 135, swap: 120, home: 84, well: 84, field: 84, end: 135} as const;
type BeatKey = keyof typeof BEATS;
const ORDER = Object.keys(BEATS) as BeatKey[];
export const TOTAL = Object.values(BEATS).reduce((a, b) => a + b, 0);
export const OFFSET = ORDER.reduce(
  (acc, k, i) => ({...acc, [k]: i === 0 ? 0 : acc[ORDER[i - 1]] + BEATS[ORDER[i - 1]]}),
  {} as Record<BeatKey, number>,
);

/** Suno bed shared with Applications. No VO in the review cut — it gets timed to the approved picture. */
const MUSIC_FILE = 'audio/music-a.mp3';
const MUSIC_LEVEL = 0.16;

const Soundtrack: React.FC = () => (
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
);

const G = LAYOUT.gutter;
const U = MODELS[2]; // C-UV200u, 10 GPM
const AUDIENCE = AUDIENCES.channel;

const Beat: React.FC<{duration: number; children: React.ReactNode}> = ({duration, children}) => {
  const frame = useCurrentFrame();
  return <AbsoluteFill style={{opacity: tailOut(frame, duration)}}>{children}</AbsoluteFill>;
};

/**
 * Hook. The headline is on screen at frame 0 with no entrance — the copy is the hook,
 * and a feed autoplay or a first-frame thumbnail has to carry the message on its own.
 * The unit enters around it and bleeds off the bottom-right corner.
 */
const Hook: React.FC<{embedded?: boolean}> = ({embedded}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <Beat duration={BEATS.hook}>
      {/* In the Story the wrapper owns the lockup — two would stack. */}
      {!embedded && <Lockup width={300} style={{position: 'absolute', top: 84, left: G}} />}
      <div style={{position: 'absolute', top: embedded ? 110 : 252, left: G, width: 520}}>
        <Eyebrow style={{width: 900}}>For {AUDIENCE}</Eyebrow>
        <Headline style={{marginTop: 24}}>
          LED UV-C
          <br />
          that lasts
          <br />
          <Strong>5–7 years.</Strong>
        </Headline>
        <Sub style={{marginTop: 30, width: 420, ...rise(frame, fps, {delay: 10})}}>
          The 10 GPM whole-home unit. No yearly lamp swaps.
        </Sub>
        <ModelChip style={{marginTop: 30, ...rise(frame, fps, {delay: 16})}}>
          {U.sku} · {U.flow}
        </ModelChip>
      </div>
      <Img
        src={staticFile(U.image)}
        style={{
          position: 'absolute',
          top: embedded ? 290 : 400,
          left: 580,
          width: 580,
          filter: 'drop-shadow(0 30px 50px rgba(28,102,152,0.25))',
          ...rise(frame, fps, {delay: 4, distance: 60}),
        }}
      />
    </Beat>
  );
};

/**
 * The flow switch. Water runs → LED on; tap closes → water stops AND the LED goes dark
 * at once; tap opens → both back. FlowChannel's particles advance on accumulated flow time,
 * not the raw frame, so the water genuinely stops. State is written out in words beside
 * the art, never colour alone.
 */
const FLOW_CLOSE = 56;
const FLOW_OPEN = 94;
const flowing = (f: number) => f < FLOW_CLOSE || f >= FLOW_OPEN;

const StateChip: React.FC<{label: string; value: string; active: boolean}> = ({label, value, active}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '14px 26px',
      borderRadius: RADIUS.pill,
      background: active ? COLOR.blue : COLOR.paper,
      border: `2px solid ${active ? COLOR.blue : COLOR.line}`,
      color: active ? COLOR.paper : COLOR.muted,
      fontSize: 26,
      fontWeight: 600,
      minWidth: 300,
      justifyContent: 'center',
    }}
  >
    <span
      style={{
        width: 14,
        height: 14,
        borderRadius: 999,
        background: active ? COLOR.beam : COLOR.line,
        boxShadow: active ? `0 0 14px 4px ${COLOR.beam}AA` : 'none',
      }}
    />
    <span style={{fontWeight: 500, opacity: 0.85}}>{label}</span>
    <span style={{fontWeight: 800}}>{value}</span>
  </div>
);

const Flow: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  let flowTime = 0;
  for (let f = 0; f < frame; f++) if (flowing(f)) flowTime++;
  const on = flowing(frame) ? 1 : 0;
  // A 3-frame ramp so the LED reads as switching, not as a cut — still "instant".
  const led = interpolate(
    frame,
    [FLOW_CLOSE - 1, FLOW_CLOSE + 2, FLOW_OPEN - 1, FLOW_OPEN + 2],
    [1, 0, 0, 1],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  return (
    <Beat duration={BEATS.flow}>
      <div
        style={{
          position: 'absolute',
          top: 92,
          right: G,
          width: 880,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          textAlign: 'right',
        }}
      >
        <Pill style={rise(frame, fps, {config: SNAP})}>{AUDIENCE}</Pill>
        <Headline style={{marginTop: 34, ...rise(frame, fps, {delay: 3, config: SNAP})}}>
          On <Strong>only</Strong> while water flows.
        </Headline>
        <Sub style={{marginTop: 22, width: 720, ...rise(frame, fps, {delay: 8, config: SNAP})}}>
          An instant on/off flow switch lights the LED Light Engine only when a tap is open.
        </Sub>
      </div>
      <Stage top={470} style={{...rise(frame, fps, {delay: 10, config: SNAP})}}>
        <FlowChannel frame={flowTime} on={led} width={900} />
        <div style={{display: 'flex', gap: 24}}>
          <StateChip label="Water" value={on ? 'flowing' : 'stopped'} active={Boolean(on)} />
          <StateChip label="LED" value={on ? 'on' : 'off'} active={Boolean(on)} />
        </div>
      </Stage>
    </Beat>
  );
};

const Life: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const sweep = interpolate(frame, [12, 96], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Beat duration={BEATS.life}>
      <div style={{position: 'absolute', top: 92, left: G, width: 900}}>
        <Pill style={rise(frame, fps, {config: SNAP})}>{AUDIENCE}</Pill>
        <Headline style={{marginTop: 34, ...rise(frame, fps, {delay: 3, config: SNAP})}}>
          No more <Strong>yearly lamp swaps.</Strong>
        </Headline>
        <Sub style={{marginTop: 22, width: 760, ...rise(frame, fps, {delay: 8, config: SNAP})}}>
          {CLAIMS.lampYearly}. One LED Light Engine runs {CLAIMS.ledLifeShort}.
        </Sub>
      </div>
      <Stage top={440} style={{...rise(frame, fps, {delay: 10, config: SNAP})}}>
        <LifeYears on={sweep} width={900} />
      </Stage>
    </Beat>
  );
};

/**
 * The swap. The real 10 GPM photo at near-full height bleeding off the left edge, with the
 * two front thumb knobs called out — the one orange in the frame. The copy says only what
 * the photo shows plus the approved CLAIMS.fastService; "no tools" / "no plumbing" would
 * be new claims and are NOT made here.
 *
 * Knob centres measured on public/product/c-uv200u-10gpm.png (913×1067): (487,343) and
 * (836,316). Re-measure if the cutout is ever replaced.
 */
const SWAP_IMG = {left: -200, top: 250, width: 760};
const KNOBS = [
  [487, 343],
  [836, 316],
] as const;

const Swap: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = SWAP_IMG.width / 913;
  return (
    <Beat duration={BEATS.swap}>
      <div style={{position: 'absolute', inset: 0, ...glideIn(frame, fps, {distance: -80, config: SNAP})}}>
        <Img
          src={staticFile(U.image)}
          style={{
            position: 'absolute',
            left: SWAP_IMG.left,
            top: SWAP_IMG.top,
            width: SWAP_IMG.width,
            filter: 'drop-shadow(0 30px 50px rgba(28,102,152,0.25))',
          }}
        />
        {KNOBS.map(([x, y], i) => {
          const p = rise(frame, fps, {delay: 18 + stagger(i, 6), config: POP, distance: 0});
          // A slow breathing ring after it lands, so the eye returns to the knobs.
          const pulse = 1 + 0.08 * Math.sin(Math.max(0, frame - 30) / 6);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: SWAP_IMG.left + x * k - 50,
                top: SWAP_IMG.top + y * k - 50,
                width: 100,
                height: 100,
                opacity: p.opacity,
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: 999,
                  border: `5px solid ${COLOR.orange}`,
                  boxShadow: `0 0 0 6px ${COLOR.paper}AA`,
                  transform: `scale(${pulse})`,
                }}
              />
            </div>
          );
        })}
      </div>
      <div
        style={{
          position: 'absolute',
          top: 92,
          right: G,
          width: 400,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          textAlign: 'right',
        }}
      >
        <Pill style={rise(frame, fps, {config: SNAP})}>{AUDIENCE}</Pill>
      </div>
      <div style={{position: 'absolute', top: 300, right: G, width: 400, textAlign: 'right'}}>
        <Eyebrow style={rise(frame, fps, {delay: 3, config: SNAP})}>When it&rsquo;s due</Eyebrow>
        <Headline style={{marginTop: 20, fontSize: 68, ...rise(frame, fps, {delay: 6, config: SNAP})}}>
          An <Strong>easy</Strong> engine swap.
        </Headline>
        <Sub style={{marginTop: 26, ...rise(frame, fps, {delay: 12, config: SNAP})}}>
          Two thumb knobs on the front cover. {CLAIMS.fastService}.
        </Sub>
      </div>
    </Beat>
  );
};

/** One layout, three applications — see Applications.tsx for where it came from. */
const Application: React.FC<{
  duration: number;
  clip: string;
  eyebrow: string;
  headline: string;
  props: readonly [string, string];
  fromLeft?: boolean;
}> = ({duration, clip, eyebrow, headline, props, fromLeft}) => {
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
        <ClipCard clip={clip} width={900} frame={frame} />
        <Pill style={{position: 'absolute', top: 24, left: 24}}>{AUDIENCE}</Pill>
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
      <ProductBadge
        image={U.image}
        size={230}
        style={{position: 'absolute', top: 500, left: 758, ...rise(frame, fps, {delay: 6, config: SNAP})}}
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
          {U.sku} · {U.flow}
        </ModelChip>
      </div>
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
        style={{background: GRADIENT.beamGlow, opacity: 0.28 * glow, transform: 'translateY(130px) scale(1.25)'}}
      />
      <Lockup width={340} white style={rise(frame, fps, {config: POP})} />
      <ProductBadge
        image={U.image}
        size={270}
        onDark
        style={{marginTop: 36, ...rise(frame, fps, {delay: 8, distance: 40})}}
      />
      <ModelChip style={{marginTop: 28, ...rise(frame, fps, {delay: 12})}}>
        {U.sku} · {U.flow}
      </ModelChip>
      <div
        style={{
          ...TYPE.headlineSm,
          color: COLOR.paper,
          marginTop: 22,
          ...rise(frame, fps, {delay: 15}),
        } as React.CSSProperties}
      >
        {CLAIMS.ledLife}
      </div>
      <Label style={{marginTop: 14, color: COLOR.ice, ...rise(frame, fps, {delay: 18})}}>
        Dealers · Distributors · OEMs
      </Label>
      <div
        style={{
          ...TYPE.cta,
          marginTop: 38,
          padding: '18px 38px',
          borderRadius: RADIUS.pill,
          background: COLOR.orange,
          color: COLOR.paper,
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          ...rise(frame, fps, {delay: 22}),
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
      <Hook embedded={embedded} />
    </Sequence>
    <Sequence from={OFFSET.flow} durationInFrames={BEATS.flow}>
      <Flow />
    </Sequence>
    <Sequence from={OFFSET.life} durationInFrames={BEATS.life}>
      <Life />
    </Sequence>
    <Sequence from={OFFSET.swap} durationInFrames={BEATS.swap}>
      <Swap />
    </Sequence>
    <Sequence from={OFFSET.home} durationInFrames={BEATS.home}>
      <Application
        duration={BEATS.home}
        clip="home-whole"
        eyebrow="Whole home"
        headline="Every tap in the house."
        props={[`${U.flow} max flow rate`, CLAIMS.chemicalFree]}
      />
    </Sequence>
    <Sequence from={OFFSET.well} durationInFrames={BEATS.well}>
      <Application
        duration={BEATS.well}
        clip="well-water"
        eyebrow="Well water"
        headline="Built for private wells."
        props={[CLAIMS.mercuryFree, CLAIMS.noBiofouling]}
        fromLeft
      />
    </Sequence>
    <Sequence from={OFFSET.field} durationInFrames={BEATS.field}>
      <Application
        duration={BEATS.field}
        clip="emergency"
        eyebrow="Emergency &amp; field water"
        headline="Ready when it's needed."
        props={[CLAIMS.instantOn, CLAIMS.rugged]}
      />
    </Sequence>
    <Sequence from={OFFSET.end} durationInFrames={BEATS.end}>
      <End />
    </Sequence>
  </Canvas>
);

export const Square: React.FC = () => <Core />;

/**
 * Story: lockup top 150, the 1080 Core at 420, CTA above the 330 safe area. The lockup
 * and audience are on screen from frame 0 (the Core's hook headline is static), so the
 * first frame already says who, what and how long.
 */
export const Story: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const furniture = interpolate(frame, [OFFSET.end - 14, OFFSET.end + 4], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const endGround = interpolate(frame, [OFFSET.end - 8, OFFSET.end + 6], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const cta = rise(frame, fps, {delay: 8});
  return (
    <Canvas>
      <AbsoluteFill style={{background: GRADIENT.groundDeep, opacity: endGround}} />
      <Lockup width={250} style={{position: 'absolute', top: 150, left: G, opacity: furniture}} />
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
          ...cta,
          opacity: cta.opacity * furniture,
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

export const EMAIL_HEAD_START = 0;

export const Email: React.FC = () => (
  <AbsoluteFill style={{background: COLOR.ice, overflow: 'hidden'}}>
    <div
      style={{position: 'relative', width: 1080, height: 1080, transform: 'scale(0.5556)', transformOrigin: 'top left'}}
    >
      <Core embedded />
    </div>
  </AbsoluteFill>
);
