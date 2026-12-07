/**
 * Bulb Busters · episode covers (thumbnail = frame 0 of the posted video).
 *
 * TikTok and Reels use frame 0 as the cover, and a published TikTok cover can't be changed, so every
 * episode ships with one designed still prepended (skill: references/thumbnails.md). The rules it is
 * built to:
 *  - ONE frozen moment, the episode's gag at its peak: Micky's horror and Nole's calm, on the same frame.
 *  - Two characters at most, faces big enough to read at 360 px wide (head ≥ ~300 px on the 1080 frame).
 *  - ≤ 4 words of hook text, one word in orange. The series lockup sits in the same spot every episode.
 *  - Set plate pushed back (blur + darken) with a burst behind the action so the cast pops.
 *  - Everything that matters inside the profile-grid crop (centre 1080×1440: y 240–1680), clear of the
 *    top nav (y < 230), the right-hand action rail (x > 940) and the caption/UI band (y > 1560).
 *  - The product is the real CAD render, held in a closed hand. Never drawn.
 */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CARTOON, COLOR} from '../brand';
import {SANS} from '../fonts';
import {MICKY, NOLE, POSES, Puppet, skeleton, sized, type CharacterSpec, type HeldProp, type Key, type Pose} from './rig/Puppet';
import {Beads, HOLD_UNIT, Tube, UNIT} from './Ep03';
import {UNIT10} from './Ep04';
import {BucketArt, IceArt, UNIT4} from './Ep05';
import {UNIT20} from './Ep07';
import {UNIT2} from './Ep06';
import type {Unit} from './bb';

export const COVER_SERIES = 'BULB BUSTERS';

// ── Shared cover parts (reused by every episode's cover) ────────────────────────────────────

/** Head-top at screen y for a character at `scale`: returns the floor y Puppet wants. */
export const floorFor = (c: CharacterSpec, headTopY: number, scale: number) => headTopY - skeleton(c).headTop * sized(c, scale);
const still = (pose: Partial<Pose>): Key[] => [{at: -1000, pose}];

/** Blurred, darkened set plate, zoomed to a focal point. */
export const CoverPlate: React.FC<{set: string; z: number; fx: number; fy: number}> = ({set, z, fx, fy}) => {
  const ox = 540 - fx * z, oy = 960 - fy * z;
  return (
    <AbsoluteFill style={{background: CARTOON.set, overflow: 'hidden'}}>
      <Img src={staticFile(`stickman/sets/${set}.png`)} style={{position: 'absolute', left: ox, top: oy, width: 1080 * z, height: 1920 * z, filter: 'blur(7px) brightness(0.78) saturate(1.15)'}} />
      {/* vignette: pulls the eye to the middle, darkens the edges the UI sits on */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 55% at 50% 52%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Comic impact burst (speed rays) centred on the gag. */
export const Burst: React.FC<{x: number; y: number; r: number; color: string; rays?: number}> = ({x, y, r, color, rays = 22}) => (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
    {Array.from({length: rays}, (_, i) => {
      const a0 = (i / rays) * Math.PI * 2, a1 = a0 + (Math.PI / rays) * 0.9;
      const R = r * (i % 2 ? 0.82 : 1);
      return <path key={i} d={`M ${x} ${y} L ${x + Math.cos(a0) * R} ${y + Math.sin(a0) * R} L ${x + Math.cos(a1) * R} ${y + Math.sin(a1) * R} Z`} fill={color} />;
    })}
  </svg>
);

/** The series lockup: same place, same look, every episode. */
export const SeriesLockup: React.FC<{ep: number; top?: number}> = ({ep, top = 330}) => (
  <div style={{position: 'absolute', top, left: 40, right: 140, display: 'flex', justifyContent: 'center', gap: 14, fontFamily: SANS}}>
    <div style={{background: CARTOON.ink, color: COLOR.paper, fontSize: 44, fontWeight: 800, letterSpacing: '0.08em', padding: '12px 26px 12px 22px', borderRadius: 14, display: 'flex', alignItems: 'center', gap: 14, transform: 'rotate(-2deg)', boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>
      <BulbIcon />
      {COVER_SERIES}
    </div>
    <div style={{background: COLOR.orange, color: CARTOON.ink, fontSize: 44, fontWeight: 800, letterSpacing: '0.06em', padding: '12px 22px', borderRadius: 14, transform: 'rotate(2deg)', boxShadow: '0 8px 0 rgba(0,0,0,0.35)'}}>
      EP. {String(ep).padStart(2, '0')}
    </div>
  </div>
);
const BulbIcon: React.FC = () => (
  <svg viewBox="0 0 40 52" width={34} height={44}>
    <path d="M20 3 C 9 3 4 11 4 18 C 4 26 11 29 12 36 L 28 36 C 29 29 36 26 36 18 C 36 11 31 3 20 3 Z" fill={COLOR.paper} />
    <path d="M14 10 L 19 18 L 15 22 L 21 30" stroke={CARTOON.ink} strokeWidth={3} fill="none" strokeLinejoin="round" />
    <rect x="12" y="39" width="16" height="9" rx="2" fill={COLOR.orange} />
  </svg>
);

/** Hook text: huge, white, thick ink outline, one word in orange. */
export const HookText: React.FC<{lines: string[]; hot: string; top: number; size?: number}> = ({lines, hot, top, size = 134}) => (
  <div style={{position: 'absolute', top, left: 40, right: 140, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 0.98, letterSpacing: '-0.01em', textTransform: 'uppercase'}}>
    {lines.map((l, i) => (
      <div key={i} style={{transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)`}}>
        {l.split(' ').map((w, j) => (
          <span key={j} style={{color: w.includes(hot) ? COLOR.orange : COLOR.paper, WebkitTextStroke: `${size * 0.11}px ${CARTOON.ink}`, paintOrder: 'stroke fill', textShadow: `0 ${size * 0.07}px 0 ${CARTOON.ink}`}}>
            {w}{j < l.split(' ').length - 1 ? ' ' : ''}
          </span>
        ))}
      </div>
    ))}
  </div>
);

/** Cartoon shock: sweat drops and tremble strokes around a head (centre x, head-top y). */
export const ShockMarks: React.FC<{x: number; y: number}> = ({x, y}) => (
  <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
    {[[-200, 40, -30], [-225, 120, -12], [200, 40, 30], [225, 120, 12]].map(([dx, dy, r], i) => (
      <path key={i} d={`M ${x + dx} ${y + dy} l ${dx > 0 ? 34 : -34} -30`} stroke={CARTOON.ink} strokeWidth={9} strokeLinecap="round" transform={`rotate(${r} ${x + dx} ${y + dy})`} />
    ))}
    {[[175, 170, 1], [-180, 210, 0.8]].map(([dx, dy, k], i) => (
      <path key={i} d={`M ${x + dx} ${y + dy} q ${-16 * k} ${30 * k} 0 ${46 * k} q ${16 * k} ${-16 * k} 0 ${-46 * k} Z`} fill="#BFE6FF" stroke={CARTOON.ink} strokeWidth={5} />
    ))}
  </svg>
);

// ── Ep. 01 (internal Ep03 "Road Rash"): the RV job ─────────────────────────────────────────

/** Two-shot scale (Ep03's whisper shot): heads ~300 px wide. Both stand on one floor, so Nole reads taller. */
const S = 0.8;
const NOLE_X = 405, MICKY_X = 835;
const FLOOR = floorFor(NOLE, 740, S);
/** The bulb, mid-shatter, falling in front of Micky. */
const BULB = {x: 815, y: 1440};

const MICKY_KEYS = still({
  ...POSES.idle,
  lean: -4, head: 6, headY: -6,
  armL: {a: 165, e: 12, hand: 'open'}, armR: {a: 165, e: 12, hand: 'open'}, // both hands straight up: it's gone
  eyes: 'wide', brow: 1, browTilt: 0.9, look: [-0.1, 0.95], mood: -1,
});
const NOLE_KEYS = still({
  ...POSES.idle,
  armL: {a: 18, e: 140, hand: 'grip'}, armR: {a: -20, e: -80, hand: 'mitt'}, // the unit up beside his head
  head: 4, brow: 0.5, browTilt: -0.1, look: [0.7, 0], eyes: 'open', mood: 0.95, wink: 1,
});
/** Cheated up 1.35× for the cover so the real unit reads at thumbnail size. */
const UNIT_PROP: HeldProp = {src: UNIT.src, w: UNIT.w * 1.15, h: UNIT.h * 1.15, grip: UNIT.grip, upright: true};

export const CoverEp01: React.FC = () => (
  <AbsoluteFill style={{background: CARTOON.set}}>
    <CoverPlate set="campsite" z={1.15} fx={560} fy={1000} />
    <Burst x={BULB.x} y={BULB.y - 60} r={760} color="rgba(245,148,34,0.40)" />
    <Burst x={BULB.x} y={BULB.y - 60} r={430} color="rgba(255,255,255,0.28)" rays={16} />
    {/* cool glow behind the Canopus unit (Nole's side) vs Micky's warm burst */}
    <div style={{position: 'absolute', left: 0, top: 640, width: 600, height: 600, borderRadius: '50%', background: `radial-gradient(circle, ${COLOR.beam}AA 0%, ${COLOR.beam}00 68%)`}} />
    <Puppet c={NOLE} x={NOLE_X} y={FLOOR} scale={S} keys={NOLE_KEYS} talk={() => 0} seed="cover-n" hold={{L: UNIT_PROP}} blinks={[]} />
    <Puppet c={MICKY} x={MICKY_X} y={FLOOR} scale={S} keys={MICKY_KEYS} talk={() => 3} gasp seed="cover-m" blinks={[]} />
    <ShockMarks x={MICKY_X} y={790} />
    <Tube n="bulb-cracked" x={BULB.x} y={BULB.y} w={400} rot={-14} />
    <Beads t={0.9} x={BULB.x + 20} y={BULB.y + 30} scale={2.4} />
    <SeriesLockup ep={1} />
    <HookText lines={['Glass bulbs', 'in an RV?!']} hot="RV" top={448} />
  </AbsoluteFill>
);

// ── Week of 2026-12-09: the shared two-shot (Nole calm, left, unit up; Micky horror, right) ──

const TwoShot: React.FC<{set: string; z: number; fx: number; fy: number; unit: Unit; cheat: number; ep: number; hook: string[]; hot: string; size?: number; gag: {x: number; y: number}; children?: React.ReactNode; over?: React.ReactNode}> = ({set, z, fx, fy, unit, cheat, ep, hook, hot, size, gag, children, over}) => (
  <AbsoluteFill style={{background: CARTOON.set}}>
    <CoverPlate set={set} z={z} fx={fx} fy={fy} />
    <Burst x={gag.x} y={gag.y - 60} r={760} color="rgba(245,148,34,0.40)" />
    <Burst x={gag.x} y={gag.y - 60} r={430} color="rgba(255,255,255,0.28)" rays={16} />
    <div style={{position: 'absolute', left: 0, top: 640, width: 600, height: 600, borderRadius: '50%', background: `radial-gradient(circle, ${COLOR.beam}AA 0%, ${COLOR.beam}00 68%)`}} />
    {children}
    <Puppet c={NOLE} x={NOLE_X} y={FLOOR} scale={S} keys={NOLE_KEYS} talk={() => 0} seed={`cover-n${ep}`} hold={{L: {src: unit.src, w: unit.w * cheat, h: unit.h * cheat, grip: unit.grip, upright: true}}} blinks={[]} />
    <Puppet c={MICKY} x={MICKY_X} y={FLOOR} scale={S} keys={MICKY_KEYS} talk={() => 3} gasp seed={`cover-m${ep}`} blinks={[]} />
    <ShockMarks x={MICKY_X} y={790} />
    {over}
    <SeriesLockup ep={ep} />
    <HookText lines={hook} hot={hot} top={448} size={size} />
  </AbsoluteFill>
);

/** Ep. 04 (internal Ep04 "Well, Well, Well"): the goat sniffing the mercury beads on the pump-house floor. */
export const CoverEp04: React.FC = () => (
  <TwoShot set="pump-house" z={1.15} fx={540} fy={1000} unit={UNIT10} cheat={1.05} ep={4} hook={['Mercury', 'on a farm?!']} hot="MERCURY" size={118} gag={{x: 740, y: 1520}}
    over={<>
      <Img src={staticFile('stickman/props/wk2/goat-sniff.png')} style={{position: 'absolute', left: 150, top: 1440, width: 430}} />
      <Tube n="bulb-cracked" x={760} y={1640} w={360} rot={-6} />
      <Beads t={0.9} x={680} y={1660} scale={2.2} />
    </>} />
);

/** Ep. 05 (internal Ep05 "Ice Cold"): the bulb going into the guests' ice. */
export const CoverEp05: React.FC = () => (
  <TwoShot set="hotel-ice" z={1.15} fx={540} fy={1000} unit={UNIT4} cheat={1.15} ep={5} hook={['Bulb in', 'the ice?!']} hot="ICE" gag={{x: 760, y: 1420}}
    over={<>
      <Tube n="bulb-cracked" x={760} y={1430} w={360} rot={-22} />
      <div style={{position: 'absolute', left: 560, top: 1440, width: 320, height: 320}}><BucketArt ice /></div>
      {[[500, 1640, 14], [900, 1400, -20], [560, 1380, 30]].map(([x, y, r], i) => (
        <div key={i} style={{position: 'absolute', left: x, top: y, width: 70, height: 70, transform: `rotate(${r}deg)`}}><IceArt /></div>
      ))}
    </>} />
);

/** Ep. 07 (internal Ep07 "Fresh Powder"): snow off the roof, the bulb jumps out of Micky's hands. */
export const CoverEp07: React.FC = () => (
  <TwoShot set="lodge-mech" z={1.15} fx={540} fy={1000} unit={UNIT20} cheat={0.95} ep={7} hook={['One bump,', 'bulb gone?!']} hot="BUMP" gag={{x: 830, y: 1100}}
    over={<>
      <Tube n="bulb" x={830} y={790} w={320} rot={18} />
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={1080} height={1920}>
        {[[650, 740], [1000, 740], [660, 860], [1000, 870]].map(([x, y], i) => (
          <path key={i} d={`M ${x} ${y} l ${x < 800 ? -40 : 40} ${-20 + i * 8}`} stroke={CARTOON.ink} strokeWidth={9} strokeLinecap="round" />
        ))}
        {Array.from({length: 26}, (_, i) => <circle key={i} cx={(i * 137) % 1040 + 20} cy={250 + ((i * 263) % 900)} r={6 + (i % 3) * 3} fill="#FFFFFF" opacity={0.85} />)}
      </svg>
    </>} />
);

/** Ep. 06 (internal Ep06 "Bedside Manner"): mercury on the hospital floor. */
export const CoverEp06: React.FC = () => (
  <TwoShot set="hosp-hall" z={1.15} fx={540} fy={1000} unit={UNIT2} cheat={1.2} ep={6} hook={['Mercury in', 'a hospital?!']} hot="HOSPITAL" size={112} gag={{x: 760, y: 1520}}
    over={<>
      <Tube n="bulb-cracked" x={760} y={1600} w={380} rot={-8} />
      <Beads t={0.9} x={700} y={1630} scale={2.3} />
    </>} />
);
