import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import maplibregl, { type GeoJSONSource, type LngLatBoundsLike, type MapGeoJSONFeature } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  AlertTriangle, ChevronRight, Loader2, MapPinOff, Maximize, Minus, Navigation, Phone, Plus, RotateCw, X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { getStageColor, type Prospect } from '@/data/prospects';
import { getProspectLastContactLabel } from '@/lib/prospect-last-contact';
import { PRECISION_LABEL, type GeoPoint } from '@/lib/prospect-geo';
import { useProspectGeocodes, type MappedProspect } from '@/hooks/useProspectGeocodes';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import StageBadge from './StageBadge';

export type MapColorBy = 'stage' | 'type';

interface PipelineMapProps {
  /** The Pipeline's filtered + sorted companies — the map shows exactly these. */
  prospects: Prospect[];
  colorBy: MapColorBy;
  onColorByChange: (value: MapColorBy) => void;
  onOpenProspect: (prospect: Prospect) => void;
}

const STYLE_URL = { light: 'https://tiles.openfreemap.org/styles/positron', dark: 'https://tiles.openfreemap.org/styles/dark' };
const SOURCE_ID = 'pipeline';
const US_VIEW = { center: [-96.5, 38.5] as [number, number], zoom: 3.2 };
const CLUSTER_MAX_ZOOM = 10;
const RAIL_LIMIT = 200;

// ---------------------------------------------------------------------------
// Theme + tokens
// ---------------------------------------------------------------------------

const useIsDark = () => {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  useEffect(() => {
    const el = document.documentElement;
    const obs = new MutationObserver(() => setDark(el.classList.contains('dark')));
    obs.observe(el, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, []);
  return dark;
};

/** "211 100% 50%" (a token from index.css) -> "hsl(211, 100%, 50%)" that MapLibre understands. */
const token = (name: string) => {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const [h, s, l] = raw.split(/\s+/);
  return h && s && l ? `hsl(${h}, ${s}, ${l})` : 'hsl(0, 0%, 45%)';
};

interface Category { key: string; label: string; colorVar: string }

const categoryFor = (p: Prospect, colorBy: MapColorBy): Category => {
  if (colorBy === 'type') {
    switch (p.type) {
      case 'OEM': return { key: 'OEM', label: 'OEM', colorVar: '--type-oem' };
      case 'Distributor': return { key: 'Distributor', label: 'Distributor', colorVar: '--type-distributor' };
      case 'eCommerce': return { key: 'eCommerce', label: 'eCommerce', colorVar: '--type-ecommerce' };
      default: return { key: '', label: p.type || 'No business model', colorVar: '--muted-foreground' };
    }
  }
  const first = p.stage?.split(',').map(s => s.trim()).find(Boolean);
  if (!first) return { key: '', label: 'No stage', colorVar: '--muted-foreground' };
  const scale = getStageColor(first).bg.replace('bg-stage-', '');
  // The "new" chip is near-white: as a pin it would vanish on the light basemap, so use its ink.
  return { key: first.toLowerCase(), label: first, colorVar: scale === 'new' ? '--stage-new-foreground' : `--stage-${scale}` };
};

// ---------------------------------------------------------------------------
// Small pieces
// ---------------------------------------------------------------------------

const mapsDirectionsUrl = (p: Prospect, point: GeoPoint) => {
  const address = [p.street, p.city, p.state, p.zip].filter(Boolean).join(', ');
  const destination = point.precision === 'address' || !address ? `${point.lat},${point.lng}` : address;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`;
};

const locationLine = (p: Prospect) => [p.city, p.state].filter(Boolean).join(', ') || p.zip || '';

const MapButton = ({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <button
        type="button"
        aria-label={label}
        onClick={onClick}
        className="flex h-8 w-8 items-center justify-center text-foreground hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        {children}
      </button>
    </TooltipTrigger>
    <TooltipContent side="left">{label}</TooltipContent>
  </Tooltip>
);

const PopupCard = ({ item, onOpen, onClose }: { item: MappedProspect; onOpen: () => void; onClose: () => void }) => {
  const { prospect: p, point } = item;
  const lastContact = getProspectLastContactLabel(p);
  return (
    <div className="w-[17rem] space-y-2.5 p-3 text-left">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="min-w-0 text-left text-sm font-semibold leading-snug hover:underline outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        >
          {p.companyName}
        </button>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="-mr-1 -mt-0.5 shrink-0 rounded p-0.5 text-muted-foreground hover:text-foreground hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <StageBadge stage={p.stage} />
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
        {p.type && (<><dt className="text-muted-foreground">Model</dt><dd className="truncate">{p.type}</dd></>)}
        <dt className="text-muted-foreground">Location</dt>
        <dd className="min-w-0">
          <span className="block truncate">{locationLine(p) || '—'}</span>
          {point.precision !== 'address' && (
            <span className="block text-muted-foreground">{PRECISION_LABEL[point.precision]}</span>
          )}
        </dd>
        <dt className="text-muted-foreground">Last contact</dt>
        <dd className="font-mono">{lastContact || '—'}</dd>
      </dl>
      <div className="flex items-center gap-1.5 pt-0.5">
        <Button size="sm" className="h-8 flex-1 gap-1 text-xs" onClick={onOpen}>
          Open company
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Button>
        <Button asChild size="sm" variant="outline" className="h-8 w-8 p-0">
          <a href={mapsDirectionsUrl(p, point)} target="_blank" rel="noreferrer" aria-label={`Directions to ${p.companyName}`} title="Directions">
            <Navigation className="h-3.5 w-3.5" />
          </a>
        </Button>
        {p.phone && (
          <Button asChild size="sm" variant="outline" className="h-8 w-8 p-0">
            <a href={`tel:${p.phone}`} aria-label={`Call ${p.companyName}`} title={p.phone}>
              <Phone className="h-3.5 w-3.5" />
            </a>
          </Button>
        )}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Map
// ---------------------------------------------------------------------------

const PipelineMap = ({ prospects, colorBy, onColorByChange, onOpenProspect }: PipelineMapProps) => {
  const isDark = useIsDark();
  const { isLoading, mapped, unmappable, pendingCount, lookupFailed, retry } = useProspectGeocodes(prospects);

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const popupRef = useRef<maplibregl.Popup | null>(null);
  const [popupNode] = useState(() => document.createElement('div'));
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState(false);
  const [bounds, setBounds] = useState<maplibregl.LngLatBounds | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Resolved token colours, per theme.
  const colorOf = useMemo(() => {
    const seen = new Map<string, string>();
    return (p: Prospect) => {
      const v = categoryFor(p, colorBy).colorVar;
      if (!seen.has(v)) seen.set(v, token(v));
      return seen.get(v)!;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [colorBy, isDark]);

  const byId = useMemo(() => new Map(mapped.map(m => [m.prospect.id, m])), [mapped]);
  const selected = selectedId ? byId.get(selectedId) ?? null : null;

  // Feature data, recoloured from tokens whenever the theme or colour scheme changes.
  const { geojson, legend } = useMemo(() => {
    const counts = new Map<string, { label: string; color: string; count: number }>();
    const features = mapped.map(({ prospect, point }) => {
      const cat = categoryFor(prospect, colorBy);
      const color = colorOf(prospect);
      const entry = counts.get(cat.key);
      if (entry) entry.count++;
      else counts.set(cat.key, { label: cat.label, color, count: 1 });
      return {
        type: 'Feature' as const,
        geometry: { type: 'Point' as const, coordinates: [point.lng, point.lat] },
        properties: { id: prospect.id, color, approx: point.precision === 'state' },
      };
    });
    return {
      geojson: { type: 'FeatureCollection' as const, features },
      legend: [...counts.values()].sort((a, b) => b.count - a.count),
    };
  }, [mapped, colorBy, colorOf]);

  const geojsonRef = useRef(geojson);
  geojsonRef.current = geojson;

  /** Our source + layers. Re-run after every style swap (theme change drops them). */
  const installLayers = useCallback((map: maplibregl.Map) => {
    if (map.getSource(SOURCE_ID)) return;
    const primary = token('--primary');
    const primaryFg = token('--primary-foreground');
    const card = token('--card');
    const ring = token('--ring');

    // State lines + names at every zoom. The basemaps only draw them close in (light: z8+),
    // which left the national view unreadable for territory work. Ours use tokens, both themes.
    const muted = token('--muted-foreground');
    for (const id of ['label_state', 'place_state', 'boundary_state']) {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', 'none');
    }
    if (map.getSource('openmaptiles')) {
      const firstLabel = map.getStyle().layers.find(l => l.type === 'symbol')?.id;
      map.addLayer({
        id: 'state-lines', type: 'line', source: 'openmaptiles', 'source-layer': 'boundary',
        filter: ['all', ['==', ['get', 'admin_level'], 4], ['!=', ['get', 'maritime'], 1]],
        layout: { 'line-join': 'round', 'line-cap': 'round' },
        paint: {
          'line-color': muted,
          'line-opacity': ['interpolate', ['linear'], ['zoom'], 3, 0.45, 8, 0.6],
          'line-width': ['interpolate', ['linear'], ['zoom'], 3, 0.7, 6, 1, 10, 1.6],
        },
      }, firstLabel);
      map.addLayer({
        id: 'state-labels', type: 'symbol', source: 'openmaptiles', 'source-layer': 'place',
        minzoom: 3, maxzoom: 9,
        filter: ['==', ['get', 'class'], 'state'],
        layout: {
          'text-field': ['coalesce', ['get', 'name_en'], ['get', 'name']],
          'text-font': ['Noto Sans Regular'],
          'text-transform': 'uppercase',
          'text-letter-spacing': 0.08,
          'text-size': ['interpolate', ['linear'], ['zoom'], 3, 9, 6, 12],
          'text-max-width': 8,
        },
        paint: { 'text-color': muted, 'text-halo-color': card, 'text-halo-width': 1.2 },
      });
    }

    map.addSource(SOURCE_ID, {
      type: 'geojson',
      data: geojsonRef.current,
      cluster: true,
      clusterMaxZoom: CLUSTER_MAX_ZOOM,
      clusterRadius: 44,
      promoteId: 'id',
    });
    const radius = ['step', ['get', 'point_count'], 13, 10, 16, 50, 20, 200, 25] as maplibregl.ExpressionSpecification;
    map.addLayer({
      id: 'cluster-halo', type: 'circle', source: SOURCE_ID, filter: ['has', 'point_count'],
      paint: { 'circle-color': primary, 'circle-opacity': 0.14, 'circle-radius': ['+', radius, 6] },
    });
    map.addLayer({
      id: 'clusters', type: 'circle', source: SOURCE_ID, filter: ['has', 'point_count'],
      paint: { 'circle-color': primary, 'circle-radius': radius, 'circle-stroke-color': card, 'circle-stroke-width': 1.5 },
    });
    map.addLayer({
      id: 'cluster-count', type: 'symbol', source: SOURCE_ID, filter: ['has', 'point_count'],
      layout: {
        'text-field': ['get', 'point_count_abbreviated'],
        'text-font': ['Noto Sans Bold'],
        'text-size': 12,
        'text-allow-overlap': true,
      },
      paint: { 'text-color': primaryFg },
    });
    const active = ['any', ['boolean', ['feature-state', 'hover'], false], ['boolean', ['feature-state', 'selected'], false]] as maplibregl.ExpressionSpecification;
    map.addLayer({
      id: 'points', type: 'circle', source: SOURCE_ID, filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-color': ['get', 'color'],
        // State-only placements are hollow so nobody mistakes them for a real address.
        'circle-opacity': ['case', ['get', 'approx'], 0.18, 1],
        'circle-radius': ['case', active, 9, 6.5],
        'circle-stroke-color': ['case', active, ring, ['get', 'approx'], ['get', 'color'], card],
        'circle-stroke-width': ['case', active, 3, ['get', 'approx'], 2, 1.75],
      },
    });
  }, []);

  // Create the map once.
  useEffect(() => {
    if (!containerRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: isDark ? STYLE_URL.dark : STYLE_URL.light,
      ...US_VIEW,
      attributionControl: { compact: true },
      dragRotate: false,
      pitchWithRotate: false,
      touchPitch: false,
    });
    map.touchZoomRotate.disableRotation();
    mapRef.current = map;

    let loadedOnce = false;
    map.on('style.load', () => installLayers(map));
    map.once('load', () => {
      loadedOnce = true;
      setMapReady(true);
      setBounds(map.getBounds());
      // Phones: keep the credit as the (i) button so it doesn't sit on top of the legend.
      if (window.matchMedia('(max-width: 639px)').matches) {
        containerRef.current?.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
      }
    });
    map.on('moveend', () => setBounds(map.getBounds()));
    map.on('error', e => {
      // Only a basemap failure before first paint is fatal; a missing tile here and there is not.
      const fromTile = 'sourceId' in e || 'tile' in e;
      if (!loadedOnce && !fromTile) setMapError(true);
      console.warn('Map error', e.error);
    });

    map.on('click', 'clusters', async e => {
      const feature = e.features?.[0];
      if (!feature) return;
      const source = map.getSource(SOURCE_ID) as GeoJSONSource;
      const zoom = await source.getClusterExpansionZoom(feature.properties.cluster_id);
      if (mapRef.current !== map) return; // unmounted while we waited
      map.easeTo({ center: (feature.geometry as unknown as { coordinates: [number, number] }).coordinates, zoom: zoom + 0.25 });
    });
    map.on('click', 'points', e => {
      const id = e.features?.[0]?.properties.id as string | undefined;
      if (id) setSelectedId(id);
    });
    map.on('click', e => {
      const hits = map.queryRenderedFeatures(e.point, { layers: ['points', 'clusters'] });
      if (!hits.length) setSelectedId(null);
    });

    let hovered: string | null = null;
    map.on('mousemove', 'points', e => {
      map.getCanvas().style.cursor = 'pointer';
      const id = (e.features?.[0] as MapGeoJSONFeature | undefined)?.properties.id as string | undefined;
      if (id && id !== hovered) { hovered = id; setHoveredId(id); }
    });
    map.on('mouseleave', 'points', () => { map.getCanvas().style.cursor = ''; hovered = null; setHoveredId(null); });
    map.on('mouseenter', 'clusters', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'clusters', () => { map.getCanvas().style.cursor = ''; });

    const ro = new ResizeObserver(() => map.resize());
    ro.observe(containerRef.current);

    return () => {
      ro.disconnect();
      popupRef.current?.remove();
      map.remove();
      mapRef.current = null;
    };
    // Created once; theme swaps are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Theme swap: new basemap, our layers re-installed with the new tokens on style.load.
  const firstTheme = useRef(true);
  useEffect(() => {
    if (firstTheme.current) { firstTheme.current = false; return; }
    // diff:false = clean swap, so 'style.load' fires and our layers come back with the new tokens
    mapRef.current?.setStyle(isDark ? STYLE_URL.dark : STYLE_URL.light, { diff: false });
  }, [isDark]);

  // Push data.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return; // style.load installs the latest data itself
    (map.getSource(SOURCE_ID) as GeoJSONSource | undefined)?.setData(geojson);
  }, [geojson, mapReady]);

  // Hover / selection highlight via feature-state (cheap; no data re-upload).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || !map.getSource(SOURCE_ID)) return;
    const ids = [hoveredId, selectedId].filter(Boolean) as string[];
    ids.forEach(id => map.setFeatureState({ source: SOURCE_ID, id }, { hover: id === hoveredId, selected: id === selectedId }));
    return () => {
      // On unmount this runs after map.remove(); a removed map throws on getSource.
      if (mapRef.current !== map || !map.getSource(SOURCE_ID)) return;
      ids.forEach(id => map.setFeatureState({ source: SOURCE_ID, id }, { hover: false, selected: false }));
    };
  }, [hoveredId, selectedId, mapReady, geojson]);

  // Popup follows the selected company.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!selected) { popupRef.current?.remove(); return; }
    if (!popupRef.current) {
      popupRef.current = new maplibregl.Popup({
        closeButton: false, closeOnClick: false, maxWidth: 'none', offset: 14, className: 'pipeline-popup', focusAfterOpen: false,
      });
    }
    popupRef.current.setLngLat([selected.point.lng, selected.point.lat]).setDOMContent(popupNode).addTo(map);
  }, [selected, popupNode]);

  // Drop the selection when the company is filtered out.
  useEffect(() => {
    if (selectedId && !byId.has(selectedId)) setSelectedId(null);
  }, [byId, selectedId]);

  const fitToResults = useCallback((animate = true) => {
    const map = mapRef.current;
    if (!map || mapped.length === 0) return;
    // Frame the real locations; state-level guesses would drag the view across the country.
    const precise = mapped.filter(m => m.point.precision !== 'state');
    const pts = (precise.length ? precise : mapped).map(m => m.point);
    if (pts.length === 1) {
      map.easeTo({ center: [pts[0].lng, pts[0].lat], zoom: pts[0].precision === 'state' ? 5 : 11, duration: animate ? 600 : 0 });
      return;
    }
    const b = new maplibregl.LngLatBounds();
    pts.forEach(p => b.extend([p.lng, p.lat]));
    map.fitBounds(b as LngLatBoundsLike, { padding: 56, maxZoom: 11, duration: animate ? 700 : 0 });
  }, [mapped]);

  // Re-frame when the filters change (not when background lookups refine a pin — that would jerk the view).
  const filterKey = useMemo(() => prospects.map(p => p.id).join(','), [prospects]);
  const framedKey = useRef<string | null>(null);
  useEffect(() => {
    if (!mapReady || isLoading || framedKey.current === filterKey) return;
    const first = framedKey.current === null;
    framedKey.current = filterKey;
    fitToResults(!first);
  }, [filterKey, mapReady, isLoading, fitToResults]);

  // Esc closes the card.
  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelectedId(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId]);

  const focusProspect = (m: MappedProspect) => {
    setSelectedId(m.prospect.id);
    const map = mapRef.current;
    if (!map) return;
    const target = m.point.precision === 'state' ? 6 : CLUSTER_MAX_ZOOM + 1.5;
    map.easeTo({ center: [m.point.lng, m.point.lat], zoom: Math.max(map.getZoom(), target), duration: 600 });
  };

  const inView = useMemo(
    () => (bounds ? mapped.filter(m => bounds.contains([m.point.lng, m.point.lat])) : mapped),
    [mapped, bounds],
  );

  const showSkeleton = isLoading || (!mapReady && !mapError);
  const nothingToPlace = !isLoading && mapped.length === 0 && pendingCount === 0;
  const hasApprox = mapped.some(m => m.point.precision === 'state');

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-[62dvh] min-h-[360px] md:h-[calc(100dvh-19rem)] md:min-h-[480px]">
        {/* In-view list: keyboard path to every pin, and what a rep scans while panning */}
        <aside className="hidden lg:flex w-80 shrink-0 flex-col border-r border-border" aria-label="Companies in map view">
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-border px-3 text-xs">
            <span className="font-medium">
              {inView.length.toLocaleString()} in this area
            </span>
            {inView.length < mapped.length && (
              <button
                type="button"
                onClick={() => fitToResults()}
                className="rounded px-1 text-muted-foreground hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                Show all {mapped.length.toLocaleString()}
              </button>
            )}
          </div>
          {showSkeleton ? (
            <div className="divide-y divide-border">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-1.5 px-3 py-2.5">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-24" />
                </div>
              ))}
            </div>
          ) : inView.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center">
              <p className="text-xs text-muted-foreground">No companies in this part of the map.</p>
              {mapped.length > 0 && (
                <Button variant="outline" size="sm" className="h-7 text-xs" onClick={() => fitToResults()}>
                  Zoom to all results
                </Button>
              )}
            </div>
          ) : (
            <ul className="flex-1 overflow-y-auto divide-y divide-border">
              {inView.slice(0, RAIL_LIMIT).map(m => {
                const p = m.prospect;
                const isActive = p.id === selectedId || p.id === hoveredId;
                return (
                  <li
                    key={p.id}
                    className={cn('group flex items-stretch transition-colors', isActive ? 'bg-muted' : 'hover:bg-muted/50')}
                    onMouseEnter={() => setHoveredId(p.id)}
                    onMouseLeave={() => setHoveredId(h => (h === p.id ? null : h))}
                  >
                    <button
                      type="button"
                      aria-pressed={p.id === selectedId}
                      onClick={() => focusProspect(m)}
                      onFocus={() => setHoveredId(p.id)}
                      className="min-w-0 flex-1 px-3 py-2 text-left outline-none focus-visible:shadow-[inset_2px_0_0_hsl(var(--ring))]"
                    >
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={cn('h-2 w-2 shrink-0 rounded-full', m.point.precision === 'state' && 'bg-transparent ring-[1.5px] ring-inset')}
                          style={{
                            backgroundColor: m.point.precision === 'state' ? undefined : colorOf(p),
                            ['--tw-ring-color' as string]: colorOf(p),
                          }}
                        />
                        <span className="truncate text-sm font-medium">{p.companyName}</span>
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 pl-4 text-xs text-muted-foreground">
                        <span className="truncate">{categoryFor(p, colorBy).label}</span>
                        {locationLine(p) && <span className="shrink-0">· {locationLine(p)}</span>}
                      </span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Open ${p.companyName}`}
                      onClick={() => onOpenProspect(p)}
                      className="flex w-8 shrink-0 items-center justify-center text-muted-foreground hover:text-foreground outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </li>
                );
              })}
              {inView.length > RAIL_LIMIT && (
                <li className="px-3 py-3 text-center text-xs text-muted-foreground">
                  +{(inView.length - RAIL_LIMIT).toLocaleString()} more — zoom in to narrow the list
                </li>
              )}
            </ul>
          )}
        </aside>

        {/* Map canvas + overlays */}
        <div className="relative min-w-0 flex-1 overflow-hidden">
          {/* MapLibre forces position:relative on its container, so the sizing lives on a wrapper */}
          <div className="absolute inset-0">
            <div
              ref={containerRef}
              className="h-full w-full"
              role="region"
              aria-label={`Map of ${mapped.length} companies. Use the list to move between them.`}
            />
          </div>

          {showSkeleton && <Skeleton className="absolute inset-0 rounded-none" aria-label="Loading map" />}

          {mapError && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-card px-6 text-center">
              <AlertTriangle className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">The map couldn’t load. Check your connection and try again.</p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => { setMapError(false); mapRef.current?.setStyle(isDark ? STYLE_URL.dark : STYLE_URL.light); }}
              >
                <RotateCw className="mr-1.5 h-3.5 w-3.5" /> Reload map
              </Button>
            </div>
          )}

          {!showSkeleton && !mapError && (
            <>
              {/* Top-left: colour scheme */}
              <div
                role="radiogroup"
                aria-label="Color pins by"
                className="absolute left-3 top-3 flex rounded-lg border border-border bg-card/95 p-0.5 text-xs shadow-sm backdrop-blur"
              >
                {(['stage', 'type'] as const).map(v => (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={colorBy === v}
                    onClick={() => onColorByChange(v)}
                    className={cn(
                      'h-7 rounded-md px-2.5 font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      colorBy === v ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {v === 'stage' ? 'Stage' : 'Business model'}
                  </button>
                ))}
              </div>

              {/* Top-centre: background lookups / problems */}
              <div className="pointer-events-none absolute inset-x-0 top-14 flex justify-center px-3 sm:top-3">
                <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5">
                  {pendingCount > 0 && !lookupFailed && (
                    <span role="status" className="flex h-8 items-center gap-2 rounded-full border border-border bg-card/95 px-3 text-xs shadow-sm backdrop-blur">
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" aria-hidden="true" />
                      Placing {pendingCount.toLocaleString()} {pendingCount === 1 ? 'company' : 'companies'}…
                    </span>
                  )}
                  {lookupFailed && pendingCount > 0 && (
                    <span role="alert" className="flex h-8 items-center gap-2 rounded-full border border-border bg-card/95 pl-3 pr-1 text-xs shadow-sm backdrop-blur">
                      <AlertTriangle className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                      Address lookup paused — {pendingCount.toLocaleString()} shown by state
                      <Button variant="ghost" size="sm" className="h-6 rounded-full px-2 text-xs" onClick={retry}>Retry</Button>
                    </span>
                  )}
                  {unmappable.length > 0 && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          className="flex h-8 items-center gap-1.5 rounded-full border border-border bg-card/95 px-3 text-xs shadow-sm backdrop-blur hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <MapPinOff className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
                          {unmappable.length.toLocaleString()} not on map
                        </button>
                      </PopoverTrigger>
                      <PopoverContent align="center" className="w-72 p-0" sideOffset={6}>
                        <p className="border-b border-border px-3 py-2.5 text-xs text-muted-foreground">
                          No state, city or ZIP on file. Open a company to add its address and it’ll appear on the map.
                        </p>
                        <ul className="max-h-72 overflow-y-auto py-1">
                          {unmappable.map(p => (
                            <li key={p.id}>
                              <button
                                type="button"
                                onClick={() => onOpenProspect(p)}
                                className="flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-sm hover:bg-muted outline-none focus-visible:bg-muted"
                              >
                                <span className="truncate">{p.companyName}</span>
                                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                              </button>
                            </li>
                          ))}
                        </ul>
                      </PopoverContent>
                    </Popover>
                  )}
                </div>
              </div>

              {/* Top-right: zoom + fit (our own, so they match both themes) */}
              <div className="absolute right-3 top-3 flex flex-col overflow-hidden rounded-lg border border-border bg-card/95 shadow-sm backdrop-blur divide-y divide-border">
                <MapButton label="Zoom in" onClick={() => mapRef.current?.zoomIn()}><Plus className="h-4 w-4" /></MapButton>
                <MapButton label="Zoom out" onClick={() => mapRef.current?.zoomOut()}><Minus className="h-4 w-4" /></MapButton>
                <MapButton label="Fit to results" onClick={() => fitToResults()}><Maximize className="h-3.5 w-3.5" /></MapButton>
              </div>

              {/* Bottom-left: legend (text + colour, never colour alone) */}
              {legend.length > 0 && (
                <div className="absolute bottom-3 left-3 max-w-[calc(100%-3.5rem)] sm:max-w-[calc(100%-6rem)] rounded-lg border border-border bg-card/95 px-3 py-2 text-xs shadow-sm backdrop-blur">
                  <ul className="flex flex-wrap gap-x-3 gap-y-1 sm:max-w-[22rem]">
                    {legend.slice(0, 8).map((l, i) => (
                      <li key={l.label} className={cn('flex items-center gap-1.5', i >= 4 && 'hidden sm:flex')}>
                        <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: l.color }} />
                        <span>{l.label}</span>
                        <span className="tabular-nums text-muted-foreground">{l.count.toLocaleString()}</span>
                      </li>
                    ))}
                    {legend.length > 4 && <li className="text-muted-foreground sm:hidden">+{legend.length - 4} more</li>}
                    {legend.length > 8 && <li className="hidden text-muted-foreground sm:list-item">+{legend.length - 8} more</li>}
                  </ul>
                  {hasApprox && (
                    <p className="mt-1.5 flex items-center gap-1.5 border-t border-border pt-1.5 text-muted-foreground">
                      <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full ring-[1.5px] ring-inset ring-muted-foreground" />
                      Hollow = state only, approximate
                    </p>
                  )}
                </div>
              )}

              {nothingToPlace && (
                <div className="absolute inset-0 flex items-center justify-center p-6">
                  <div className="max-w-xs rounded-xl border border-border bg-card p-5 text-center shadow-sm">
                    <MapPinOff className="mx-auto h-5 w-5 text-muted-foreground" aria-hidden="true" />
                    <p className="mt-2 text-sm text-muted-foreground">
                      None of these {prospects.length.toLocaleString()} companies have a state, city or ZIP on file yet.
                    </p>
                    {unmappable[0] && (
                      <Button size="sm" variant="outline" className="mt-3" onClick={() => onOpenProspect(unmappable[0])}>
                        Add an address to {unmappable[0].companyName}
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {selected && createPortal(
        <PopupCard item={selected} onOpen={() => onOpenProspect(selected.prospect)} onClose={() => setSelectedId(null)} />,
        popupNode,
      )}
    </TooltipProvider>
  );
};

export default PipelineMap;
