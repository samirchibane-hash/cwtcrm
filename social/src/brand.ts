/**
 * Canopus Water Technologies brand tokens.
 *
 * SOURCE OF TRUTH: the "Brand Kit" frame (node 332:20) in the Canopus Tech Figma file,
 * plus the published posts on the "Banners" page (node 2:1995). Sampled 2026-09-21.
 * The file defines NO Figma variables — colours are raw fills there, so this file is the
 * closest thing the brand has to a token set. If Figma and this file disagree, Figma wins.
 *
 * The four brand-kit swatches are exact. Everything marked "derived" was mixed here to
 * fill a role the brand kit doesn't name, and should be replaced the day it does.
 */

export const COLOR = {
  /** Brand kit swatch 1 — the default ground. Canopus posts are light, never dark. */
  paper: '#FFFFFF',
  /** Brand kit swatch 2 — panel tint, secondary ground, card backs. */
  ice: '#E4F3FC',
  /** Brand kit swatch 3 — accent: model chips, sub-heads, the bottom spec band. */
  orange: '#F59422',
  /** Brand kit swatch 4 — headlines, deep panels, the logo itself. */
  blue: '#1C6698',

  /** derived — deeper blue for panel gradients and the end card. */
  blueDeep: '#134E77',
  /** derived — observed as the top of the pale gradient on published posts. */
  iceDeep: '#C3E5FC',
  /** derived — body copy on light grounds (published posts run near-black). */
  ink: '#1A1A1A',
  /** derived — secondary copy, captions, diagram labels. */
  muted: '#5B6B78',
  /** derived — hairlines and inactive diagram parts. */
  line: '#C9DEEC',
  /** derived — the UV beam as photographed in Canopus product shots (cyan-white, not violet). */
  beam: '#7FD8F5',
} as const;

/**
 * Physical finishes for the 3D compositions — the product as manufactured, not brand
 * swatches. The product values are sampled from public/product/c-uv200p-2gpm.png so the
 * render and the photo read as the same unit. Scene props (cabinet, RO, tubing) stay on the
 * brand palette above; only real hardware gets a finish from here.
 */
export const MATERIAL = {
  /** C-UV200P cap and front cover — the product's own blue, brighter than brand blue. */
  capBlue: '#1A71CA',
  /** Chamber body — white polymer. */
  polymer: '#F2F2EF',
  /** Bracket and trim plates. */
  stainless: '#B9BCC0',
  /** LED heatsink fins. */
  heatsink: '#2E3033',
  /** Push-in fittings. */
  fitting: '#FAFAF8',
  /** Sink basin, faucet — brushed steel, cooler than the bracket so props recede. */
  steel: '#D6DDE3',
  /** Tubing — translucent PE, tinted by what's behind it. */
  tubing: '#F4F8FB',
} as const;

/**
 * Cartoon ink for the Stickman series (2026-12-02): the drawn mouths sit on generated art,
 * so they take the art's own line and mouth colours (sampled from the keyframes), not the
 * brand palette — brand colour stays on the product, the cards and the end card.
 */
export const CARTOON = {
  ink: '#1C1A19',
  mouth: '#6A1E22',
  tongue: '#E07A72',
  /** Ground under the plates while art decodes — the sets' wall beige. */
  set: '#E9DCC2',
  /** Fountain soda (Stickman Ep02's drawn stream, which switches with the LED) and its foam. */
  cola: '#4A2312',
  foam: '#F3E6CF',
} as const;

export const GRADIENT = {
  /** The published-post ground: pale blue, deeper at the top. */
  ground: `linear-gradient(180deg, ${COLOR.iceDeep} 0%, ${COLOR.ice} 45%, ${COLOR.paper} 100%)`,
  /** For frames that sit on the deep blue instead. */
  groundDeep: `linear-gradient(160deg, ${COLOR.blue} 0%, ${COLOR.blueDeep} 100%)`,
  beamGlow: `radial-gradient(closest-side, ${COLOR.beam}E6 0%, ${COLOR.beam}40 55%, transparent 100%)`,
  /** Bleed mask so a shot clipped by a story frame reads as a bleed, not a crop. */
  bottomFade: 'linear-gradient(to bottom, black 88%, transparent 100%)',
} as const;

/** Published posts use generous, near-pill radii on cards. */
export const RADIUS = {sm: 12, md: 22, lg: 40, pill: 999} as const;

/** 1080-space layout template. Acts mirror; the gutter never changes. */
export const LAYOUT = {
  canvas: 1080,
  gutter: 90,
  /** Safe inset for Story furniture — IG's UI eats ~250px top and ~320px bottom. */
  storySafeTop: 260,
  storySafeBottom: 330,
  columnWidth: 600,
} as const;

/**
 * Type scale. The brand kit specifies Aeonik (Bold | Medium | Regular | Light); see
 * fonts.ts for what is actually loaded and how to swap the real thing in.
 *
 * Published headlines mix weights in one line — "Innovative **UV Water Sterilization**
 * For Pure, Safe Water" — so `headline` is the regular and `headlineHeavy` the emphasis.
 */
export const TYPE = {
  eyebrow: {fontSize: 27, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase'},
  headline: {fontSize: 76, fontWeight: 500, lineHeight: 1.08, letterSpacing: '-0.015em'},
  headlineHeavy: {fontSize: 76, fontWeight: 800, lineHeight: 1.08, letterSpacing: '-0.015em'},
  headlineSm: {fontSize: 56, fontWeight: 700, lineHeight: 1.1, letterSpacing: '-0.015em'},
  sub: {fontSize: 30, fontWeight: 400, lineHeight: 1.4},
  spec: {fontSize: 42, fontWeight: 700, letterSpacing: '-0.01em'},
  label: {fontSize: 22, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase'},
  cta: {fontSize: 32, fontWeight: 700},
} as const;

export const FPS = 30;
