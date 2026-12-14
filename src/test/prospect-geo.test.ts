import { describe, it, expect } from 'vitest';
import type { Prospect } from '@/data/prospects';
import {
  addressKey,
  cachedFix,
  geocodeQueries,
  normalizeRegion,
  parseGoogleMapsCoords,
  regionCentroid,
  resolveProspectLocation,
} from '@/lib/prospect-geo';

const company = (over: Partial<Prospect> = {}): Prospect => ({
  id: 'p1',
  companyName: 'Acme Water',
  contacts: [],
  state: '',
  type: '',
  marketType: '',
  stage: '',
  lastContact: '',
  engagementNotes: '',
  linkedIn: '',
  engagements: [],
  ...over,
});

describe('normalizeRegion', () => {
  it('accepts codes and full names, any case', () => {
    expect(normalizeRegion('tx')).toEqual({ code: 'TX', country: 'us' });
    expect(normalizeRegion(' New York ')).toEqual({ code: 'NY', country: 'us' });
    expect(normalizeRegion('Ontario')).toEqual({ code: 'ON', country: 'ca' });
    expect(normalizeRegion('Narnia')).toBeNull();
    expect(normalizeRegion('')).toBeNull();
  });

  it('has a centroid for every recognised region', () => {
    expect(regionCentroid('CA')).toMatchObject({ lat: expect.any(Number), lng: expect.any(Number) });
  });
});

describe('parseGoogleMapsCoords', () => {
  it('prefers the place pin over the viewport centre', () => {
    const url = 'https://www.google.com/maps/place/Acme/@40.1,-74.1,15z/data=!3m1!4b1!4m6!3m5!1s0x0:0x0!8m2!3d40.7128!4d-74.006';
    expect(parseGoogleMapsCoords(url)).toEqual({ lat: 40.7128, lng: -74.006 });
  });

  it('reads @lat,lng and ?q=lat,lng links', () => {
    expect(parseGoogleMapsCoords('https://www.google.com/maps/@29.76,-95.36,12z')).toEqual({ lat: 29.76, lng: -95.36 });
    expect(parseGoogleMapsCoords('https://maps.google.com/?q=33.45,-112.07')).toEqual({ lat: 33.45, lng: -112.07 });
  });

  it('ignores search links without coordinates and nonsense values', () => {
    expect(parseGoogleMapsCoords('https://www.google.com/maps/search/?api=1&query=Acme&query_place_id=ChIJ123')).toBeNull();
    expect(parseGoogleMapsCoords('https://www.google.com/maps/@0,0,3z')).toBeNull();
    expect(parseGoogleMapsCoords('https://www.google.com/maps/@123,-500,3z')).toBeNull();
    expect(parseGoogleMapsCoords(undefined)).toBeNull();
  });
});

describe('geocodeQueries', () => {
  it('tries the street first, then the city', () => {
    const qs = geocodeQueries(company({ street: '1 Main St', city: 'Austin', state: 'Texas' }));
    expect(qs.map(q => q.precision)).toEqual(['address', 'city']);
    expect(qs[0].params).toEqual({ street: '1 Main St', city: 'Austin', state: 'TX', country: 'us' });
  });

  it('falls back to the city alone when a ZIP is also on file', () => {
    const qs = geocodeQueries(company({ city: 'Austin', state: 'TX', zip: '78701' }));
    expect(qs).toHaveLength(2);
    expect(qs[1].params).not.toHaveProperty('postalcode');
  });

  it('has nothing to look up without a city or ZIP', () => {
    expect(geocodeQueries(company({ street: '1 Main St', state: 'TX' }))).toEqual([]);
  });

  it('shares a cache key between companies in the same city', () => {
    const a = geocodeQueries(company({ id: 'a', city: 'Austin', state: 'TX' }));
    const b = geocodeQueries(company({ id: 'b', city: 'austin', state: 'Texas' }));
    expect(a[0].key).toBe(b[0].key);
  });
});

describe('resolveProspectLocation', () => {
  it('uses a saved fix while the address is unchanged', () => {
    const p = company({ street: '1 Main St', city: 'Austin', state: 'TX' });
    const saved = { lat: 30.27, lng: -97.74, precision: 'address' as const, addressKey: addressKey(p) };
    expect(resolveProspectLocation(p, {}, saved)).toEqual({ status: 'located', point: { lat: 30.27, lng: -97.74, precision: 'address' } });
  });

  it('ignores a saved fix once the address is edited', () => {
    const p = company({ street: '9 New Rd', city: 'Dallas', state: 'TX' });
    const stale = { lat: 30.27, lng: -97.74, precision: 'address' as const, addressKey: 'old|austin|tx||' };
    expect(resolveProspectLocation(p, {}, stale).status).toBe('pending');
  });

  it('uses Google Maps link coordinates without a lookup', () => {
    const p = company({ city: 'Austin', state: 'TX', googleMapsUrl: 'https://www.google.com/maps/@30.1,-97.1,14z' });
    expect(resolveProspectLocation(p, {})).toEqual({ status: 'located', point: { lat: 30.1, lng: -97.1, precision: 'address' } });
  });

  it('shows the state centroid while a lookup is pending', () => {
    const r = resolveProspectLocation(company({ city: 'Austin', state: 'TX' }), {});
    expect(r.status).toBe('pending');
    if (r.status === 'pending') {
      expect(r.point?.precision).toBe('state');
      expect(r.queries[0].precision).toBe('city');
    }
  });

  it('steps down to the city when the street lookup misses', () => {
    const p = company({ street: '1 Nowhere Ln', city: 'Austin', state: 'TX' });
    const [street, city] = geocodeQueries(p);
    const r = resolveProspectLocation(p, { [street.key]: null, [city.key]: { lat: 30.27, lng: -97.74 } });
    expect(r.status).toBe('located');
    if (r.status === 'located') {
      expect(r.point.precision).toBe('city');
      // Spread slightly so same-city dealers don't stack, but stays in town.
      expect(Math.abs(r.point.lat - 30.27)).toBeLessThan(0.02);
    }
  });

  it('places state-only companies approximately, and the same way every time', () => {
    const p = company({ state: 'TX' });
    const a = resolveProspectLocation(p, {});
    const b = resolveProspectLocation(p, {});
    expect(a).toEqual(b);
    expect(a.status === 'located' && a.point.precision).toBe('state');
  });

  it('reports companies with no usable location', () => {
    expect(resolveProspectLocation(company(), {})).toEqual({ status: 'unmappable' });
    expect(resolveProspectLocation(company({ state: 'Unknown' }), {})).toEqual({ status: 'unmappable' });
  });
});

describe('cachedFix', () => {
  it('returns the un-jittered fix to save for the team', () => {
    const p = company({ city: 'Austin', state: 'TX' });
    const [q] = geocodeQueries(p);
    expect(cachedFix(p, { [q.key]: { lat: 30.27, lng: -97.74 } })).toEqual({
      lat: 30.27, lng: -97.74, precision: 'city', addressKey: addressKey(p),
    });
  });

  it('saves the state centroid when every lookup missed, so nobody repeats them', () => {
    const p = company({ city: 'Atlantis', state: 'FL' });
    const cache = Object.fromEntries(geocodeQueries(p).map(q => [q.key, null]));
    expect(cachedFix(p, cache)).toMatchObject({ precision: 'state' });
  });

  it('is pending until the lookups run, and empty when there is nothing to look up', () => {
    expect(cachedFix(company({ city: 'Austin', state: 'TX' }), {})).toBe('pending');
    expect(cachedFix(company({ state: 'TX' }), {})).toBeNull();
  });
});
