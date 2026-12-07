import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {COLOR, GRADIENT, RADIUS} from '../brand';
import {MODELS} from '../products';
import {Canvas} from '../ui/Canvas';
import {Lockup} from '../ui/Lockup';
import {ModelChip} from '../ui/Pill';
import {ProductBadge} from '../ui/ProductBadge';

/**
 * Thanksgiving 2026 — static post (1080×1080 feed, 1080×1920 story).
 *
 * Three directions on 1950s magazine-ad illustrations (Replicate nano-banana,
 * public/thanksgiving/) painted in the brand palette. A greeting, not an ad: no claims,
 * no CTA. The units appear as real product photos — the illustrations hold no Canopus
 * hardware.
 *
 *  A  — the hostess presents the water; the orange band (from the published application
 *       posts, Figma 747:49) carries the greeting and the line-up card.
 *  B  — the kitchen tap; the C-UV200P disc sits under the sink, where it installs.
 *  C  — the toast; the deep-blue panel carries the greeting and the line-up card.
 */
const P = MODELS[0];
/** The published posts ring the product disc with a soft translucent halo. */
const Disc: React.FC<{size: number; style: React.CSSProperties}> = ({size, style}) => (
  <div
    style={{
      position: 'absolute',
      borderRadius: RADIUS.pill,
      padding: size * 0.07,
      background: 'rgba(255,255,255,0.45)',
      ...style,
    }}
  >
    <ProductBadge image={P.image} size={size} />
  </div>
);

const Headline: React.FC<{fontSize: number; width: number; style: React.CSSProperties}> = ({fontSize, width, style}) => (
  <div style={{position: 'absolute', width, fontSize, lineHeight: 1.08, letterSpacing: '-0.015em', color: COLOR.blueDeep, ...style}}>
    <span style={{fontWeight: 500}}>Everyone admires the turkey. </span>
    <span style={{fontWeight: 800}}>We’re thankful for the water.</span>
  </div>
);

export const ThanksgivingSquare: React.FC = () => (
  <Canvas>
    <Img
      src={staticFile('thanksgiving/square.png')}
      style={{position: 'absolute', top: -60, left: 0, width: 1080, height: 1080 * (2348 / 2048)}}
    />
    <Lockup width={210} style={{position: 'absolute', top: 52, left: 64}} />
    <Headline fontSize={56} width={560} style={{top: 166, left: 64}} />
    <Panel top={900} orange />
    <Greeting size={50} onDark style={{top: 942, left: 64}} />
    <LineupCard unit={124} label={14} style={{right: 64, top: 872, width: 470, height: 182}} />
  </Canvas>
);

export const ThanksgivingStory: React.FC = () => (
  <Canvas>
    <Img
      src={staticFile('thanksgiving/story.png')}
      style={{position: 'absolute', top: -60, left: 0, width: 1080, height: 1080 * (2848 / 1536)}}
    />
    <Lockup width={260} style={{position: 'absolute', top: 150, left: 90}} />
    <ModelChip style={{position: 'absolute', top: 300, left: 90, fontSize: 30}}>Happy Thanksgiving</ModelChip>
    <Headline fontSize={64} width={900} style={{top: 374, left: 90}} />
    <AbsoluteFill style={{top: 1660, background: COLOR.ice}} />
    <Panel top={1478} height={182} orange />
    <LineupCard unit={170} label={19} style={{left: 90, right: 90, top: 1342, height: 252}} />
  </Canvas>
);

/* ────────────────────────────────────────────────────────────────────────────────────────
 * Directions B and C — greeting only. No product, no claims, no CTA: Samir asked for a
 * plain Happy Thanksgiving that is recognisably Canopus through lockup, type and colour.
 * ──────────────────────────────────────────────────────────────────────────────────────── */

const Greeting: React.FC<{size: number; onDark?: boolean; style?: React.CSSProperties}> = ({size, onDark, style}) => (
  <div
    style={{
      position: 'absolute',
      fontSize: size,
      fontWeight: 800,
      lineHeight: 1.0,
      letterSpacing: '-0.02em',
      color: onDark ? COLOR.paper : COLOR.blueDeep,
      ...style,
    }}
  >
    Happy
    <br />
    Thanksgiving
  </div>
);

const Line: React.FC<{size: number; onDark?: boolean; style?: React.CSSProperties; children: React.ReactNode}> = ({
  size,
  onDark,
  style,
  children,
}) => (
  <div style={{position: 'absolute', fontSize: size, fontWeight: 500, lineHeight: 1.3, color: onDark ? COLOR.ice : COLOR.blueDeep, ...style}}>
    {children}
  </div>
);

const Eyebrow: React.FC<{size: number; style?: React.CSSProperties; children: React.ReactNode}> = ({size, style, children}) => (
  <div style={{position: 'absolute', fontSize: size, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: COLOR.orange, ...style}}>
    {children}
  </div>
);

/** B — "From our kitchen to yours": the hostess at the tap, turkey resting on the counter. */
const B_WISH = 'Wishing you a full table and a full glass.';

export const ThanksgivingKitchenSquare: React.FC = () => (
  <Canvas>
    <Img src={staticFile('thanksgiving/b-square.png')} style={{position: 'absolute', top: 0, left: 0, width: 1080, height: 1080 * (2308 / 2048)}} />
    <Lockup width={220} style={{position: 'absolute', top: 56, left: 72}} />
    <Eyebrow size={22} style={{top: 172, left: 74}}>From our kitchen to yours</Eyebrow>
    <Greeting size={92} style={{top: 212, left: 70}} />
    <Line size={30} style={{top: 414, left: 74, width: 640}}>{B_WISH}</Line>
    {/* The unit lives under the sink, so that's where its disc sits. */}
    <Disc size={200} style={{left: 452, top: 834}} />
  </Canvas>
);

export const ThanksgivingKitchenStory: React.FC = () => (
  <Canvas>
    <Img src={staticFile('thanksgiving/b-story.png')} style={{position: 'absolute', top: 0, left: 0, width: 1080, height: 1080 * (2988 / 1536)}} />
    <Lockup width={250} style={{position: 'absolute', top: 150, left: 90}} />
    <Eyebrow size={26} style={{top: 290, left: 92}}>From our kitchen to yours</Eyebrow>
    <Greeting size={112} style={{top: 336, left: 86}} />
    <Line size={36} style={{top: 576, left: 92, width: 640}}>{B_WISH}</Line>
    <Disc size={230} style={{left: 110, top: 1510}} />
  </Canvas>
);

/** C — "A toast": the family raises their glasses; the greeting sits on the deep-blue panel. */
const C_WISH = 'Here’s to everyone around the table.';

/**
 * All four photographed units on a white card — the line has a seat at the table.
 * Units share one floor (bottom-aligned, each on a soft contact shadow so the cutouts sit
 * rather than float) and carry their flow rate beneath: names, not claims. Heights are a
 * gentle ladder, not true scale — at true scale the 2 GPM reads as a speck next to the 20.
 */
const LINEUP_H = [0.78, 0.88, 1, 0.74] as const;
const LineupCard: React.FC<{unit: number; label: number; style: React.CSSProperties}> = ({unit, label, style}) => (
  <div
    style={{
      position: 'absolute',
      background: COLOR.paper,
      borderRadius: RADIUS.lg,
      boxShadow: '0 2px 0 rgba(255,255,255,0.6) inset, 0 24px 48px rgba(3,20,35,0.28), 0 4px 10px rgba(3,20,35,0.12)',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-evenly',
      padding: `0 ${unit * 0.06}px ${label * 1.3}px`,
      ...style,
    }}
  >
    {MODELS.map((m, i) => (
      <div key={m.sku} style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Img src={staticFile(m.image)} style={{height: unit * LINEUP_H[i], position: 'relative', zIndex: 1}} />
        <div
          style={{
            width: '86%',
            height: unit * 0.09,
            marginTop: -unit * 0.05,
            borderRadius: '50%',
            background: 'radial-gradient(closest-side, rgba(19,78,119,0.30), rgba(19,78,119,0))',
          }}
        />
        <div
          style={{
            marginTop: label * 0.5,
            fontSize: label,
            fontWeight: 700,
            letterSpacing: '0.06em',
            color: COLOR.muted,
            whiteSpace: 'nowrap',
          }}
        >
          {m.flow}
        </div>
      </div>
    ))}
  </div>
);

const Panel: React.FC<{top: number; height?: number; orange?: boolean}> = ({top, height, orange}) => (
  <div
    style={{
      position: 'absolute',
      top,
      left: 0,
      right: 0,
      ...(height ? {height} : {bottom: 0}),
      background: orange ? COLOR.orange : GRADIENT.groundDeep,
    }}
  >
    {!orange && <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 8, background: COLOR.orange}} />}
  </div>
);

export const ThanksgivingToastSquare: React.FC = () => (
  <Canvas>
    <Img src={staticFile('thanksgiving/c-toast.png')} style={{position: 'absolute', top: -40, left: 0, width: 1080, height: 1080}} />
    <Lockup width={200} style={{position: 'absolute', top: 44, left: 64}} />
    <Panel top={812} />
    <Greeting size={62} onDark style={{top: 850, left: 64}} />
    <Line size={26} onDark style={{top: 984, left: 66, width: 440}}>{C_WISH}</Line>
    <LineupCard unit={140} label={14} style={{right: 64, top: 776, width: 488, height: 240}} />
  </Canvas>
);

export const ThanksgivingToastStory: React.FC = () => (
  <Canvas>
    <Img src={staticFile('thanksgiving/c-toast-story.png')} style={{position: 'absolute', top: 0, left: 0, width: 1080, height: 1080 * (2688 / 1536)}} />
    <Lockup width={250} style={{position: 'absolute', top: 150, left: 90}} />
    <Greeting size={100} style={{top: 270, left: 86}} />
    <Line size={34} style={{top: 484, left: 92}}>{C_WISH}</Line>
    <Panel top={1478} />
    <LineupCard unit={170} label={19} style={{left: 90, right: 90, top: 1342, height: 252}} />
  </Canvas>
);
