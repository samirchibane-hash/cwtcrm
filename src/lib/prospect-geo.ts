import type { Prospect } from '@/data/prospects';

/**
 * Where a pipeline company sits on the map, and how sure we are.
 *
 *  - address: a street-level fix (Google Maps link coordinates or a geocoded street address)
 *  - city:    the city / ZIP centroid (no street on file, or the street didn't resolve)
 *  - state:   the state/province centroid — a rough placement, drawn as a hollow pin
 */
export type GeoPrecision = 'address' | 'city' | 'state';

export interface GeoPoint {
  lat: number;
  lng: number;
  precision: GeoPrecision;
}

export const PRECISION_LABEL: Record<GeoPrecision, string> = {
  address: 'Street address',
  city: 'City / ZIP area',
  state: 'State only — approximate',
};

// ---------------------------------------------------------------------------
// State / province centroids (geographic centre, good enough for a fallback pin)
// ---------------------------------------------------------------------------

const US_STATES: Record<string, [string, number, number]> = {
  AL: ['Alabama', 32.79, -86.83], AK: ['Alaska', 64.73, -152.47], AZ: ['Arizona', 34.29, -111.66],
  AR: ['Arkansas', 34.9, -92.44], CA: ['California', 37.18, -119.47], CO: ['Colorado', 38.99, -105.55],
  CT: ['Connecticut', 41.62, -72.73], DE: ['Delaware', 38.99, -75.51], DC: ['District of Columbia', 38.91, -77.01],
  FL: ['Florida', 28.63, -82.45], GA: ['Georgia', 32.64, -83.44], HI: ['Hawaii', 20.29, -156.37],
  ID: ['Idaho', 44.35, -114.61], IL: ['Illinois', 40.04, -89.2], IN: ['Indiana', 39.89, -86.28],
  IA: ['Iowa', 42.08, -93.5], KS: ['Kansas', 38.49, -98.38], KY: ['Kentucky', 37.53, -85.3],
  LA: ['Louisiana', 31.07, -92.0], ME: ['Maine', 45.37, -69.24], MD: ['Maryland', 39.06, -76.8],
  MA: ['Massachusetts', 42.26, -71.81], MI: ['Michigan', 44.35, -85.41], MN: ['Minnesota', 46.28, -94.31],
  MS: ['Mississippi', 32.74, -89.67], MO: ['Missouri', 38.36, -92.46], MT: ['Montana', 47.05, -109.63],
  NE: ['Nebraska', 41.54, -99.8], NV: ['Nevada', 39.33, -116.63], NH: ['New Hampshire', 43.68, -71.58],
  NJ: ['New Jersey', 40.19, -74.67], NM: ['New Mexico', 34.41, -106.11], NY: ['New York', 42.95, -75.53],
  NC: ['North Carolina', 35.56, -79.39], ND: ['North Dakota', 47.45, -100.47], OH: ['Ohio', 40.29, -82.79],
  OK: ['Oklahoma', 35.59, -97.49], OR: ['Oregon', 43.93, -120.56], PA: ['Pennsylvania', 40.88, -77.8],
  RI: ['Rhode Island', 41.68, -71.56], SC: ['South Carolina', 33.92, -80.9], SD: ['South Dakota', 44.44, -100.23],
  TN: ['Tennessee', 35.86, -86.35], TX: ['Texas', 31.48, -99.33], UT: ['Utah', 39.31, -111.67],
  VT: ['Vermont', 44.07, -72.67], VA: ['Virginia', 37.52, -78.85], WA: ['Washington', 47.38, -120.45],
  WV: ['West Virginia', 38.64, -80.62], WI: ['Wisconsin', 44.62, -89.99], WY: ['Wyoming', 43.0, -107.55],
  PR: ['Puerto Rico', 18.22, -66.43],
};

const CA_PROVINCES: Record<string, [string, number, number]> = {
  AB: ['Alberta', 53.93, -116.58], BC: ['British Columbia', 53.73, -127.65], MB: ['Manitoba', 53.76, -98.81],
  NB: ['New Brunswick', 46.5, -66.16], NL: ['Newfoundland and Labrador', 53.14, -57.66],
  NS: ['Nova Scotia', 44.68, -63.74], ON: ['Ontario', 50.0, -85.0], PE: ['Prince Edward Island', 46.51, -63.42],
  QC: ['Quebec', 52.94, -73.55], SK: ['Saskatchewan', 52.94, -106.45],
};

const NAME_TO_REGION = new Map<string, { code: string; country: 'us' | 'ca' }>();
for (const [code, [name]] of Object.entries(US_STATES)) {
  NAME_TO_REGION.set(code.toLowerCase(), { code, country: 'us' });
  NAME_TO_REGION.set(name.toLowerCase(), { code, country: 'us' });
}
for (const [code, [name]] of Object.entries(CA_PROVINCES)) {
  // US codes win on the (non-existent today) chance of a clash
  if (!NAME_TO_REGION.has(code.toLowerCase())) NAME_TO_REGION.set(code.toLowerCase(), { code, country: 'ca' });
  NAME_TO_REGION.set(name.toLowerCase(), { code, country: 'ca' });
}

/** "tx", "Texas", " TX " -> { code: 'TX', country: 'us' }. Unknown -> null. */
export const normalizeRegion = (state?: string | null) => {
  if (!state) return null;
  return NAME_TO_REGION.get(state.trim().toLowerCase().replace(/\.$/, '')) ?? null;
};

export const regionCentroid = (state?: string | null): { lat: number; lng: number } | null => {
  const region = normalizeRegion(state);
  if (!region) return null;
  const [, lat, lng] = (region.country === 'us' ? US_STATES : CA_PROVINCES)[region.code];
  return { lat, lng };
};

// ---------------------------------------------------------------------------
// Google Maps links often already carry the coordinates
// ---------------------------------------------------------------------------

const valid = (lat: number, lng: number) =>
  Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 && !(lat === 0 && lng === 0);

export const parseGoogleMapsCoords = (url?: string | null): { lat: number; lng: number } | null => {
  if (!url) return null;
  let decoded = url;
  try { decoded = decodeURIComponent(url); } catch { /* keep raw */ }
  // Place pin (most precise): ...!3d40.7128!4d-74.0060
  const pin = decoded.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/);
  // Explicit query/ll/center params: ?q=40.71,-74.00
  const param = decoded.match(/[?&](?:q|ll|query|center|destination)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)(?:&|$)/);
  // Viewport centre: /@40.7128,-74.0060,15z
  const at = decoded.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  for (const m of [pin, param, at]) {
    if (!m) continue;
    const lat = parseFloat(m[1]);
    const lng = parseFloat(m[2]);
    if (valid(lat, lng)) return { lat, lng };
  }
  return null;
};

// ---------------------------------------------------------------------------
// Geocoding queries
// ---------------------------------------------------------------------------

const clean = (s?: string | null) => (s ?? '').trim().replace(/\s+/g, ' ');

/** Fingerprint of the address fields. Stored next to saved coordinates so edits invalidate them. */
export const addressKey = (p: Pick<Prospect, 'street' | 'city' | 'state' | 'zip' | 'country'>) =>
  [p.street, p.city, p.state, p.zip, p.country].map(v => clean(v).toLowerCase()).join('|');

export interface GeocodeQuery {
  /** Cache key; companies in the same city share one lookup. */
  key: string;
  params: Record<string, string>;
  precision: Exclude<GeoPrecision, 'state'>;
}

/**
 * The lookups to try, most precise first. Empty when there's nothing better than the
 * state centroid to look up (no city and no ZIP).
 */
export const geocodeQueries = (p: Pick<Prospect, 'street' | 'city' | 'state' | 'zip' | 'country'>): GeocodeQuery[] => {
  const street = clean(p.street);
  const city = clean(p.city);
  const zip = clean(p.zip);
  const region = normalizeRegion(p.state);
  const state = region?.code ?? clean(p.state);
  const country = region?.country ?? (clean(p.country) || 'us');
  if (!city && !zip) return [];

  const area: Record<string, string> = { country };
  if (city) area.city = city;
  if (state) area.state = state;
  if (zip) area.postalcode = zip;

  const queries: GeocodeQuery[] = [];
  if (street) {
    const params = { street, ...area };
    queries.push({ key: `a:${JSON.stringify(params).toLowerCase()}`, params, precision: 'address' });
  }
  queries.push({ key: `c:${JSON.stringify(area).toLowerCase()}`, params: area, precision: 'city' });
  // A ZIP that disagrees with the city can sink the combined query; try the city alone too.
  if (city && zip) {
    const cityOnly = { ...area };
    delete cityOnly.postalcode;
    queries.push({ key: `c:${JSON.stringify(cityOnly).toLowerCase()}`, params: cityOnly, precision: 'city' });
  }
  return queries;
};

// ---------------------------------------------------------------------------
// Resolution
// ---------------------------------------------------------------------------

/** A fix saved to `prospect_geocodes`, shared by everyone on the team. */
export interface SavedGeocode {
  lat: number;
  lng: number;
  precision: GeoPrecision;
  /** addressKey() at the time of the lookup; a different key means the address was edited. */
  addressKey: string;
}

/** Geocode results by query key. `null` = looked up, nothing found. */
export type GeocodeCache = Record<string, { lat: number; lng: number } | null>;

/** Deterministic 0..1 values from an id, so a pin doesn't hop around between renders. */
const hash01 = (id: string, salt: number) => {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return ((h >>> 0) % 100000) / 100000;
};

/**
 * Spread pins that share a centroid (same city, same state) so the cluster can open
 * them up at street zoom instead of stacking them on one pixel.
 */
const JITTER_DEG: Record<GeoPrecision, number> = { address: 0, city: 0.012, state: 0.6 };
const jitter = (id: string, pt: { lat: number; lng: number }, precision: GeoPrecision): GeoPoint => {
  const r = JITTER_DEG[precision] * Math.sqrt(hash01(id, 1));
  const a = 2 * Math.PI * hash01(id, 2);
  return { lat: pt.lat + r * Math.sin(a), lng: pt.lng + r * Math.cos(a), precision };
};

export type ResolvedLocation =
  | { status: 'located'; point: GeoPoint }
  /** A better fix may arrive once the geocoder gets to it; `point` is the interim placement. */
  | { status: 'pending'; point: GeoPoint | null; queries: GeocodeQuery[] }
  | { status: 'unmappable' };

/**
 * Best known location for a company, in order:
 * saved coordinates (if the address hasn't changed since) → Google Maps link →
 * geocode cache → state centroid while/if lookups fail.
 */
export const resolveProspectLocation = (p: Prospect, cache: GeocodeCache, saved?: SavedGeocode | null): ResolvedLocation => {
  if (saved && saved.addressKey === addressKey(p) && valid(saved.lat, saved.lng)) {
    return { status: 'located', point: jitter(p.id, saved, saved.precision) };
  }

  const fromLink = parseGoogleMapsCoords(p.googleMapsUrl);
  if (fromLink) return { status: 'located', point: { ...fromLink, precision: 'address' } };

  const queries = geocodeQueries(p);
  const centroid = regionCentroid(p.state);
  const fallback = centroid ? jitter(p.id, centroid, 'state') : null;

  for (let i = 0; i < queries.length; i++) {
    const q = queries[i];
    if (!(q.key in cache)) {
      return { status: 'pending', point: fallback, queries: queries.slice(i) };
    }
    const hit = cache[q.key];
    if (hit) return { status: 'located', point: jitter(p.id, hit, q.precision) };
  }

  return fallback ? { status: 'located', point: fallback } : { status: 'unmappable' };
};

/**
 * The un-jittered fix the lookups produced, ready to save for the team.
 * 'pending' while a lookup is still outstanding; null when there's nothing to save
 * (no city/ZIP, so nothing was looked up).
 */
export const cachedFix = (p: Prospect, cache: GeocodeCache): SavedGeocode | 'pending' | null => {
  const queries = geocodeQueries(p);
  if (queries.length === 0) return null;
  for (const q of queries) {
    if (!(q.key in cache)) return 'pending';
    const hit = cache[q.key];
    if (hit) return { ...hit, precision: q.precision, addressKey: addressKey(p) };
  }
  const centroid = regionCentroid(p.state);
  return centroid ? { ...centroid, precision: 'state', addressKey: addressKey(p) } : null;
};
