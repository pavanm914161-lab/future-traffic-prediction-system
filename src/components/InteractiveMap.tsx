import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { useTheme } from '../context/ThemeContext';
import { apiFetch } from '../api';
import { buildGoogleMapsDirectionsUrl, buildGoogleMapsLocationUrl } from '../utils/googleMaps';
import {
  Layers,
  Activity,
  Navigation,
  ExternalLink,
  MapPin,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  X,
  LocateFixed,
  ChevronDown,
  ChevronUp,
  Loader2
} from 'lucide-react';

export interface PoiMarker {
  id: string;
  name: string;
  category: string;
  address: string;
  district?: string;
  state?: string;
  lat: number;
  lon: number;
  distance_km?: number | null;
}

interface RouteData {
  route_id: string;
  route_name: string;
  route_type: string;
  distance_km: number;
  predicted_duration_minutes?: number;
  coordinates: number[][]; // [lon, lat]
  congestion_level: string;
  congestion_percentage: number;
  congestion_color: string;
  is_recommended?: boolean;
}

type BasemapKey = 'vector' | 'light' | 'esri' | 'osm';

interface InteractiveMapProps {
  onLocationSelect?: (info: any) => void;
  activeRoutes?: RouteData[];
  selectedLocation?: { lat: number; lon: number; name?: string; zoom?: number } | null;
  heightClass?: string;
  originLabel?: string;
  destinationLabel?: string;
  selectedRouteId?: string | null;
  onSelectRoute?: (routeId: string) => void;
  showCorridors?: boolean;
  poiMarkers?: PoiMarker[];
  gpsLocation?: { lat: number; lon: number; accuracy?: number } | null;
  defaultBasemap?: BasemapKey;
  onClearRoutes?: () => void;
}

interface TileSpec {
  url: string;
  maxNativeZoom: number;
  maxZoom: number;
  attribution: string;
  opacity?: number;
}

interface BasemapConfig {
  label: string;
  darkCasing: boolean;
  layers: TileSpec[];
}

// Fast, watermark-free, API-key-free Esri raster tiles (~7-36 KB JPEG/PNG vs ~150 KB vector PBFs).
// Works reliably on slow mobile networks (15-25 KB/s) with zero WebGL glitches on Android GPUs.
const ESRI_ATTR = 'Tiles &copy; Esri &mdash; OSM contributors';
const BASEMAP_CONFIGS: Record<BasemapKey, BasemapConfig> = {
  vector: {
    label: 'Dark',
    darkCasing: true,
    layers: [
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        maxNativeZoom: 16,
        maxZoom: 19,
        attribution: ESRI_ATTR
      },
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        maxNativeZoom: 16,
        maxZoom: 19,
        attribution: ''
      }
    ]
  },
  light: {
    label: 'Light',
    darkCasing: false,
    layers: [
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        maxNativeZoom: 17,
        maxZoom: 19,
        attribution: ESRI_ATTR
      }
    ]
  },
  osm: {
    label: 'Streets',
    darkCasing: false,
    layers: [
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        maxNativeZoom: 17,
        maxZoom: 19,
        attribution: ESRI_ATTR
      }
    ]
  },
  esri: {
    label: 'Satellite',
    darkCasing: true,
    layers: [
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        maxNativeZoom: 17,
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri, Maxar, Earthstar Geographics'
      },
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        maxNativeZoom: 17,
        maxZoom: 19,
        attribution: ''
      }
    ]
  }
};

const INDIA_BOUNDS: L.LatLngBoundsExpression = [
  [6.7, 68.1], // Southwest India (Gujarat / Kerala / Kanyakumari)
  [35.8, 97.4] // Northeast / North India (Ladakh / Arunachal Pradesh)
];

const STATIC_INDIA_CORRIDORS: Array<{
  color: string;
  name: string;
  congestion: string;
  coords: [number, number][]; // [lon, lat]
}> = [
  {
    color: '#EF4444',
    name: 'NH 44 North-South Corridor (Srinagar – Delhi – Hyderabad – Bengaluru – Kanyakumari)',
    congestion: 'Major Trunk',
    coords: [
      [74.7973, 34.0837],
      [74.857, 32.7266],
      [75.8573, 30.901],
      [77.209, 28.6139],
      [78.0081, 27.1767],
      [78.5799, 25.4484],
      [79.0882, 21.1458],
      [78.4867, 17.385],
      [77.5946, 12.9716],
      [78.146, 11.6643],
      [78.1198, 9.9252],
      [77.5385, 8.0883]
    ]
  },
  {
    color: '#F97316',
    name: 'NH 48 Western Golden Quadrilateral (Delhi – Jaipur – Ahmedabad – Mumbai – Pune – Bengaluru – Chennai)',
    congestion: 'Heavy Freight',
    coords: [
      [77.209, 28.6139],
      [75.7873, 26.9124],
      [73.7125, 24.5854],
      [72.5714, 23.0225],
      [72.8311, 21.1702],
      [72.8777, 19.076],
      [73.8567, 18.5204],
      [74.4977, 15.8497],
      [75.124, 15.3647],
      [77.5946, 12.9716],
      [79.1325, 12.9165],
      [80.2707, 13.0827]
    ]
  },
  {
    color: '#F59E0B',
    name: 'NH 16 East Coast Corridor (Kolkata – Bhubaneswar – Visakhapatnam – Vijayawada – Chennai)',
    congestion: 'Moderate Flow',
    coords: [
      [88.3639, 22.5726],
      [85.8245, 20.2961],
      [83.2185, 17.6868],
      [80.648, 16.5062],
      [79.9865, 14.4426],
      [80.2707, 13.0827]
    ]
  },
  {
    color: '#10B981',
    name: 'NH 27 / NH 19 East-West Corridor (Ahmedabad – Lucknow – Patna – Kolkata – Guwahati)',
    congestion: 'Steady Flow',
    coords: [
      [72.5714, 23.0225],
      [75.8577, 22.7196],
      [77.4126, 23.2599],
      [80.9462, 26.8467],
      [85.1376, 25.5941],
      [88.3953, 26.7271],
      [91.7362, 26.1445]
    ]
  },
  {
    color: '#10B981',
    name: 'Southern Peninsular & Kerala Corridor (Mumbai – Goa – Mangaluru – Kochi – Sabarimala – Trivandrum)',
    congestion: 'Coastal & Hill',
    coords: [
      [72.8777, 19.076],
      [73.8278, 15.4909],
      [74.856, 12.9141],
      [75.7804, 11.2588],
      [76.2673, 9.9312],
      [77.0804, 9.4366],
      [76.9366, 8.5241]
    ]
  }
];

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hasValidCoords(route: RouteData): boolean {
  return Array.isArray(route.coordinates) && route.coordinates.length >= 2;
}

function toLatLngs(coords: number[][]): L.LatLngTuple[] {
  const out: L.LatLngTuple[] = [];
  for (const c of coords) {
    if (Array.isArray(c) && typeof c[0] === 'number' && typeof c[1] === 'number' && Number.isFinite(c[0]) && Number.isFinite(c[1])) {
      out.push([c[1], c[0]]);
    }
  }
  return out;
}

function getIndiaPadding(isNarrow: boolean): { paddingTopLeft: L.PointTuple; paddingBottomRight: L.PointTuple } {
  return isNarrow
    ? { paddingTopLeft: [16, 82], paddingBottomRight: [24, 108] }
    : { paddingTopLeft: [48, 86], paddingBottomRight: [48, 96] };
}

function getRoutePadding(isNarrow: boolean): { paddingTopLeft: L.PointTuple; paddingBottomRight: L.PointTuple } {
  return isNarrow
    ? { paddingTopLeft: [34, 102], paddingBottomRight: [44, 118] }
    : { paddingTopLeft: [70, 104], paddingBottomRight: [70, 112] };
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  onLocationSelect,
  activeRoutes = [],
  selectedLocation,
  heightClass = 'h-[540px]',
  originLabel,
  destinationLabel,
  selectedRouteId,
  onSelectRoute,
  showCorridors = true,
  poiMarkers = [],
  gpsLocation = null,
  defaultBasemap,
  onClearRoutes
}) => {
  const { isDark } = useTheme();
  const mapWrapperRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

  // Independent overlay groups so swapping basemaps NEVER removes routes, pins, or the live GPS dot
  const tileGroupRef = useRef<L.LayerGroup | null>(null);
  const corridorsGroupRef = useRef<L.LayerGroup | null>(null);
  const routesGroupRef = useRef<L.LayerGroup | null>(null);
  const endpointsGroupRef = useRef<L.LayerGroup | null>(null);
  const poiGroupRef = useRef<L.LayerGroup | null>(null);
  const gpsGroupRef = useRef<L.LayerGroup | null>(null);
  const gpsMarkerRef = useRef<L.Marker | null>(null);
  const gpsCircleRef = useRef<L.Circle | null>(null);
  const selectedMarkerRef = useRef<L.Marker | null>(null);

  const lastBoundsKeyRef = useRef<string>('');
  const loadingTimerRef = useRef<number | null>(null);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isTilesLoading, setIsTilesLoading] = useState(false);
  const [is3DTilt, setIs3DTilt] = useState(false);
  const [isLegendOpen, setIsLegendOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 640 : true
  );

  const activeRoutesRef = useRef<RouteData[]>(activeRoutes);
  activeRoutesRef.current = activeRoutes;

  const onLocationSelectRef = useRef(onLocationSelect);
  onLocationSelectRef.current = onLocationSelect;

  const [internalSelectedRouteId, setInternalSelectedRouteId] = useState<string | null>(null);
  const effectiveSelectedRouteId =
    selectedRouteId ??
    internalSelectedRouteId ??
    activeRoutes.find((r) => r.is_recommended)?.route_id ??
    activeRoutes[0]?.route_id ??
    null;

  const [activeBasemap, setActiveBasemap] = useState<BasemapKey>(() => defaultBasemap ?? (isDark ? 'vector' : 'light'));
  const activeBasemapRef = useRef<BasemapKey>(activeBasemap);
  activeBasemapRef.current = activeBasemap;

  const [pinnedCoords, setPinnedCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [cursorCoords, setCursorCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [hoverInfo, setHoverInfo] = useState<{
    locationName: string;
    roadName: string;
    speed: number;
    density: number;
    congestionPct: number;
    level: string;
    color: string;
    status: string;
  } | null>(null);

  // Purge any stale legacy keys from localStorage to ensure permanent key-free operation
  useEffect(() => {
    localStorage.removeItem('future_traffic_custom_key');
    localStorage.removeItem('future_traffic_custom_provider');
  }, []);

  const mountBasemapLayers = (key: BasemapKey) => {
    const map = mapRef.current;
    const tileGroup = tileGroupRef.current;
    if (!map || !tileGroup) return;

    tileGroup.clearLayers();
    if (loadingTimerRef.current !== null) {
      window.clearTimeout(loadingTimerRef.current);
      loadingTimerRef.current = null;
    }
    setIsTilesLoading(false);

    const cfg = BASEMAP_CONFIGS[key];
    cfg.layers.forEach((spec, idx) => {
      const layer = L.tileLayer(spec.url, {
        maxNativeZoom: spec.maxNativeZoom,
        maxZoom: spec.maxZoom,
        minZoom: 3,
        attribution: spec.attribution,
        crossOrigin: true,
        keepBuffer: 4,
        updateWhenIdle: false,
        updateWhenZooming: true,
        opacity: spec.opacity ?? 1
      });

      if (idx === 0) {
        layer.on('loading', () => {
          if (loadingTimerRef.current !== null) return;
          loadingTimerRef.current = window.setTimeout(() => {
            setIsTilesLoading(true);
            loadingTimerRef.current = null;
          }, 350);
        });
        layer.on('load', () => {
          if (loadingTimerRef.current !== null) {
            window.clearTimeout(loadingTimerRef.current);
            loadingTimerRef.current = null;
          }
          setIsTilesLoading(false);
        });
      }

      // Single automatic retry on transient mobile cellular drop
      layer.on('tileerror', (evt: L.TileErrorEvent) => {
        const img = evt.tile as HTMLImageElement & { _ftRetried?: boolean };
        if (!img || img._ftRetried || !img.src) return;
        img._ftRetried = true;
        const origSrc = img.src;
        window.setTimeout(() => {
          if (img.isConnected) {
            img.src = origSrc.includes('?') ? `${origSrc}&r=1` : `${origSrc}?r=1`;
          }
        }, 1600);
      });

      layer.addTo(tileGroup);
    });
  };

  // Initialize Leaflet Map once (zero WebGL, synchronous fitBounds, instant rendering)
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const initialKey: BasemapKey = defaultBasemap ?? (isDark ? 'vector' : 'light');
    activeBasemapRef.current = initialKey;
    const isNarrow = window.innerWidth < 640;

    const map = L.map(mapContainerRef.current, {
      center: [21.8, 78.9629],
      zoom: isNarrow ? 4 : 5,
      minZoom: 3,
      maxZoom: 19,
      zoomControl: false,
      attributionControl: true,
      preferCanvas: false,
      worldCopyJump: false
    });

    // Dedicated z-index panes keep overlays crisp above tiles at all times
    const corridorPane = map.createPane('corridorPane');
    corridorPane.style.zIndex = '410';
    const routePane = map.createPane('routePane');
    routePane.style.zIndex = '420';

    L.control.zoom({ position: 'topright' }).addTo(map);
    map.attributionControl.setPrefix(false);

    tileGroupRef.current = L.layerGroup().addTo(map);
    corridorsGroupRef.current = L.layerGroup().addTo(map);
    routesGroupRef.current = L.layerGroup().addTo(map);
    endpointsGroupRef.current = L.layerGroup().addTo(map);
    poiGroupRef.current = L.layerGroup().addTo(map);
    gpsGroupRef.current = L.layerGroup().addTo(map);

    mapRef.current = map;
    mountBasemapLayers(initialKey);

    // Frame All of India immediately (route effect below overrides synchronously if routes already exist)
    map.fitBounds(INDIA_BOUNDS, {
      ...getIndiaPadding(isNarrow),
      animate: false
    });

    // Keep canvas sized correctly on layout changes, mobile address-bar collapse, and fullscreen toggles
    const ro = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    ro.observe(mapContainerRef.current);

    let lastProbeTime = 0;
    const updateHoverMetrics = (lat: number, lng: number) => {
      setCursorCoords({ lat: Number(lat.toFixed(4)), lng: Number(lng.toFixed(4)) });
      const now = Date.now();
      if (now - lastProbeTime <= 120) return;
      lastProbeTime = now;

      const hour = new Date().getHours();
      const isPeak = (hour >= 7 && hour <= 9) || (hour >= 16 && hour <= 19);
      const latVariance = Math.sin(lat * 80) * Math.cos(lng * 80);

      let congestionPct = Math.round(35 + (isPeak ? 35 : 10) + latVariance * 25);
      congestionPct = Math.max(8, Math.min(94, congestionPct));

      let level = 'Low';
      let color = '#10B981';
      let status = 'Free Flow';
      const speed = Math.round(90 - congestionPct * 0.7);

      if (congestionPct > 80) {
        level = 'Severe';
        color = '#EF4444';
        status = 'Gridlock Queue';
      } else if (congestionPct > 60) {
        level = 'Heavy';
        color = '#F97316';
        status = 'Heavy Congestion';
      } else if (congestionPct > 30) {
        level = 'Moderate';
        color = '#F59E0B';
        status = 'Moderate Flow';
      }

      const estVehicles = Math.round(congestionPct * 42 + 250);
      const density = Math.round(estVehicles / Math.max(speed, 12));
      let locName = 'Global Highway Sector';
      if (lat >= 6.5 && lat <= 37.5 && lng >= 68.0 && lng <= 97.5) {
        if (lng >= 88.5) locName = 'North-East & East India';
        else if (lat >= 25.0) locName = 'North India';
        else if (lat <= 15.5) locName = 'South India';
        else if (lng <= 75.5) locName = 'West India';
        else if (lng >= 82.0) locName = 'East India';
        else locName = 'Central India';
      }
      const road = latVariance > 0 ? 'National / Express Corridor' : 'Regional Highway Network';

      setHoverInfo({
        locationName: locName,
        roadName: road,
        speed,
        density,
        congestionPct,
        level,
        color,
        status
      });
    };

    map.on('mousemove', (e: L.LeafletMouseEvent) => {
      updateHoverMetrics(e.latlng.lat, e.latlng.lng);
    });

    map.on('click', async (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      updateHoverMetrics(lat, lng);
      setPinnedCoords({ lat, lng });

      try {
        const res = await apiFetch('/api/traffic/probe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ latitude: lat, longitude: lng })
        });
        if (!res.ok) return;
        const data = await res.json();
        if (onLocationSelectRef.current) {
          onLocationSelectRef.current(data);
        }
      } catch (err) {
        console.warn('Probe error:', err);
      }
    });

    return () => {
      if (loadingTimerRef.current !== null) {
        window.clearTimeout(loadingTimerRef.current);
        loadingTimerRef.current = null;
      }
      ro.disconnect();
      map.remove();
      mapRef.current = null;
      tileGroupRef.current = null;
      corridorsGroupRef.current = null;
      routesGroupRef.current = null;
      endpointsGroupRef.current = null;
      poiGroupRef.current = null;
      gpsGroupRef.current = null;
      gpsMarkerRef.current = null;
      gpsCircleRef.current = null;
      selectedMarkerRef.current = null;
    };
  }, []);

  // Automatically sync basemap with Light/Dark theme switch (leaves Streets/Satellite untouched)
  useEffect(() => {
    if (!mapRef.current) return;
    const current = activeBasemapRef.current;
    const target: BasemapKey = isDark ? 'vector' : 'light';
    if (current === target) return;
    if (current === 'vector' || current === 'light') {
      activeBasemapRef.current = target;
      setActiveBasemap(target);
      mountBasemapLayers(target);
    }
  }, [isDark]);

  // Synchronous route + corridor + A/B marker rendering (zero style.load race, zero overlapping A/B pins!)
  useEffect(() => {
    const map = mapRef.current;
    const corridorsGroup = corridorsGroupRef.current;
    const routesGroup = routesGroupRef.current;
    const endpointsGroup = endpointsGroupRef.current;
    if (!map || !corridorsGroup || !routesGroup || !endpointsGroup) return;

    const validRoutes = (activeRoutes || []).filter(hasValidCoords);

    corridorsGroup.clearLayers();
    routesGroup.clearLayers();
    endpointsGroup.clearLayers();

    if (validRoutes.length === 0) {
      lastBoundsKeyRef.current = '';
      if (showCorridors) {
        STATIC_INDIA_CORRIDORS.forEach((corridor) => {
          const pts = toLatLngs(corridor.coords);
          if (pts.length < 2) return;
          // Soft outer glow
          L.polyline(pts, {
            pane: 'corridorPane',
            color: corridor.color,
            weight: 8,
            opacity: 0.25,
            lineCap: 'round',
            lineJoin: 'round',
            interactive: false
          }).addTo(corridorsGroup);
          // Crisp corridor line
          L.polyline(pts, {
            pane: 'corridorPane',
            color: corridor.color,
            weight: 3.8,
            opacity: 0.88,
            lineCap: 'round',
            lineJoin: 'round'
          })
            .bindPopup(
              `<div style="font-size:12px;max-width:220px;"><strong>${escapeHtml(corridor.name)}</strong><div style="font-size:10px;opacity:0.75;margin-top:2px;">${escapeHtml(corridor.congestion)} • Pan-India Highway</div></div>`
            )
            .addTo(corridorsGroup);
        });
      }
      return;
    }

    const activeId =
      effectiveSelectedRouteId ??
      validRoutes.find((r) => r.is_recommended)?.route_id ??
      validRoutes[0].route_id;

    // Non-selected routes underneath, selected/recommended route cleanly on top
    const ordered = [...validRoutes].sort((a, b) => {
      const aScore = a.route_id === activeId ? 2 : a.is_recommended ? 1 : 0;
      const bScore = b.route_id === activeId ? 2 : b.is_recommended ? 1 : 0;
      return aScore - bScore;
    });

    const casingColor = BASEMAP_CONFIGS[activeBasemap].darkCasing ? '#020617' : '#FFFFFF';
    const allBounds = L.latLngBounds([]);

    ordered.forEach((route) => {
      const pts = toLatLngs(route.coordinates);
      if (pts.length < 2) return;
      const isPrimary = route.route_id === activeId;
      const color = route.congestion_color || (route.is_recommended ? '#10B981' : '#F59E0B');

      // High-contrast casing
      L.polyline(pts, {
        pane: 'routePane',
        color: casingColor,
        weight: isPrimary ? 10.5 : 7,
        opacity: isPrimary ? 0.94 : 0.78,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false
      }).addTo(routesGroup);

      // Soft glow
      L.polyline(pts, {
        pane: 'routePane',
        color,
        weight: isPrimary ? 13 : 8.5,
        opacity: isPrimary ? 0.28 : 0.16,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false
      }).addTo(routesGroup);

      // Main clickable route line
      const line = L.polyline(pts, {
        pane: 'routePane',
        color,
        weight: isPrimary ? 6 : 3.5,
        opacity: isPrimary ? 1 : 0.8,
        lineCap: 'round',
        lineJoin: 'round'
      }).addTo(routesGroup);

      line.on('click', (e) => {
        L.DomEvent.stopPropagation(e);
        setInternalSelectedRouteId(route.route_id);
        if (onSelectRoute) onSelectRoute(route.route_id);
      });

      pts.forEach((pt) => allBounds.extend(pt));
    });

    const primaryRoute = ordered[ordered.length - 1];
    const primaryPts = primaryRoute ? toLatLngs(primaryRoute.coordinates) : [];
    if (primaryPts.length >= 2) {
      const startPt = primaryPts[0];
      const endPt = primaryPts[primaryPts.length - 1];

      const makePinIcon = (label: string, bg: string) =>
        L.divIcon({
          className: 'ft-div-icon',
          html: `<div style="width:28px;height:28px;border-radius:9999px;background:${bg};color:#fff;border:2px solid #fff;box-shadow:0 4px 12px rgba(0,0,0,0.35);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;user-select:none;">${label}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14]
        });

      L.marker(startPt, { icon: makePinIcon('A', '#10B981'), zIndexOffset: 500 })
        .bindPopup(`<div style="font-size:11px;"><strong>Origin (A)</strong><div>${escapeHtml(originLabel || 'Start')}</div></div>`)
        .addTo(endpointsGroup);

      L.marker(endPt, { icon: makePinIcon('B', '#EF4444'), zIndexOffset: 510 })
        .bindPopup(`<div style="font-size:11px;"><strong>Destination (B)</strong><div>${escapeHtml(destinationLabel || 'End')}</div></div>`)
        .addTo(endpointsGroup);

      const boundsKey = `${startPt[0].toFixed(4)},${startPt[1].toFixed(4)}|${endPt[0].toFixed(4)},${endPt[1].toFixed(4)}|${validRoutes.length}`;
      if (allBounds.isValid() && boundsKey !== lastBoundsKeyRef.current) {
        const isInitialMountFit = lastBoundsKeyRef.current === '';
        lastBoundsKeyRef.current = boundsKey;
        const isNarrow = window.innerWidth < 640;
        map.invalidateSize({ animate: false });
        map.fitBounds(allBounds, {
          ...getRoutePadding(isNarrow),
          maxZoom: 14,
          animate: !isInitialMountFit,
          duration: 0.55
        });
      }
    }
  }, [activeRoutes, effectiveSelectedRouteId, showCorridors, activeBasemap, originLabel, destinationLabel]);

  // Handle selectedLocation focus (single-point cyan marker + flyTo)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!selectedLocation) {
      if (selectedMarkerRef.current) {
        selectedMarkerRef.current.remove();
        selectedMarkerRef.current = null;
      }
      return;
    }

    const { lat, lon, name, zoom } = selectedLocation;
    setPinnedCoords({ lat, lng: lon });

    const hasRoutes = activeRoutesRef.current && activeRoutesRef.current.some(hasValidCoords);
    const targetZoom = zoom ?? 13;
    if (!hasRoutes || targetZoom >= 13.5) {
      map.flyTo([lat, lon], targetZoom, { duration: 0.7 });
    }

    const popupHtml = name
      ? `<div style="font-size:12px;max-width:220px;"><strong>${escapeHtml(name)}</strong><div style="font-size:10px;opacity:0.75;margin-top:2px;">${lat.toFixed(4)}° N, ${lon.toFixed(4)}° E</div></div>`
      : '';

    if (selectedMarkerRef.current) {
      selectedMarkerRef.current.setLatLng([lat, lon]);
      if (popupHtml) selectedMarkerRef.current.bindPopup(popupHtml);
    } else {
      const icon = L.divIcon({
        className: 'ft-div-icon',
        html: `<div class="relative flex items-center justify-center w-6 h-6"><span class="absolute inline-flex w-full h-full rounded-full bg-cyan-400/50 animate-ping"></span><span class="relative inline-flex w-4 h-4 rounded-full bg-cyan-500 border-2 border-white shadow-md"></span></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });
      const marker = L.marker([lat, lon], { icon, zIndexOffset: 250 }).addTo(map);
      if (popupHtml) marker.bindPopup(popupHtml);
      selectedMarkerRef.current = marker;
    }
  }, [selectedLocation]);

  // Handle Public Places / POI Markers
  useEffect(() => {
    const map = mapRef.current;
    const poiGroup = poiGroupRef.current;
    if (!map || !poiGroup) return;

    poiGroup.clearLayers();
    if (!Array.isArray(poiMarkers) || poiMarkers.length === 0) return;

    const bounds = L.latLngBounds([]);
    poiMarkers.forEach((p) => {
      const gmapsUrl = buildGoogleMapsLocationUrl(p.lat, p.lon);
      const html = `
        <div style="font-size:12px;max-width:240px;line-height:1.35;">
          <div style="font-weight:700;margin-bottom:2px;">${escapeHtml(p.name)}</div>
          <div style="font-size:10px;text-transform:uppercase;color:#0284c7;font-weight:600;margin-bottom:3px;">${escapeHtml(p.category.replace(/_/g, ' '))}${p.distance_km != null ? ` • ${p.distance_km} km` : ''}</div>
          <div style="font-size:10px;opacity:0.8;">${escapeHtml(p.address)}</div>
          <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:5px;font-size:10px;font-weight:700;color:#059669;text-decoration:none;">Open in Google Maps ↗</a>
        </div>
      `;

      const icon = L.divIcon({
        className: 'ft-div-icon',
        html: `<div style="width:16px;height:16px;border-radius:9999px;background:#F59E0B;border:2px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });

      L.marker([p.lat, p.lon], { icon, title: p.name, zIndexOffset: 150 })
        .bindPopup(html)
        .addTo(poiGroup);
      bounds.extend([p.lat, p.lon]);
    });

    if (bounds.isValid() && (!activeRoutesRef.current || !activeRoutesRef.current.some(hasValidCoords))) {
      const isNarrow = window.innerWidth < 640;
      map.fitBounds(bounds, {
        ...getRoutePadding(isNarrow),
        maxZoom: 14,
        animate: true,
        duration: 0.6
      });
    }
  }, [poiMarkers]);

  // Handle Live User GPS Pulsing Blue Dot + Accuracy Ring (always highest z-index, survives basemap switches)
  useEffect(() => {
    const map = mapRef.current;
    const gpsGroup = gpsGroupRef.current;
    if (!map || !gpsGroup) return;

    if (!gpsLocation) {
      gpsGroup.clearLayers();
      gpsMarkerRef.current = null;
      gpsCircleRef.current = null;
      return;
    }

    const pos: L.LatLngTuple = [gpsLocation.lat, gpsLocation.lon];
    const html = `<div style="font-size:11px;"><strong>Your Live GPS Location</strong><div style="font-size:10px;opacity:0.75;">${gpsLocation.lat.toFixed(5)}° N, ${gpsLocation.lon.toFixed(5)}° E${gpsLocation.accuracy ? ` (±${Math.round(gpsLocation.accuracy)} m)` : ''}</div></div>`;

    if (gpsLocation.accuracy && gpsLocation.accuracy > 0 && gpsLocation.accuracy < 5000) {
      if (gpsCircleRef.current) {
        gpsCircleRef.current.setLatLng(pos).setRadius(gpsLocation.accuracy);
      } else {
        gpsCircleRef.current = L.circle(pos, {
          radius: gpsLocation.accuracy,
          color: '#2563EB',
          weight: 1,
          opacity: 0.45,
          fillColor: '#3B82F6',
          fillOpacity: 0.14,
          interactive: false
        }).addTo(gpsGroup);
      }
    } else if (gpsCircleRef.current) {
      gpsCircleRef.current.remove();
      gpsCircleRef.current = null;
    }

    if (gpsMarkerRef.current) {
      gpsMarkerRef.current.setLatLng(pos);
      const popup = gpsMarkerRef.current.getPopup();
      if (popup) popup.setContent(html);
      else gpsMarkerRef.current.bindPopup(html);
    } else {
      const icon = L.divIcon({
        className: 'ft-div-icon',
        html: `<div class="relative flex items-center justify-center w-8 h-8"><span class="absolute inline-flex w-full h-full rounded-full bg-blue-500/40 animate-ping"></span><span class="absolute inline-flex w-6 h-6 rounded-full bg-blue-500/25"></span><span class="relative inline-flex w-3.5 h-3.5 rounded-full bg-blue-600 border-2 border-white shadow-md"></span></div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });
      gpsMarkerRef.current = L.marker(pos, { icon, zIndexOffset: 900 })
        .bindPopup(html)
        .addTo(gpsGroup);
    }
  }, [gpsLocation]);

  // Sync fullscreen state with native browser Fullscreen API
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      window.setTimeout(() => mapRef.current?.invalidateSize({ animate: false }), 120);
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    const el = mapWrapperRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement && el.requestFullscreen) {
        await el.requestFullscreen();
        return;
      }
      if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
        return;
      }
    } catch {
      // Fallback for mobile Safari / embedded webviews
    }
    setIsFullscreen((prev) => {
      const next = !prev;
      window.setTimeout(() => mapRef.current?.invalidateSize({ animate: false }), 120);
      return next;
    });
  };

  const toggleTilt = () => {
    setIs3DTilt((prev) => !prev);
    window.setTimeout(() => mapRef.current?.invalidateSize({ animate: false }), 320);
  };

  const recenterOnGps = () => {
    const map = mapRef.current;
    if (!map || !gpsLocation) return;
    map.flyTo([gpsLocation.lat, gpsLocation.lon], 15, { duration: 0.65 });
  };

  const resetToAllIndia = () => {
    const map = mapRef.current;
    if (!map) return;
    const isNarrow = window.innerWidth < 640;
    map.fitBounds(INDIA_BOUNDS, {
      ...getIndiaPadding(isNarrow),
      animate: true,
      duration: 0.65
    });
  };

  const switchBasemap = (key: BasemapKey) => {
    if (key === activeBasemapRef.current) return;
    activeBasemapRef.current = key;
    setActiveBasemap(key);
    mountBasemapLayers(key);
  };

  const handleSelectRoutePill = (routeId: string) => {
    setInternalSelectedRouteId(routeId);
    if (onSelectRoute) onSelectRoute(routeId);
  };

  const activeRoute =
    activeRoutes.find((r) => r.route_id === effectiveSelectedRouteId) ||
    activeRoutes.find((r) => r.is_recommended) ||
    activeRoutes[0] ||
    null;

  const gmapsNavigateUrl = activeRoute
    ? buildGoogleMapsDirectionsUrl(activeRoute, originLabel, destinationLabel, true)
    : null;
  const gmapsPreviewUrl = activeRoute
    ? buildGoogleMapsDirectionsUrl(activeRoute, originLabel, destinationLabel, false)
    : null;
  const gmapsLocationUrl = pinnedCoords
    ? buildGoogleMapsLocationUrl(pinnedCoords.lat, pinnedCoords.lng)
    : buildGoogleMapsLocationUrl(12.9716, 77.5946);

  return (
    <div className="space-y-3">
      {/* Interactive All-India Map Card (Leaflet engine — fast tiles, zero WebGL glitches) */}
      <div
        ref={mapWrapperRef}
        className={`relative w-full ${
          isFullscreen
            ? 'fixed inset-0 z-[100] h-screen w-screen rounded-none border-0'
            : `${heightClass} rounded-2xl border border-slate-200 dark:border-cyan-500/25 shadow-elevated`
        } overflow-hidden bg-slate-200 dark:bg-navy-900`}
      >
        {/* Optional CSS 3D Perspective Stage (keeps all buttons/HUD flat and crisp!) */}
        <div
          className="w-full h-full transition-transform duration-300 ease-out"
          style={
            is3DTilt
              ? { transform: 'perspective(1200px) rotateX(18deg) scale(1.16)', transformOrigin: 'center center' }
              : undefined
          }
        >
          <div ref={mapContainerRef} className="w-full h-full" />
        </div>

        {/* Top Floating Controls (Legend, Basemap, All India, Recenter GPS, 2D/3D & Fullscreen) */}
        <div className="pointer-events-none absolute top-2.5 sm:top-4 left-2.5 sm:left-4 right-12 sm:right-14 z-[600] flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1.5 sm:gap-2">
          <div className="pointer-events-auto flex flex-col items-start gap-1.5 max-w-full sm:max-w-[340px]">
            {/* Collapsible Traffic Legend */}
            <div className="bg-navy-900/95 backdrop-blur-md rounded-xl border border-slate-200/90 dark:border-slate-700/60 shadow-lg text-xs overflow-hidden">
              <button
                type="button"
                onClick={() => setIsLegendOpen((prev) => !prev)}
                className="w-full px-2.5 py-1.5 sm:px-3.5 sm:py-2 flex items-center justify-between gap-2 text-left hover:bg-navy-800/40 transition-colors"
                aria-expanded={isLegendOpen}
              >
                <span className="font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[10px] sm:text-[11px] flex items-center gap-1.5 whitespace-nowrap">
                  <Activity className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                  <span className="sm:hidden">Legend</span>
                  <span className="hidden sm:inline">Traffic Heat Map</span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[9px] sm:text-[10px] text-cyan-800 dark:text-cyan-300 font-mono px-1.5 py-0.5 rounded bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-500/30 whitespace-nowrap">
                    {is3DTilt ? '3D' : '2D'}
                  </span>
                  {isLegendOpen ? (
                    <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                  )}
                </span>
              </button>

              {isLegendOpen && (
                <div className="px-2.5 pb-2 pt-1 sm:px-3.5 sm:pb-3 sm:pt-1.5 border-t border-slate-200/80 dark:border-slate-700/50 grid grid-cols-2 gap-x-2.5 sm:gap-x-4 gap-y-1 sm:gap-y-1.5 text-[10px] sm:text-[11px]">
                  <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#10B981] shrink-0"></span>
                    <span className="text-slate-700 dark:text-slate-300 font-medium">Low (&lt;30%)</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#F59E0B] shrink-0"></span>
                    <span className="text-slate-700 dark:text-slate-300 font-medium">Moderate</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#F97316] shrink-0"></span>
                    <span className="text-slate-700 dark:text-slate-300 font-medium">Heavy (60-80%)</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2 whitespace-nowrap">
                    <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#EF4444] shrink-0"></span>
                    <span className="text-slate-700 dark:text-slate-300 font-medium">Severe (&gt;80%)</span>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Basemap Switcher */}
            <div className="bg-navy-900/95 backdrop-blur-md p-0.5 sm:p-1 rounded-lg border border-slate-200/90 dark:border-slate-700/60 shadow inline-flex items-center gap-0.5 sm:gap-1 text-[10px]">
              {(['vector', 'light', 'esri', 'osm'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => switchBasemap(key)}
                  className={`px-2 sm:px-2.5 py-1 rounded transition-all font-semibold whitespace-nowrap ${
                    activeBasemap === key
                      ? 'bg-cyan-100 dark:bg-cyan-500/20 text-cyan-800 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-500/40 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  {BASEMAP_CONFIGS[key].label}
                </button>
              ))}
            </div>

            {/* Subtle slow-network loading feedback pill */}
            {isTilesLoading && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-navy-900/95 border border-cyan-400/40 text-[10px] font-semibold text-cyan-700 dark:text-cyan-300 shadow">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Loading map tiles...</span>
              </div>
            )}
          </div>

          {/* All India, Recenter GPS, 2D/3D & Fullscreen Controls */}
          <div className="pointer-events-auto self-start sm:self-auto flex flex-wrap items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={resetToAllIndia}
              className="bg-navy-900/95 hover:bg-navy-800 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/40 px-2 py-1.5 sm:p-2.5 rounded-xl shadow-lg flex items-center gap-1 text-[10px] sm:text-xs font-semibold transition-all whitespace-nowrap shrink-0"
              title="Zoom out to show All of India"
            >
              <MapIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>All India</span>
            </button>
            {gpsLocation && (
              <button
                type="button"
                onClick={recenterOnGps}
                className="bg-blue-600 hover:bg-blue-500 text-white border border-blue-400 px-2 py-1.5 sm:p-2.5 rounded-xl shadow-lg flex items-center gap-1 text-[10px] sm:text-xs font-semibold transition-all whitespace-nowrap shrink-0"
                title="Recenter on your live GPS location"
                aria-label="Recenter on your live GPS location"
              >
                <LocateFixed className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="hidden sm:inline">My Location</span>
              </button>
            )}
            <button
              type="button"
              onClick={toggleTilt}
              className={`bg-navy-900/95 hover:bg-navy-800 border px-2 py-1.5 sm:p-2.5 rounded-xl shadow-lg flex items-center gap-1 text-[10px] sm:text-xs font-semibold transition-all whitespace-nowrap shrink-0 ${
                is3DTilt
                  ? 'text-cyan-700 dark:text-cyan-300 border-cyan-500 ring-1 ring-cyan-500/30'
                  : 'text-cyan-700 dark:text-cyan-400 border-cyan-300 dark:border-cyan-500/40'
              }`}
              title="Toggle 2D Flat / 3D Perspective View"
            >
              <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>{is3DTilt ? '3D Tilt' : '2D Flat'}</span>
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="bg-navy-900/95 hover:bg-navy-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 px-2 py-1.5 sm:p-2.5 rounded-xl shadow-lg flex items-center gap-1 text-[10px] sm:text-xs font-semibold transition-all whitespace-nowrap shrink-0"
              title={isFullscreen ? 'Exit Fullscreen Map' : 'Fullscreen Map'}
              aria-label={isFullscreen ? 'Exit Fullscreen Map' : 'Fullscreen Map'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            </button>
          </div>
        </div>

        {/* Bottom Floating Cursor Coordinate & Live Traffic HUD (leaves room for bottom-right attribution) */}
        <div className="absolute bottom-5 sm:bottom-6 left-2.5 sm:left-4 right-2.5 sm:right-4 z-[600] flex flex-col md:flex-row items-start md:items-center justify-between gap-2 sm:gap-3 bg-navy-900/95 backdrop-blur-md px-3 py-2 sm:px-4 sm:py-3 rounded-xl border border-slate-200/90 dark:border-slate-700/80 shadow-xl text-[11px] sm:text-xs">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="p-1.5 sm:p-2 rounded-lg bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-500/40 text-cyan-600 dark:text-cyan-400 shrink-0">
              <Navigation className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-slate-500 dark:text-slate-400 text-[9px] sm:text-[10px] uppercase font-mono">Cursor Coordinates</div>
              <div className="text-slate-900 dark:text-slate-200 font-mono font-medium truncate tabular-nums">
                {cursorCoords
                  ? `${Math.abs(cursorCoords.lat)}° ${cursorCoords.lat >= 0 ? 'N' : 'S'}, ${Math.abs(cursorCoords.lng)}° ${cursorCoords.lng >= 0 ? 'E' : 'W'}`
                  : 'Tap or hover map to inspect'}
              </div>
            </div>
          </div>

          {hoverInfo ? (
            <div className="grid grid-cols-2 sm:flex sm:items-center gap-x-3 gap-y-1.5 sm:gap-4 w-full md:w-auto sm:flex-wrap tabular-nums">
              <div className="sm:border-l sm:border-slate-200 sm:dark:border-slate-700 sm:pl-3 min-w-0">
                <span className="text-slate-500 dark:text-slate-400 text-[9px] sm:text-[10px] block">Nearby Road</span>
                <span className="text-cyan-700 dark:text-cyan-300 font-semibold truncate block">{hoverInfo.roadName}</span>
              </div>
              <div className="sm:border-l sm:border-slate-200 sm:dark:border-slate-700 sm:pl-3">
                <span className="text-slate-500 dark:text-slate-400 text-[9px] sm:text-[10px] block">Est. Speed</span>
                <span className="text-slate-900 dark:text-slate-100 font-semibold">{hoverInfo.speed} km/h</span>
              </div>
              <div className="sm:border-l sm:border-slate-200 sm:dark:border-slate-700 sm:pl-3">
                <span className="text-slate-500 dark:text-slate-400 text-[9px] sm:text-[10px] block">Density</span>
                <span className="text-slate-900 dark:text-slate-100 font-semibold">{hoverInfo.density} veh/km</span>
              </div>
              <div className="sm:border-l sm:border-slate-200 sm:dark:border-slate-700 sm:pl-3">
                <span className="text-slate-500 dark:text-slate-400 text-[9px] sm:text-[10px] block">Congestion</span>
                <span
                  className="inline-block px-2 py-0.5 rounded-md text-[10px] sm:text-[11px] font-bold text-slate-950"
                  style={{ backgroundColor: hoverInfo.color }}
                >
                  {hoverInfo.congestionPct}% ({hoverInfo.level})
                </span>
              </div>
            </div>
          ) : (
            <div className="text-slate-500 dark:text-slate-400 italic text-[10px] sm:text-[11px] flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-500 animate-pulse shrink-0" />
              <span>Tap or hover roads to view speed and congestion</span>
            </div>
          )}
        </div>
      </div>

      {/* Direct Google Maps Navigation Bar (Directly Below Map) */}
      {activeRoute && gmapsNavigateUrl && gmapsPreviewUrl ? (
        <div className="p-3.5 sm:p-4 rounded-2xl bg-navy-850 border border-slate-200 dark:border-slate-700/80 shadow-sm space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <span className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/40 shrink-0">
                <Navigation className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-bold font-mono uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                    Google Maps Live Navigation
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded text-[9px] font-bold text-slate-950 uppercase"
                    style={{ backgroundColor: activeRoute.congestion_color }}
                  >
                    {activeRoute.congestion_level} ({activeRoute.congestion_percentage}%)
                  </span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                  {activeRoute.route_name}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                  {originLabel && destinationLabel ? `${originLabel} → ${destinationLabel} • ` : ''}
                  {activeRoute.distance_km} km
                  {activeRoute.predicted_duration_minutes ? ` • Est. ${activeRoute.predicted_duration_minutes} min` : ''}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
              <a
                href={gmapsNavigateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="justify-center bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-all shadow-sm flex items-center gap-2 whitespace-nowrap active:scale-[0.98]"
              >
                <Navigation className="w-4 h-4 shrink-0" />
                <span>Start in Google Maps</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-90" />
              </a>
              <a
                href={gmapsPreviewUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="justify-center bg-navy-900 hover:bg-navy-800 border border-slate-300 dark:border-slate-700 hover:border-cyan-500/60 text-slate-800 dark:text-slate-200 font-semibold px-3.5 py-2.5 rounded-xl text-xs transition-all flex items-center gap-1.5 whitespace-nowrap"
              >
                <MapPin className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                <span>View Directions</span>
              </a>
              {onClearRoutes && (
                <button
                  type="button"
                  onClick={onClearRoutes}
                  className="justify-center bg-navy-900 hover:bg-red-50 dark:hover:bg-red-950/40 border border-slate-300 dark:border-slate-700 hover:border-red-400 text-slate-700 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 font-semibold px-3 py-2.5 rounded-xl text-xs transition-all flex items-center gap-1 whitespace-nowrap"
                  title="Clear active route"
                >
                  <X className="w-3.5 h-3.5 shrink-0" />
                  <span>Clear</span>
                </button>
              )}
            </div>
          </div>

          {activeRoutes.length > 1 && (
            <div className="flex items-center gap-1.5 flex-wrap pt-2.5 border-t border-slate-200/80 dark:border-slate-800">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mr-1">
                Select Route:
              </span>
              {activeRoutes.map((r, i) => {
                const isCurrent = r.route_id === activeRoute.route_id;
                return (
                  <button
                    key={r.route_id}
                    type="button"
                    onClick={() => handleSelectRoutePill(r.route_id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all flex items-center gap-1.5 ${
                      isCurrent
                        ? 'bg-cyan-600 text-white shadow-sm'
                        : 'bg-navy-900 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/60'
                    }`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: r.congestion_color }}
                    />
                    <span>Route {i + 1}</span>
                    {r.is_recommended && <span title="Recommended">★</span>}
                    <span className="opacity-80 tabular-nums">{r.distance_km} km</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="p-3 sm:p-3.5 rounded-2xl bg-navy-850 border border-slate-200 dark:border-slate-700/80 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 text-xs text-slate-600 dark:text-slate-300 min-w-0">
            <MapPin className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span className="truncate">
              {pinnedCoords
                ? `Selected point: ${pinnedCoords.lat.toFixed(4)}, ${pinnedCoords.lng.toFixed(4)}`
                : 'Tap any road on the map or run a route prediction to launch Google Maps directly.'}
            </span>
          </div>
          <a
            href={gmapsLocationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="justify-center bg-navy-900 hover:bg-navy-800 border border-slate-300 dark:border-slate-700 hover:border-emerald-500/60 text-slate-800 dark:text-slate-200 font-semibold px-3.5 py-2 rounded-xl text-xs transition-all flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Navigation className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Open in Google Maps</span>
            <ExternalLink className="w-3 h-3 shrink-0 opacity-80" />
          </a>
        </div>
      )}
    </div>
  );
};
