/**
 * Souheil personal-brand video themes. Deliberately NOT Canopus: this is the author's own
 * channel, and the only anchor is the book cover of "Too Big to Innovate" — cream ground,
 * mustard accent, charcoal type, sage skyline. Paper City wears that palette openly; Ink &
 * Marker borrows only the mustard, as a highlighter.
 *
 * Everything a frame needs to look like its theme comes from here. Components never
 * hardcode a colour, font or entrance.
 */
import {loadFont as loadBebas} from '@remotion/google-fonts/BebasNeue';
import {loadFont as loadJost} from '@remotion/google-fonts/Jost';
import {loadFont as loadCaveat} from '@remotion/google-fonts/CaveatBrush';
import {loadFont as loadInter} from '@remotion/google-fonts/Inter';

const bebas = loadBebas('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
const jost = loadJost('normal', {weights: ['500', '700', '800'], subsets: ['latin']}).fontFamily;
const caveat = loadCaveat('normal', {weights: ['400'], subsets: ['latin']}).fontFamily;
const inter = loadInter('normal', {weights: ['600', '800'], subsets: ['latin']}).fontFamily;

export type ThemeKey = 'paper' | 'ink';

export type Theme = {
  key: ThemeKey;
  label: string;
  /** Full-screen ground for statements and the end card. */
  ground: string;
  /** Type on the ground. */
  ink: string;
  /** The one "look here" colour: active caption word, key word in a statement. */
  accent: string;
  /** Text that sits ON the accent. */
  onAccent: string;
  /** Secondary ground tone (paper: sage skyline; ink: graphite). */
  second: string;
  display: string;
  displayWeight: number;
  /** Display type is all-caps condensed (paper) or hand-lettered mixed case (ink). */
  displayCase: 'upper' | 'none';
  /** Display size multiplier — Caveat Brush runs small for its em. */
  displayScale: number;
  body: string;
  /** Caption face/weight. Captions are always a clean sans; legibility beats theme. */
  caption: string;
  captionWeight: number;
  /** How the active caption word is marked. */
  captionMark: 'colour' | 'highlighter';
  /** How illustrated panels arrive. */
  entrance: 'paper' | 'draw';
  /** Sticker treatment: cut-out with a paper edge, or a sketch card on the page. */
  sticker: 'cutout' | 'card';
};

export const THEMES: Record<ThemeKey, Theme> = {
  paper: {
    key: 'paper',
    label: 'Paper City',
    ground: '#F6EED6',
    ink: '#2B2A27',
    accent: '#F2AE16',
    onAccent: '#2B2A27',
    second: '#8FA69E',
    display: bebas,
    displayWeight: 400,
    displayCase: 'upper',
    displayScale: 1,
    body: jost,
    caption: jost,
    captionWeight: 800,
    captionMark: 'colour',
    entrance: 'paper',
    sticker: 'cutout',
  },
  ink: {
    key: 'ink',
    label: 'Ink & Marker',
    ground: '#FBFAF5',
    ink: '#151515',
    accent: '#FFD23F',
    onAccent: '#151515',
    second: '#5A5A55',
    display: caveat,
    displayWeight: 400,
    displayCase: 'none',
    displayScale: 1.12,
    body: inter,
    caption: inter,
    captionWeight: 800,
    captionMark: 'highlighter',
    entrance: 'draw',
    sticker: 'card',
  },
};

/** Paper grain / page tooth, as an inline SVG noise tile. Subtle by design (opacity ~0.08). */
export const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>",
)}")`;
