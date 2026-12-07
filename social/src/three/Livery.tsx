import React, {createContext, useContext} from 'react';
import {COLOR, MATERIAL} from '../brand';

/**
 * What a unit wears: the housing colour and the front sticker. Geometry never changes —
 * a private-label render is the same CAD in someone else's paint and decal.
 *
 *   cap        cover/cap paint
 *   sticker    decal art, its aspect (w:h), the card colour behind it, and how much of
 *              the card height the art may take (art that carries its own margin → 1)
 *   neutral    light the studio white instead of ice-blue, so a non-blue housing keeps
 *              its true colour
 *   knob       thumb-screw colour (default: black, like the heatsink)
 *   mark       the partner's logo for the frame, when the sticker isn't a plain logo
 */
export type Livery = {
  cap: string;
  /** The partner's brand colour as specified, for flat 2D frame elements (cap is pre-compensated for tone mapping). */
  accent?: string;
  /**
   * `url` may hold `{model}` for a per-model label (e.g. one printed with the model number).
   * `panel`: the art IS the label (own shape, own ground) and spans the unit's sloped top
   * cover edge to edge, as production does — not a small sticker on the label plate.
   */
  sticker: {url: string; aspect: number; card: string; fill: number; panel?: boolean};
  neutral?: boolean;
  knob?: string;
  mark?: {url: string; aspect: number};
};

/** The sticker art for one model (lineup id, or 'c-uv200p-2gpm'). */
export const stickerUrl = (sticker: Livery['sticker'], model: string) => sticker.url.replace('{model}', model);

export const CANOPUS: Livery = {
  cap: MATERIAL.capBlue,
  sticker: {url: 'brand/canopus-lockup.png', aspect: 3.319, card: COLOR.paper, fill: 0.82},
};

/**
 * Parker Hannifin private-label proposal (Samir, 2026-10-09): Parker yellow #FEB91C and
 * the Parker logo. The logo file ships on its own near-black ground (#231F20, sampled),
 * so the card matches it and the art may fill it edge to edge.
 *
 * `cap` is NOT #FEB91C on purpose: the paint goes through ACES tone mapping, which lifts
 * and lemons a gold. #FEB91C itself rendered #E8C64D; #FF9C00 renders lit faces at about
 * #ECB236, the closest match to Parker gold (measured on Parker-Lineup-All).
 */
export const PARKER: Livery = {
  cap: '#FF9C00',
  accent: '#FEB91C',
  sticker: {url: 'brand/parker-logo.png', aspect: 180 / 66, card: '#231F20', fill: 1},
  neutral: true,
};

/**
 * US Water Systems private label (Samir, 2026-10-27), from their PulsarLED C-UV200P photos:
 * black powder-coat housing, silver thumb screws, and the full-width red/navy PulsarLED
 * label across the sloped top cover. The label is the photographed one flattened, with
 * "Model No" re-set per model (public/brand/usws-label-<model>.png); the frame mark is the
 * US Water lockup cut from that same label (no separate logo file supplied).
 */
export const US_WATER: Livery = {
  cap: '#1C1D20',
  accent: '#E53937', // label red
  sticker: {url: 'brand/usws-label-{model}.png', aspect: 4, card: '#303B5A', fill: 1, panel: true},
  neutral: true,
  knob: MATERIAL.stainless,
  mark: {url: 'brand/usws-logo.png', aspect: 976 / 240},
};

export const LIVERIES = {canopus: CANOPUS, parker: PARKER, uswater: US_WATER} as const;
export type LiveryId = keyof typeof LIVERIES;

const LiveryContext = createContext<Livery>(CANOPUS);
export const LiveryProvider: React.FC<{livery: Livery; children: React.ReactNode}> = ({livery, children}) => (
  <LiveryContext.Provider value={livery}>{children}</LiveryContext.Provider>
);
export const useLivery = () => useContext(LiveryContext);
