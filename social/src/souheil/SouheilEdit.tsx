/**
 * One composition for every Souheil video. All editorial decisions live in
 * public/souheil/<slug>/edit.json; all look decisions live in theme.ts. This file only
 * stages them: A-roll → illustration layers → type → captions → end card.
 *
 * Layer order (bottom → top): A-roll (with split shift + punch) · cutaways · statement
 * cards · stickers / lists / kickers · book chip · captions · end card.
 */
import React, {useMemo} from 'react';
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
} from 'remotion';
import {ENTER, POP, SNAP, GLIDE} from '../motion';
import {GRAIN, THEMES, Theme, ThemeKey} from './theme';
import {Beat, Clip, Edit, Pose, Timeline, buildTimeline, captionPages, parseAccent} from './timeline';
import {HandText, InkBulb, InkCheck, InkGantt, InkLineChart, InkOrgChart, InkStrike, SpeedLines, brushMask} from './ink';

export type SouheilProps = {slug: string; theme: ThemeKey; edit?: Edit};

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const asset = (slug: string, p: string) => staticFile(`souheil/${slug}/${p}`);
const art = (slug: string, theme: ThemeKey, name: string) => asset(slug, `art/${theme}/${name}.png`);

/** 0→1 while inside [from, to], with `ramp`-frame eased edges. */
const presence = (f: number, from: number, to: number, ramp = 8) =>
  interpolate(f, [from - ramp, from, to, to + ramp], [0, 1, 1, 0], {...clamp, easing: Easing.inOut(Easing.cubic)});

const inside = (f: number, w: {from: number; to: number}) => f >= w.from && f < w.to;

// ---------------------------------------------------------------------------------------
// Theme entrances. Paper: a sheet lands with a little rotation and a real shadow.
// Ink: the drawing wipes on left→right as if being inked live.

function entranceStyle(theme: Theme, local: number, fps: number, height: number, width = 1080): React.CSSProperties {
  if (theme.entrance === 'paper') {
    const p = spring({frame: local, fps, config: ENTER});
    return {
      transform: `translateY(${(1 - p) * height * 0.05}px) rotate(${(1 - p) * -2.2}deg) scale(${0.965 + 0.035 * p})`,
      opacity: interpolate(p, [0, 0.35], [0, 1], clamp),
    };
  }
  // Ink: a fat marker zig-zags across and the scene appears where it has painted.
  return brushMask(local, 0, 16, width, height);
}

/** An art slot: the animated clip when there is one (slowed to fit, never looped), else the still. */
const ArtMedia: React.FC<{slug: string; theme: ThemeKey; art: string; clip?: Clip; dur: number; style?: React.CSSProperties}> = ({
  slug,
  theme,
  art: name,
  clip,
  dur,
  style,
}) => {
  const {fps} = useVideoConfig();
  if (clip?.clip) {
    const rate = Math.min(1, Math.max(0.5, (clip.clipSeconds ?? dur / fps) / (dur / fps)));
    return <OffthreadVideo src={asset(slug, `art/${theme}/${clip.clip}.mp4`)} muted playbackRate={rate} style={{width: '100%', height: '100%', objectFit: 'cover', ...style}} />;
  }
  return <Img src={art(slug, theme, name)} style={{width: '100%', height: '100%', objectFit: 'cover', ...style}} />;
};

// ---------------------------------------------------------------------------------------

export const SouheilEdit: React.FC<SouheilProps> = ({slug, theme: themeKey, edit: raw}) => {
  const {fps} = useVideoConfig();
  if (!raw) throw new Error(`edit.json for ${slug} did not load`);
  const theme = THEMES[themeKey];
  // Everything downstream (A-roll splits/punches, captions) reads the theme's beat list.
  const edit = useMemo(() => ({...raw, beats: raw.beatsByTheme?.[themeKey] ?? raw.beats}), [raw, themeKey]);
  const tl = useMemo(() => buildTimeline(edit, fps), [edit, fps]);

  return (
    <AbsoluteFill style={{backgroundColor: theme.ground}}>
      <ARoll edit={edit} tl={tl} slug={slug} />
      {edit.beats.map((b, k) => (
        <BeatLayer key={k} beat={b} tl={tl} slug={slug} theme={theme} />
      ))}
      {edit.hook && <Kicker text={edit.hook.text} w={tl.window(edit.hook, 0, 6)} theme={theme} size="hook" />}
      <Captions edit={edit} tl={tl} theme={theme} />
      {edit.endCard.kind === 'book' && (
        <Sequence from={tl.speechEnd - 6}>
          <EndCard theme={theme} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

// --------------------------------------------------------------------------------- A-roll

const ARoll: React.FC<{edit: Edit; tl: Timeline; slug: string}> = ({edit, tl, slug}) => {
  const frame = useCurrentFrame();
  const {fps, height} = useVideoConfig();
  const {focus, grade} = edit;

  // Split beats push his face into the lower panel; kicker punches tighten on him.
  const split = Math.max(
    0,
    ...edit.beats.filter((b) => b.kind === 'split').map((b) => {
      const w = tl.window(b);
      return presence(frame, w.from, w.to, 7);
    }),
  );
  const punch = edit.beats.some((b) => b.kind === 'kicker' && b.punch && inside(frame, tl.window(b, 0, 4)));
  const hookPunch = edit.hook && frame < tl.at(edit.hook.toWord, 'end') ? 1.08 : 1;

  return (
    <AbsoluteFill style={{transform: `translateY(${split * height * 0.29}px)`}}>
      {/* One continuous, pre-spliced voice track (cut.mjs). Never per-shot <Audio>: it pops. */}
      <Audio src={asset(slug, 'edit-audio.wav')} />
      {tl.shots.map((s, k) => {
        const local = Math.max(0, frame - s.from);
        // A slow 2% push inside each shot keeps a locked-off selfie alive.
        const drift = 1 + 0.02 * Math.min(1, local / (fps * 6));
        const zoom = s.zoom * drift * (punch ? 1.14 : 1) * hookPunch * (split > 0 ? 1 - 0.12 * split : 1);
        return (
          <Sequence key={k} from={s.from} durationInFrames={s.dur} name={`shot ${k}`}>
            <AbsoluteFill
              style={{
                transform: `scale(${zoom})`,
                transformOrigin: `${focus.x * 100}% ${focus.y * 100}%`,
                filter: `contrast(${grade.contrast}) saturate(${grade.saturate}) brightness(${grade.brightness})`,
              }}
            >
              <OffthreadVideo
                src={asset(slug, 'proxy.mp4')}
                trimBefore={s.srcFrom}
                muted
                style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${focus.x * 100}% ${focus.y * 100}%`}}
              />
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------- Beats

const BeatLayer: React.FC<{beat: Beat; tl: Timeline; slug: string; theme: Theme}> = ({beat, tl, slug, theme}) => {
  const w = tl.window(beat);
  const dur = w.to - w.from;
  if (dur <= 0) return null;
  const node = (() => {
    switch (beat.kind) {
      case 'split':
        return <Split media={<ArtMedia slug={slug} theme={theme.key} art={beat.art} clip={beat} dur={dur} style={{transform: 'none'}} />} theme={theme} dur={dur} />;
      case 'cutaway':
        return <Cutaway beat={beat} tl={tl} from={w.from} slug={slug} theme={theme} dur={dur} />;
      case 'statement':
        return <Statement text={beat.text} theme={theme} bulb={beat.bulb} dur={dur} />;
      case 'gantt':
        return <GanttCard bars={beat.bars.map((b) => ({...b, at: tl.at(b.at) - w.from}))} theme={theme} dur={dur} />;
      case 'chart':
        return (
          <InkCard theme={theme} dur={dur} w={0.62} h={0.21}>
            {(cw, ch) => <InkLineChart rises={beat.rises.map((r) => tl.at(r) - w.from)} theme={theme} w={cw} h={ch} />}
          </InkCard>
        );
      case 'orgchart':
        return (
          <InkCard theme={theme} dur={dur} w={0.8} h={0.24}>
            {(cw, ch) => <InkOrgChart levels={beat.levels.map((l) => ({...l, at: tl.at(l.at) - w.from}))} theme={theme} w={cw} h={ch} />}
          </InkCard>
        );
      case 'sticker':
        return (
          <Sticker
            media={
              beat.clip ? (
                <ArtMedia slug={slug} theme={theme.key} art={beat.art} clip={beat} dur={dur} />
              ) : (
                <Img src={theme.sticker === 'cutout' ? art(slug, theme.key, `${beat.art}-cut`) : art(slug, theme.key, beat.art)} style={{width: '100%', height: '100%', objectFit: 'contain'}} />
              )
            }
            aspect={beat.clip ? 0.75 : undefined}
            card={theme.sticker === 'card' || !!beat.clip}
            size={beat.size ?? 0.25}
            side={beat.side ?? 'right'}
            theme={theme}
            dur={dur}
          />
        );
      case 'list':
        return theme.entrance === 'draw' ? (
          <InkList items={beat.items.map((it) => ({text: it.text, at: tl.at(it.at) - w.from}))} theme={theme} dur={dur} />
        ) : (
          <List items={beat.items.map((it) => ({text: it.text, at: tl.at(it.at) - w.from}))} theme={theme} dur={dur} />
        );
      case 'kicker':
        return null; // drawn below at full-comp level so it can share Kicker with the hook
    }
  })();
  if (beat.kind === 'kicker')
    return <Kicker text={beat.text} w={w} theme={theme} size="kicker" y={beat.y} punch={beat.punch} strikeAt={beat.strikeAt != null ? tl.at(beat.strikeAt) : undefined} />;
  return (
    <Sequence from={w.from} durationInFrames={dur} name={`${beat.kind} ${'art' in beat ? beat.art : ''}`}>
      {node}
    </Sequence>
  );
};

const Split: React.FC<{media: React.ReactNode; theme: Theme; dur: number}> = ({media, theme, dur}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const out = interpolate(frame, [dur - 7, dur], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const H = height * 0.54;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: H,
          overflow: 'hidden',
          backgroundColor: theme.ground,
          transform: `translateY(${-out * H}px)`,
          boxShadow: theme.entrance === 'paper' ? '0 18px 40px -12px rgba(0,0,0,0.45)' : 'none',
          borderBottom: theme.entrance === 'draw' ? `6px solid ${theme.ink}` : 'none',
          ...entranceStyle(theme, frame, fps, H, width),
        }}
      >
        <AbsoluteFill style={{transform: `scale(${1.02 + 0.04 * (frame / dur)})`}}>{media}</AbsoluteFill>
        <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.04, mixBlendMode: 'multiply'}} />
      </div>
    </AbsoluteFill>
  );
};

const Cutaway: React.FC<{
  beat: Extract<Beat, {kind: 'cutaway'}>;
  tl: Timeline;
  from: number;
  slug: string;
  theme: Theme;
  dur: number;
}> = ({beat, tl, from, slug, theme, dur}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  // A clip carries its own motion, so it gets only a whisper of push; a still gets Ken Burns.
  const push = beat.clip ? 1.01 + 0.025 * (frame / dur) : 1.03 + 0.07 * (frame / dur);
  return (
    <AbsoluteFill style={{backgroundColor: theme.ground, ...entranceStyle(theme, frame, fps, height, width)}}>
      <AbsoluteFill style={{transform: `scale(${push})`}}>
        <ArtMedia
          slug={slug}
          theme={theme.key}
          art={beat.art}
          clip={beat}
          dur={dur}
          style={beat.plateScale ? {transform: `scale(${beat.plateScale})`, transformOrigin: '50% 100%'} : undefined}
        />
        {beat.mover && <Mover m={{...beat.mover, ...beat.mover.byTheme?.[theme.key]}} src={art(slug, theme.key, `${beat.mover.art}-cut`)} tl={tl} from={from} />}
        {beat.actors?.map((a, k) => <Actor key={k} a={a} src={art(slug, theme.key, `${a.art}-cut`)} theme={theme} />)}
      </AbsoluteFill>
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.04, mixBlendMode: 'multiply'}} />
      {beat.book != null && beat.book !== false && (
        <Sequence from={typeof beat.book === 'number' ? Math.max(0, tl.at(beat.book) - from - 8) : 0} layout="none">
          <BookChip theme={theme} width={width} height={height} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

/**
 * A cut-out character with a procedural performance. `run`: a two-beat stride bounce (up on
 * the push-off, down on the contact), forward lean, body sway, a slow drift forward and
 * speed lines behind. `bob`: idle breathing. Cheap, deterministic, and it always hits the beat.
 */
const Actor: React.FC<{a: NonNullable<Extract<Beat, {kind: 'cutaway'}>['actors']>[number]; src: string; theme: Theme}> = ({a, src, theme}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const w = a.pose.s * width;
  const run = a.motion === 'run';
  const stride = (frame / 7) * Math.PI; // ~4 steps a second
  const bounce = run ? Math.abs(Math.sin(stride)) * height * 0.012 : Math.sin(frame / 18) * height * 0.003;
  const sway = run ? Math.sin(stride) * 1.6 : 0;
  const squash = run ? 1 - Math.abs(Math.cos(stride)) * 0.025 : 1;
  const drift = run ? frame * width * 0.0005 : 0;
  return (
    <div style={{position: 'absolute', width: w, left: a.pose.x * width - w / 2 + drift, top: a.pose.y * height, transform: 'translateY(-100%)'}}>
      {a.speedLines && (
        <div style={{position: 'absolute', right: '78%', top: '18%', width: w * 0.55, height: w * 0.45}}>
          <SpeedLines w={w * 0.55} h={w * 0.45} color={theme.ink} />
        </div>
      )}
      <Img
        src={src}
        style={{
          width: '100%',
          display: 'block',
          transformOrigin: '50% 100%',
          transform: `translateY(${-bounce}px) rotate(${sway + (run ? 2.5 : 0)}deg) scaleY(${squash})`,
        }}
      />
    </div>
  );
};

/** A cut-out layer that lurches from pose A toward pose B, one step per trigger word. */
const Mover: React.FC<{m: NonNullable<Extract<Beat, {kind: 'cutaway'}>['mover']>; src: string; tl: Timeline; from: number}> = ({
  m,
  src,
  tl,
  from,
}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const n = m.steps.length;
  // Each step is a shove: quick, with a little overshoot, then it sits there.
  const progress = m.steps.reduce((acc, word) => {
    const at = tl.at(word) - from;
    return acc + spring({frame: frame - at, fps, config: {damping: 13, mass: 0.5, stiffness: 140}}) / n;
  }, 0);
  // While a shove is in flight, the whole layer leans into it.
  const shoving = m.steps.some((word) => {
    const at = tl.at(word) - from;
    return frame >= at && frame < at + 10;
  });
  const lerp = (a: number, b: number) => a + (b - a) * progress;
  const pose: Pose = {x: lerp(m.from.x, m.to.x), y: lerp(m.from.y, m.to.y), s: lerp(m.from.s, m.to.s)};
  const w = pose.s * width;
  return (
    <Img
      src={src}
      style={{
        position: 'absolute',
        width: w,
        left: pose.x * width - w / 2,
        top: pose.y * height,
        transformOrigin: '50% 100%',
        transform: `translateY(-100%) rotate(${shoving ? 3 : 0}deg)`, // pose.y is the feet line
        filter: `drop-shadow(0 10px 14px rgba(0,0,0,0.25))${m.dimTo != null ? ` grayscale(${progress}) brightness(${1 - (1 - m.dimTo) * progress * 0.6})` : ''}`,
      }}
    />
  );
};

const Statement: React.FC<{text: string; theme: Theme; bulb?: boolean | 'on' | 'off'; dur?: number}> = ({text, theme, bulb, dur = 60}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const parts = parseAccent(text);
  const words = parts.flatMap((p) => p.text.trim().split(/\s+/).map((t) => ({t, accent: p.accent})));
  const size = width * (theme.displayCase === 'upper' ? 0.2 : 0.16) * theme.displayScale;
  const ink = theme.entrance === 'draw';
  return (
    <AbsoluteFill style={{backgroundColor: theme.ground, justifyContent: 'center', alignItems: 'center', padding: width * 0.09, gap: height * 0.02, flexDirection: 'column'}}>
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.045, mixBlendMode: 'multiply'}} />
      {bulb && ink && (
        <InkBulb
          size={width * 0.36}
          start={0}
          lightAt={bulb === 'off' ? 6 : words.length * 5 + 6}
          offAt={bulb === 'off' ? Math.max(20, dur - 22) : undefined}
          theme={theme}
        />
      )}
      <div
        style={{
          fontFamily: theme.display,
          fontWeight: theme.displayWeight,
          fontSize: size,
          lineHeight: theme.displayCase === 'upper' ? 0.9 : 1.02,
          textTransform: theme.displayCase === 'upper' ? 'uppercase' : 'none',
          color: theme.ink,
          textAlign: 'center',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          columnGap: size * 0.24,
        }}
      >
        {words.map((w, k) => {
          const p = spring({frame: frame - k * 3, fps, config: SNAP});
          const swipe = interpolate(frame - (ink ? k * 5 + 10 : k * 3 + 6), [0, 8], [0, 1], clamp);
          const accentInk = w.accent && theme.captionMark === 'colour';
          const style: React.CSSProperties = {
            display: 'inline-block',
            color: accentInk ? theme.accent : theme.ink,
            backgroundImage: w.accent && !accentInk ? `linear-gradient(${theme.accent}, ${theme.accent})` : 'none',
            backgroundSize: `${swipe * 100}% 42%`,
            backgroundPosition: '0 82%',
            backgroundRepeat: 'no-repeat',
            textShadow: accentInk ? `0.04em 0.05em 0 ${theme.ink}` : 'none',
          };
          // Ink writes each word by hand; Paper sets them like type.
          return ink ? (
            <HandText key={k} start={k * 5} dur={10} style={style}>
              {w.t}
            </HandText>
          ) : (
            <span key={k} style={{...style, opacity: p, transform: `translateY(${(1 - p) * height * 0.03}px)`}}>
              {w.t}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const Sticker: React.FC<{
  media: React.ReactNode;
  card: boolean;
  /** width/height of the media when it has no intrinsic size (clips). */
  aspect?: number;
  size: number;
  side: 'left' | 'right';
  theme: Theme;
  dur: number;
}> = ({media, card, aspect, size, side, theme, dur}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const inP = spring({frame, fps, config: POP});
  const outP = spring({frame: frame - (dur - 10), fps, config: SNAP});
  const p = inP - outP;
  const bob = Math.sin(frame / 14) * height * 0.004;
  const dir = side === 'right' ? 1 : -1;
  // Capped by HEIGHT: his head starts ~35% down the frame; the sticker lives above it.
  const h = height * size;
  const w = aspect ? h * aspect : undefined;
  return (
    <div
      style={{
        position: 'absolute',
        top: height * 0.075 + bob,
        [side]: width * 0.05,
        transformOrigin: side === 'right' ? '80% 90%' : '20% 90%',
        transform: `translateX(${dir * (1 - p) * width * 0.6}px) rotate(${dir * (card ? 3 : 2) + dir * (1 - p) * 12}deg) scale(${0.6 + 0.4 * p})`,
        opacity: Math.min(1, p * 2),
      }}
    >
      {card ? (
        <div style={{backgroundColor: theme.ground, padding: width * 0.012, border: `4px solid ${theme.ink}`, boxShadow: `7px 7px 0 ${theme.ink}`}}>
          <div style={{height: h, width: w ?? width * 0.42, maxWidth: width * 0.55, overflow: 'hidden', position: 'relative'}}>{media}</div>
        </div>
      ) : (
        <div
          style={{
            height: h,
            width: w ?? width * 0.5,
            maxWidth: width * 0.62,
            // A white paper edge + lifted shadow makes a cut-out read as cut paper.
            filter:
              'drop-shadow(0 0 0 #fff) drop-shadow(5px 0 0 #fff) drop-shadow(-5px 0 0 #fff) drop-shadow(0 5px 0 #fff) drop-shadow(0 -5px 0 #fff) drop-shadow(0 18px 18px rgba(0,0,0,0.35))',
          }}
        >
          {media}
        </div>
      )}
    </div>
  );
};

/** Ink list: each item gets a hand-ruled box, then a tick and a highlighter dab on its word. */
const InkList: React.FC<{items: {text: string; at: number}[]; theme: Theme; dur: number}> = ({items, theme, dur}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const out = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
  const box = width * 0.07;
  return (
    <div
      style={{
        position: 'absolute',
        left: width * 0.06,
        top: height * 0.1,
        padding: `${width * 0.025}px ${width * 0.04}px`,
        backgroundColor: theme.ground,
        border: `4px solid ${theme.ink}`,
        boxShadow: `7px 7px 0 ${theme.ink}`,
        display: 'flex',
        flexDirection: 'column',
        gap: height * 0.008,
        opacity: out,
        transform: 'rotate(-1.5deg)',
        ...brushMask(frame, 0, 10, 500, 600, 5),
      }}
    >
      {items.map((it, k) => (
        <div key={k} style={{display: 'flex', alignItems: 'center', gap: width * 0.025}}>
          <InkCheck size={box} boxAt={4 + k * 3} tickAt={it.at} theme={theme} seed={10 + k * 7} />
          <HandText start={it.at - 2} dur={10} style={{fontFamily: theme.display, fontSize: width * 0.07, color: theme.ink, lineHeight: 1}}>
            {it.text}
          </HandText>
        </div>
      ))}
    </div>
  );
};

/** A whiteboard card centred above his head; children receive the drawable inner size. */
const InkCard: React.FC<{theme: Theme; dur: number; w: number; h: number; children: (w: number, h: number) => React.ReactNode}> = ({theme, dur, w, h, children}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const inP = spring({frame, fps, config: POP});
  const out = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
  const cw = width * w;
  const ch = height * h;
  const pad = width * 0.03;
  return (
    <div
      style={{
        position: 'absolute',
        left: (width - cw) / 2,
        top: height * 0.075,
        width: cw,
        height: ch,
        padding: pad,
        backgroundColor: theme.ground,
        border: `4px solid ${theme.ink}`,
        boxShadow: `7px 7px 0 ${theme.ink}`,
        transform: `rotate(-1.5deg) scale(${0.7 + 0.3 * inP})`,
        opacity: Math.min(1, inP * 2) * out,
      }}
    >
      {children(cw - pad * 2 - 8, ch - pad * 2 - 8)}
    </div>
  );
};

/** Whiteboard card with a Gantt chart that inks itself as he lists the planning rituals. */
const GanttCard: React.FC<{bars: {at: number; from: number; len: number}[]; theme: Theme; dur: number}> = ({bars, theme, dur}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const inP = spring({frame, fps, config: POP});
  const out = interpolate(frame, [dur - 8, dur], [1, 0], clamp);
  const w = width * 0.5;
  const h = height * 0.2;
  return (
    <div
      style={{
        position: 'absolute',
        left: width * 0.05,
        top: height * 0.085,
        width: w,
        height: h,
        backgroundColor: theme.ground,
        border: `4px solid ${theme.ink}`,
        boxShadow: `7px 7px 0 ${theme.ink}`,
        transform: `rotate(-2deg) scale(${0.7 + 0.3 * inP})`,
        opacity: Math.min(1, inP * 2) * out,
      }}
    >
      <InkGantt bars={bars} theme={theme} w={w - 8} h={h - 8} />
    </div>
  );
};

const List: React.FC<{items: {text: string; at: number}[]; theme: Theme; dur: number}> = ({items, theme, dur}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const out = spring({frame: frame - (dur - 8), fps, config: SNAP});
  return (
    <div style={{position: 'absolute', left: width * 0.07, top: height * 0.12, display: 'flex', flexDirection: 'column', gap: height * 0.012, opacity: 1 - out}}>
      {items.map((it, k) => {
        const p = spring({frame: frame - it.at + 2, fps, config: POP});
        return (
          <div
            key={k}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: width * 0.02,
              width: 'max-content',
              backgroundColor: theme.ground,
              color: theme.ink,
              fontFamily: theme.body,
              fontWeight: 700,
              fontSize: width * 0.048,
              padding: `${width * 0.012}px ${width * 0.03}px ${width * 0.012}px ${width * 0.018}px`,
              borderRadius: 6,
              boxShadow: '4px 6px 0 rgba(0,0,0,0.18)',
              transform: `translateX(${(1 - p) * -width * 0.25}px) rotate(${(k % 2 ? 1 : -1) * 1.2}deg)`,
              opacity: Math.min(1, p * 1.5),
            }}
          >
            <span
              style={{
                width: width * 0.05,
                height: width * 0.05,
                borderRadius: '50%',
                backgroundColor: theme.accent,
                color: theme.onAccent,
                display: 'grid',
                placeItems: 'center',
                fontFamily: theme.body,
                fontWeight: 800,
                fontSize: width * 0.032,
              }}
            >
              ✓
            </span>
            {it.text}
          </div>
        );
      })}
    </div>
  );
};

/**
 * Hook title and mid-video kickers: a label card over the A-roll. Paper: it pops in like a
 * sticker. Ink: a marker paints the card in, the words are handwritten, and `strikeAt`
 * scribbles it out.
 */
const Kicker: React.FC<{
  text: string;
  w: {from: number; to: number};
  theme: Theme;
  size: 'hook' | 'kicker';
  y?: number;
  punch?: boolean;
  strikeAt?: number;
}> = ({text, w, theme, size, y, punch, strikeAt}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const to = size === 'hook' ? Math.min(w.to, w.from + Math.round(fps * 2.8)) : w.to;
  if (frame < w.from - 2 || frame > to + 10) return null;
  const ink = theme.entrance === 'draw';
  const p = spring({frame: frame - w.from, fps, config: punch ? {damping: 9, mass: 0.5, stiffness: 220} : POP});
  const out = spring({frame: frame - to, fps, config: SNAP});
  const fs = width * (size === 'hook' ? 0.13 : 0.11) * theme.displayScale;
  const lines = text.split('|');
  const local = frame - w.from;
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: height * (y ?? (size === 'hook' ? 0.11 : 0.13)),
        display: 'flex',
        justifyContent: 'center',
        transform: ink
          ? `rotate(-2deg) scale(${punch ? 0.8 + 0.2 * p : 1})`
          : `scale(${(0.7 + 0.3 * p) * (1 - out * 0.15)}) rotate(${-2 + (1 - p) * -4}deg)`,
        opacity: ink ? 1 - out : Math.min(1, p * 2) * (1 - out),
      }}
    >
      <div
        style={{
          position: 'relative',
          backgroundColor: theme.ground,
          color: theme.ink,
          fontFamily: theme.display,
          fontWeight: theme.displayWeight,
          fontSize: fs,
          lineHeight: theme.displayCase === 'upper' ? 0.95 : 1.05,
          textTransform: theme.displayCase === 'upper' ? 'uppercase' : 'none',
          padding: `${fs * 0.14}px ${fs * 0.3}px ${fs * 0.08}px`,
          maxWidth: width * 0.86,
          textAlign: 'center',
          boxShadow: theme.entrance === 'paper' ? '0 14px 28px -10px rgba(0,0,0,0.5)' : `6px 6px 0 ${theme.ink}`,
          border: ink ? `4px solid ${theme.ink}` : 'none',
          ...(ink ? brushMask(local, 0, 9, 800, 300, 13) : {}),
        }}
      >
        {lines.map((line, li) => (
          <div key={li}>
            {parseAccent(line).map((s, k) => {
              const style: React.CSSProperties | undefined = s.accent
                ? {backgroundColor: theme.accent, color: theme.onAccent, padding: `0 ${fs * 0.08}px`, boxDecorationBreak: 'clone', WebkitBoxDecorationBreak: 'clone'}
                : undefined;
              return ink ? (
                <HandText key={k} start={w.from + 4 + li * 9 + k * 4} dur={11} style={style}>
                  {s.text}
                </HandText>
              ) : (
                <span key={k} style={style}>
                  {s.text}
                </span>
              );
            })}
          </div>
        ))}
        {ink && strikeAt != null && (
          <div style={{position: 'absolute', inset: 0}}>
            <InkStrike w={600} h={160} start={strikeAt} color={theme.ink} />
          </div>
        )}
      </div>
    </div>
  );
};

const BookChip: React.FC<{theme: Theme; width: number; height: number}> = ({theme, width, height}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = spring({frame: frame - 8, fps, config: GLIDE});
  return (
    <div
      style={{
        position: 'absolute',
        left: width * 0.07,
        bottom: height * 0.205,
        display: 'flex',
        alignItems: 'center',
        gap: width * 0.03,
        padding: width * 0.02,
        paddingRight: width * 0.045,
        backgroundColor: theme.ground,
        borderRadius: theme.entrance === 'paper' ? 14 : 2,
        border: theme.entrance === 'draw' ? `3px solid ${theme.ink}` : 'none',
        boxShadow: '0 16px 30px -12px rgba(0,0,0,0.45)',
        transform: `translateY(${(1 - p) * height * 0.04}px)`,
        opacity: p,
      }}
    >
      <Img src={staticFile('souheil/_brand/book-cover.jpg')} style={{width: width * 0.1, boxShadow: '0 4px 10px rgba(0,0,0,0.3)'}} />
      <div style={{fontFamily: theme.body, color: theme.ink}}>
        <div style={{fontSize: width * 0.026, fontWeight: 600, opacity: 0.75, letterSpacing: '0.06em', textTransform: 'uppercase'}}>From my book</div>
        <div style={{fontSize: width * 0.044, fontWeight: 800, lineHeight: 1.1}}>Too Big to Innovate</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------------------- Captions

const Captions: React.FC<{edit: Edit; tl: Timeline; theme: Theme}> = ({edit, tl, theme}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const pages = useMemo(() => captionPages(edit, tl, fps), [edit, tl, fps]);
  if (frame >= tl.speechEnd) return null;
  const page = pages.find((p) => frame >= p.from && frame < p.to);
  if (!page) return null;

  const windows = (k: Beat['kind']) => edit.beats.filter((b) => b.kind === k).map((b) => tl.window(b));
  if (windows('statement').some((w) => inside(frame, w))) return null;
  const onArt = windows('cutaway').some((w) => inside(frame, w));
  const onSplit = windows('split').some((w) => inside(frame, w));

  const p = spring({frame: frame - page.from, fps, config: SNAP});
  const fs = width * 0.064;
  return (
    <div
      style={{
        position: 'absolute',
        left: width * 0.08,
        right: width * 0.08,
        top: height * (onSplit ? 0.5 : 0.635),
        transform: `translateY(-50%) scale(${0.94 + 0.06 * p})`,
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        columnGap: fs * 0.28,
        rowGap: fs * 0.08,
        fontFamily: theme.caption,
        fontWeight: theme.captionWeight,
        fontSize: fs,
        lineHeight: 1.12,
        letterSpacing: '-0.01em',
      }}
    >
      {page.words.map((w, k) => {
        const active = frame >= w.from && (k === page.words.length - 1 || frame < page.words[k + 1].from);
        const spoken = frame >= w.from;
        // On illustration grounds white text dies; switch to ink type with a block highlight.
        const block = active && (theme.captionMark === 'highlighter' || onArt);
        return (
          <span
            key={k}
            style={{
              color: block ? theme.onAccent : onArt ? theme.ink : active ? theme.accent : '#FFFFFF',
              backgroundColor: block ? theme.accent : 'transparent',
              padding: `0 ${fs * 0.1}px`,
              margin: `0 ${-fs * 0.1}px`,
              borderRadius: theme.entrance === 'paper' ? 6 : 1,
              opacity: spoken ? 1 : 0.92,
              textShadow: onArt || block ? 'none' : '0 3px 0 rgba(0,0,0,0.35), 0 4px 22px rgba(0,0,0,0.55)',
              WebkitTextStroke: onArt && !block ? `0` : undefined,
              ...(onArt && !block ? {backgroundColor: `${theme.ground}E6`} : {}),
            }}
          >
            {w.text}
          </span>
        );
      })}
    </div>
  );
};

// -------------------------------------------------------------------------------- End card

const EndCard: React.FC<{theme: Theme}> = ({theme}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const bg = interpolate(frame, [0, 8], [0, 1], clamp);
  const p = spring({frame: frame - 6, fps, config: ENTER});
  const t = spring({frame: frame - 16, fps, config: ENTER});
  return (
    <AbsoluteFill style={{backgroundColor: theme.ground, opacity: bg, alignItems: 'center', justifyContent: 'center', gap: height * 0.03}}>
      <AbsoluteFill style={{backgroundImage: GRAIN, opacity: 0.045, mixBlendMode: 'multiply'}} />
      <div style={{...entranceStyle(theme, frame - 6, fps, height), opacity: theme.entrance === 'paper' ? p : 1}}>
        <Img
          src={staticFile('souheil/_brand/book-cover.jpg')}
          style={{width: width * 0.5, display: 'block', boxShadow: '0 30px 60px -20px rgba(0,0,0,0.55), 0 6px 14px rgba(0,0,0,0.18)'}}
        />
      </div>
      <div style={{textAlign: 'center', fontFamily: theme.body, color: theme.ink, opacity: t, transform: `translateY(${(1 - t) * 20}px)`}}>
        <div style={{fontSize: width * 0.036, fontWeight: 700}}>Souheil Benzerrouk, Ph.D</div>
        <div style={{fontSize: width * 0.03, fontWeight: 500, opacity: 0.72, marginTop: width * 0.008}}>Available on Amazon</div>
      </div>
    </AbsoluteFill>
  );
};
