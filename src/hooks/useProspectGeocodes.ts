import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { Prospect } from '@/data/prospects';
import {
  cachedFix,
  resolveProspectLocation,
  type GeocodeCache,
  type GeocodeQuery,
  type GeoPoint,
  type GeoPrecision,
  type SavedGeocode,
} from '@/lib/prospect-geo';

const CACHE_KEY = 'cwt.geocodeCache.v1';
// Nominatim's usage policy: at most one request per second.
const REQUEST_GAP_MS = 1100;
const MAX_CONSECUTIVE_FAILURES = 3;

const readCache = (): GeocodeCache => {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}') as GeocodeCache;
  } catch {
    return {};
  }
};

const writeCache = (cache: GeocodeCache) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Storage full or blocked: the in-memory cache still works for this session.
  }
};

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>(resolve => {
    const t = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => { clearTimeout(t); resolve(); }, { once: true });
  });

/** One structured lookup. Returns null for "no match"; throws on network/service errors. */
const lookup = async (q: GeocodeQuery, signal: AbortSignal) => {
  const params = new URLSearchParams({ format: 'jsonv2', limit: '1', ...q.params });
  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    signal,
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`Geocoder responded ${res.status}`);
  const rows = (await res.json()) as { lat: string; lon: string }[];
  if (!rows.length) return null;
  const lat = parseFloat(rows[0].lat);
  const lng = parseFloat(rows[0].lon);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
};

export interface MappedProspect {
  prospect: Prospect;
  point: GeoPoint;
}

export interface ProspectGeocodes {
  /** Saved team geocodes are still loading — hold the map so pins don't jump. */
  isLoading: boolean;
  mapped: MappedProspect[];
  /** No state, city or ZIP we can place. */
  unmappable: Prospect[];
  /** Companies still waiting on a lookup (they show at their state centroid meanwhile). */
  pendingCount: number;
  /** The lookup service stopped answering; remaining pins stay approximate. */
  lookupFailed: boolean;
  retry: () => void;
}

/**
 * Locations for the companies passed in (the Pipeline's filtered list).
 * Saved coordinates come from `prospect_geocodes`; anything missing is looked up in the
 * background and written back so the next person (and the next visit) gets it instantly.
 */
export const useProspectGeocodes = (prospects: Prospect[]): ProspectGeocodes => {
  const [saved, setSaved] = useState<Map<string, SavedGeocode>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [cache, setCache] = useState<GeocodeCache>(readCache);
  const [lookupFailed, setLookupFailed] = useState(false);
  const [runId, setRunId] = useState(0);

  const cacheRef = useRef(cache);
  const persistEnabled = useRef(true);

  // Team-wide saved geocodes. If the table isn't there yet, carry on with lookups only.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const next = new Map<string, SavedGeocode>();
      try {
        for (let from = 0; ; from += 1000) {
          const { data, error } = await supabase
            .from('prospect_geocodes')
            .select('prospect_id, latitude, longitude, precision, address_key')
            .range(from, from + 999);
          if (error) { persistEnabled.current = false; break; }
          for (const row of data ?? []) {
            next.set(row.prospect_id, {
              lat: row.latitude,
              lng: row.longitude,
              precision: row.precision as GeoPrecision,
              addressKey: row.address_key,
            });
          }
          if (!data || data.length < 1000) break;
        }
      } catch {
        persistEnabled.current = false;
      }
      if (!cancelled) { setSaved(next); setIsLoading(false); }
    })();
    return () => { cancelled = true; };
  }, []);

  const resolved = useMemo(
    () => prospects.map(p => ({ prospect: p, location: resolveProspectLocation(p, cache, saved.get(p.id)) })),
    [prospects, cache, saved],
  );

  const { mapped, unmappable, queue, pendingCount } = useMemo(() => {
    const mapped: MappedProspect[] = [];
    const unmappable: Prospect[] = [];
    // Unique outstanding lookups, busiest first: one city lookup can place many dealers.
    const demand = new Map<string, { query: GeocodeQuery; count: number }>();
    let pendingCount = 0;
    for (const { prospect, location } of resolved) {
      if (location.status === 'located') mapped.push({ prospect, point: location.point });
      else if (location.status === 'unmappable') unmappable.push(prospect);
      else {
        pendingCount++;
        if (location.point) mapped.push({ prospect, point: location.point });
        const q = location.queries[0];
        const entry = demand.get(q.key);
        if (entry) entry.count++;
        else demand.set(q.key, { query: q, count: 1 });
      }
    }
    const queue = [...demand.values()].sort((a, b) => b.count - a.count).map(d => d.query);
    return { mapped, unmappable, queue, pendingCount };
  }, [resolved]);

  const queueRef = useRef(queue);
  queueRef.current = queue;
  const prospectsRef = useRef(prospects);
  prospectsRef.current = prospects;
  const savedRef = useRef(saved);
  savedRef.current = saved;

  /** Save fixes that a lookup just completed, for everyone. */
  const persist = useCallback(async () => {
    if (!persistEnabled.current) return;
    const rows: { prospect_id: string; latitude: number; longitude: number; precision: GeoPrecision; address_key: string }[] = [];
    const additions = new Map<string, SavedGeocode>();
    for (const p of prospectsRef.current) {
      const fix = cachedFix(p, cacheRef.current);
      if (!fix || fix === 'pending') continue;
      const existing = savedRef.current.get(p.id);
      if (existing && existing.addressKey === fix.addressKey) continue;
      rows.push({ prospect_id: p.id, latitude: fix.lat, longitude: fix.lng, precision: fix.precision, address_key: fix.addressKey });
      additions.set(p.id, fix);
    }
    if (!rows.length) return;
    const { error } = await supabase.from('prospect_geocodes').upsert(rows, { onConflict: 'prospect_id' });
    if (error) { persistEnabled.current = false; return; }
    setSaved(prev => new Map([...prev, ...additions]));
  }, []);

  const hasWork = !isLoading && queue.length > 0 && !lookupFailed;

  // Background worker: one lookup per second until the visible set is placed.
  useEffect(() => {
    if (!hasWork) return;
    const controller = new AbortController();
    const attempted = new Set<string>();
    (async () => {
      let failures = 0;
      let sinceSave = 0;
      while (!controller.signal.aborted) {
        const next = queueRef.current.find(q => !attempted.has(q.key));
        if (!next) break;
        attempted.add(next.key);
        try {
          const hit = await lookup(next, controller.signal);
          failures = 0;
          cacheRef.current = { ...cacheRef.current, [next.key]: hit };
          writeCache(cacheRef.current);
          setCache(cacheRef.current);
          // Save in small batches rather than one request per lookup.
          if (++sinceSave >= 10) { sinceSave = 0; void persist(); }
        } catch {
          if (controller.signal.aborted) break;
          attempted.delete(next.key);
          if (++failures >= MAX_CONSECUTIVE_FAILURES) { setLookupFailed(true); break; }
        }
        await sleep(REQUEST_GAP_MS * (failures ? 2 ** failures : 1), controller.signal);
      }
      void persist();
    })();
    return () => controller.abort();
    // runId restarts the worker after a manual retry
  }, [hasWork, persist, runId]);

  // Pick up anything already in the local cache but not yet saved for the team.
  useEffect(() => {
    if (!isLoading) void persist();
  }, [isLoading, persist]);

  const retry = useCallback(() => {
    setLookupFailed(false);
    setRunId(n => n + 1);
  }, []);

  return { isLoading, mapped, unmappable, pendingCount, lookupFailed, retry };
};
