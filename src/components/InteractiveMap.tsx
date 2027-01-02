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
  Loader2,
  Check,
  Box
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

type BasemapKey = 'esri' | 'osm' | 'light' | 'vector';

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
  onRequestGps?: () => void;
  isTrackingGps?: boolean;
  defaultBasemap?: BasemapKey;
  onClearRoutes?: () => void;
}

interface TileSpec {
  url: string;
  fallbackUrl?: string;
  maxNativeZoom: number;
  maxZoom: number;
  attribution: string;
  opacity?: number;
  pane: 'imageryPane' | 'labelsPane';
  allowRetina?: boolean;
}

interface BasemapConfig {
  label: string;
  description: string;
  swatch: string;
  darkCasing: boolean;
  layers: TileSpec[];
}

const LAYER_STORAGE_KEY = 'future_traffic_map_layer';
const HD_STORAGE_KEY = 'future_traffic_map_hd';
const ESRI_ATTR = 'Tiles &copy; Esri, Maxar &mdash; OSM';

// HD Hybrid Satellite default: Esri World Imagery Clarity (dramatically sharper, zero haze across India!)
// with instant fallback to standard World_Imagery for z=18-19 rooftop tiles where Clarity returns 404.
// Only pure imagery uses detectRetina so road names & highway shields stay crisp and FULL-SIZE on phones!
const BASEMAP_CONFIGS: Record<BasemapKey, BasemapConfig> = {
  esri: {
    label: 'Hybrid',
    description: 'HD Satellite + roads & labels',
    swatch: 'linear-gradient(135deg, #1d4ed8 0%, #166534 55%, #a16207 100%)',
    darkCasing: true,
    layers: [
      {
        url: 'https://clarity.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        fallbackUrl: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        maxNativeZoom: 19,
        maxZoom: 20,
        attribution: ESRI_ATTR,
        pane: 'imageryPane',
        allowRetina: true
      },
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',
        maxNativeZoom: 18,
        maxZoom: 20,
        attribution: '',
        opacity: 0.96,
        pane: 'labelsPane',
        allowRetina: false
      },
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        maxNativeZoom: 17,
        maxZoom: 20,
        attribution: '',
        opacity: 1,
        pane: 'labelsPane',
        allowRetina: false
      }
    ]
  },
  osm: {
    label: 'Streets',
    description: 'Detailed highways & streets',
    swatch: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 55%, #93c5fd 100%)',
    darkCasing: false,
    layers: [
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        maxNativeZoom: 17,
        maxZoom: 20,
        attribution: ESRI_ATTR,
        pane: 'imageryPane',
        allowRetina: false
      }
    ]
  },
  light: {
    label: 'Light',
    description: 'Clean terrain & boundaries',
    swatch: 'linear-gradient(135deg, #f8fafc 0%, #cbd5e1 60%, #bae6fd 100%)',
    darkCasing: false,
    layers: [
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',
        maxNativeZoom: 17,
        maxZoom: 20,
        attribution: ESRI_ATTR,
        pane: 'imageryPane',
        allowRetina: false
      }
    ]
  },
  vector: {
    label: 'Dark',
    description: 'Low-glare night mode',
    swatch: 'linear-gradient(135deg, #0f172a 0%, #1e293b 60%, #334155 100%)',
    darkCasing: true,
    layers: [
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        maxNativeZoom: 16,
        maxZoom: 20,
        attribution: ESRI_ATTR,
        pane: 'imageryPane',
        allowRetina: false
      },
      {
        url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}',
        maxNativeZoom: 16,
        maxZoom: 20,
        attribution: '',
        pane: 'labelsPane',
        allowRetina: false
      }
    ]
  }
};

const LAYER_ORDER: BasemapKey[] = ['esri', 'osm', 'light', 'vector'];

const INDIA_BOUNDS: L.LatLngBoundsExpression = [
  [6.7, 68.1],
  [35.8, 97.4]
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

function readStoredLayer(fallback: BasemapKey): BasemapKey {
  try {
    const saved = localStorage.getItem(LAYER_STORAGE_KEY) as BasemapKey | null;
    if (saved && saved in BASEMAP_CONFIGS) return saved;
  } catch {
    // Storage unavailable
  }
  return fallback;
}

function getIndiaPadding(isNarrow: boolean): { paddingTopLeft: L.PointTuple; paddingBottomRight: L.PointTuple } {
  return isNarrow
    ? { paddingTopLeft: [14, 52], paddingBottomRight: [46, 62] }
    : { paddingTopLeft: [44, 58], paddingBottomRight: [66, 68] };
}

function getRoutePadding(isNarrow: boolean): { paddingTopLeft: L.PointTuple; paddingBottomRight: L.PointTuple } {
  return isNarrow
    ? { paddingTopLeft: [32, 62], paddingBottomRight: [56, 76] }
    : { paddingTopLeft: [68, 68], paddingBottomRight: [80, 80] };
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
  onRequestGps,
  isTrackingGps = false,
  defaultBasemap,
  onClearRoutes
}) => {
  const { isDark } = useTheme();
  const mapWrapperRef = useRef<HTMLDivElement>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);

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
  const [isLayersOpen, setIsLayersOpen] = useState(false);
  const [isLegendOpen, setIsLegendOpen] = useState(false);
  const [hdMode, setHdMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(HD_STORAGE_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const hdModeRef = useRef<boolean>(hdMode);
  hdModeRef.current = hdMode;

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

  // Always default to Google-Maps-style Hybrid Satellite ('esri') unless the user picked another layer!
  const [activeBasemap, setActiveBasemap] = useState<BasemapKey>(() =>
    readStoredLayer(defaultBasemap ?? 'esri')
  );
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

  useEffect(() => {
    localStorage.removeItem('future_traffic_custom_key');
    localStorage.removeItem('future_traffic_custom_provider');
  }, []);

  const mountBasemapLayers = (key: BasemapKey, enableHd = hdModeRef.current) => {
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
        opacity: spec.opacity ?? 1,
        pane: spec.pane,
        detectRetina: Boolean(spec.allowRetina && enableHd)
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

      layer.on('tileerror', (evt: L.TileErrorEvent) => {
        const img = evt.tile as HTMLImageElement & { _ftStage?: number };
        if (!img || !img.src) return;
        const stage = img._ftStage ?? 0;

        // Instant seamless fallback from Esri Clarity (404 at z>=18 in smaller towns) to World_Imagery
        if (stage === 0 && spec.fallbackUrl && img.src.includes('clarity.maptiles.arcgis.com')) {
          img._ftStage = 1;
          img.src = img.src.replace(
            'https://clarity.maptiles.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/',
            'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/'
          );
          return;
        }

        // Single delayed retry for transient mobile network drops
        if (stage < 2) {
          img._ftStage = 2;
          const origSrc = img.src;
          window.setTimeout(() => {
            if (img.isConnected) {
              img.src = origSrc.includes('?') ? `${origSrc}&r=1` : `${origSrc}?r=1`;
            }
          }, 1400);
        }
      });

      layer.addTo(tileGroup);
    });
  };

  // Initialize Leaflet Map once
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const initialKey = activeBasemapRef.current;
    const isNarrow = window.innerWidth < 640;

    const map = L.map(mapContainerRef.current, {
      center: [21.8, 78.9629],
      zoom: isNarrow ? 4 : 5,
      minZoom: 3,
      maxZoom: 20,
      zoomSnap: 1,
      zoomDelta: 1,
      zoomControl: false,
      attributionControl: true,
      preferCanvas: false,
      worldCopyJump: false
    });

    // Separate panes so vivid contrast/saturation boosts ONLY imagery — never road labels or routes
    const imageryPane = map.createPane('imageryPane');
    imageryPane.style.zIndex = '200';
    const labelsPane = map.createPane('labelsPane');
    labelsPane.style.zIndex = '390';
    labelsPane.style.pointerEvents = 'none';
    const corridorPane = map.createPane('corridorPane');
    corridorPane.style.zIndex = '410';
    const routePane = map.createPane('routePane');
    routePane.style.zIndex = '420';

    L.control.zoom({ position: 'bottomright' }).addTo(map);
    L.control.scale({ position: 'bottomleft', imperial: false, metric: true, maxWidth: 96 }).addTo(map);
    map.attributionControl.setPrefix(false);

    tileGroupRef.current = L.layerGroup().addTo(map);
    corridorsGroupRef.current = L.layerGroup().addTo(map);
    routesGroupRef.current = L.layerGroup().addTo(map);
    endpointsGroupRef.current = L.layerGroup().addTo(map);
    poiGroupRef.current = L.layerGroup().addTo(map);
    gpsGroupRef.current = L.layerGroup().addTo(map);

    mapRef.current = map;
    mountBasemapLayers(initialKey);

    map.fitBounds(INDIA_BOUNDS, {
      ...getIndiaPadding(isNarrow),
      animate: false
    });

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
      setIsLayersOpen(false);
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

  // Only swap Light <-> Dark when theme changes if user explicitly chose Light or Dark (keeps Hybrid Satellite untouched!)
  useEffect(() => {
    if (!mapRef.current) return;
    const current = activeBasemapRef.current;
    if (current !== 'vector' && current !== 'light') return;
    const target: BasemapKey = isDark ? 'vector' : 'light';
    if (current === target) return;
    activeBasemapRef.current = target;
    setActiveBasemap(target);
    mountBasemapLayers(target);
  }, [isDark]);

  // Synchronous route + corridor + A/B pin rendering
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
        const isDarkBg = BASEMAP_CONFIGS[activeBasemap].darkCasing;
        STATIC_INDIA_CORRIDORS.forEach((corridor) => {
          const pts = toLatLngs(corridor.coords);
          if (pts.length < 2) return;
          // Crisp high-contrast outline so highways read cleanly on Hybrid Satellite imagery
          L.polyline(pts, {
            pane: 'corridorPane',
            color: isDarkBg ? '#020617' : '#FFFFFF',
            weight: 6.2,
            opacity: 0.72,
            lineCap: 'round',
            lineJoin: 'round',
            interactive: false
          }).addTo(corridorsGroup);
          L.polyline(pts, {
            pane: 'corridorPane',
            color: corridor.color,
            weight: 3.6,
            opacity: 0.94,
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
      const color = route.congestion_color || (route.is_recommended ? '#0EA5E9' : '#F59E0B');

      L.polyline(pts, {
        pane: 'routePane',
        color: casingColor,
        weight: isPrimary ? 11 : 7.5,
        opacity: isPrimary ? 0.94 : 0.78,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false
      }).addTo(routesGroup);

      L.polyline(pts, {
        pane: 'routePane',
        color,
        weight: isPrimary ? 14 : 9,
        opacity: isPrimary ? 0.25 : 0.14,
        lineCap: 'round',
        lineJoin: 'round',
        interactive: false
      }).addTo(routesGroup);

      const line = L.polyline(pts, {
        pane: 'routePane',
        color,
        weight: isPrimary ? 6.2 : 3.8,
        opacity: isPrimary ? 1 : 0.85,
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

      // Crisp Google-Maps-style origin circle & red destination pin
      const startIcon = L.divIcon({
        className: 'ft-div-icon',
        html: `<div style="width:24px;height:24px;border-radius:9999px;background:#10B981;color:#fff;border:2.5px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:800;">A</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const endIcon = L.divIcon({
        className: 'ft-div-icon',
        html: `<div style="position:relative;width:30px;height:36px;display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 3px 6px rgba(0,0,0,0.5));">
          <div style="width:26px;height:26px;border-radius:9999px;background:#EA4335;color:#fff;border:2px solid #fff;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;">B</div>
          <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:8px solid #EA4335;margin-top:-2px;"></div>
        </div>`,
        iconSize: [30, 36],
        iconAnchor: [15, 34]
      });

      L.marker(startPt, { icon: startIcon, zIndexOffset: 500 })
        .bindPopup(`<div style="font-size:11px;"><strong>Origin (A)</strong><div>${escapeHtml(originLabel || 'Start')}</div></div>`)
        .addTo(endpointsGroup);

      L.marker(endPt, { icon: endIcon, zIndexOffset: 510 })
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
          maxZoom: 15,
          animate: !isInitialMountFit,
          duration: 0.55
        });
      }
    }
  }, [activeRoutes, effectiveSelectedRouteId, showCorridors, activeBasemap, originLabel, destinationLabel]);

  // Handle selectedLocation focus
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
    const targetZoom = zoom ?? 13.5;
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

  // Handle Public Places / POI Markers (colored pins like Google Maps!)
  useEffect(() => {
    const map = mapRef.current;
    const poiGroup = poiGroupRef.current;
    if (!map || !poiGroup) return;

    poiGroup.clearLayers();
    if (!Array.isArray(poiMarkers) || poiMarkers.length === 0) return;

    const getPoiColor = (cat: string) => {
      const c = cat.toLowerCase();
      if (c.includes('hospital') || c.includes('clinic')) return '#EF4444';
      if (c.includes('fuel') || c.includes('petrol')) return '#0EA5E9';
      if (c.includes('restaurant') || c.includes('cafe') || c.includes('food')) return '#F97316';
      if (c.includes('hotel')) return '#A855F7';
      if (c.includes('temple') || c.includes('worship')) return '#F59E0B';
      return '#10B981';
    };

    const bounds = L.latLngBounds([]);
    poiMarkers.forEach((p) => {
      const pinColor = getPoiColor(p.category);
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
        html: `<div style="width:20px;height:20px;border-radius:9999px;background:${pinColor};border:2px solid #fff;box-shadow:0 3px 8px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;"><span style="width:6px;height:6px;border-radius:9999px;background:#fff;"></span></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10]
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

  // Handle Live User GPS Pulsing Blue Dot + Accuracy Ring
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
          color: '#4285F4',
          weight: 1.5,
          opacity: 0.55,
          fillColor: '#4285F4',
          fillOpacity: 0.16,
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
        html: `<div class="relative flex items-center justify-center w-8 h-8"><span class="absolute inline-flex w-full h-full rounded-full bg-blue-500/45 animate-ping"></span><span class="absolute inline-flex w-6 h-6 rounded-full bg-blue-500/25"></span><span class="relative inline-flex w-3.5 h-3.5 rounded-full bg-[#1A73E8] border-2 border-white shadow-md"></span></div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });
      gpsMarkerRef.current = L.marker(pos, { icon, zIndexOffset: 900 })
        .bindPopup(html)
        .addTo(gpsGroup);
    }
  }, [gpsLocation]);

  // Fullscreen sync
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
      // Mobile Safari fallback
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

  const handleGpsButton = () => {
    if (gpsLocation && mapRef.current) {
      mapRef.current.flyTo([gpsLocation.lat, gpsLocation.lon], 15, { duration: 0.65 });
      return;
    }
    if (onRequestGps) {
      onRequestGps();
    }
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
    setIsLayersOpen(false);
    if (key === activeBasemapRef.current) return;
    activeBasemapRef.current = key;
    setActiveBasemap(key);
    try {
      localStorage.setItem(LAYER_STORAGE_KEY, key);
    } catch {
      // Ignore storage quota errors
    }
    mountBasemapLayers(key);
  };

  const toggleHdMode = () => {
    const next = !hdModeRef.current;
    hdModeRef.current = next;
    setHdMode(next);
    try {
      localStorage.setItem(HD_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage quota errors
    }
    mountBasemapLayers(activeBasemapRef.current, next);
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
      {/* Interactive Google-Maps-Style Hybrid Satellite Map Card */}
      <div
        ref={mapWrapperRef}
        className={`relative w-full ${
          isFullscreen
            ? 'fixed inset-0 z-[100] h-screen w-screen rounded-none border-0'
            : `${heightClass} rounded-2xl border border-slate-700/60 dark:border-cyan-500/25 shadow-elevated`
        } overflow-hidden bg-[#0b192c]`}
      >
        {/* Optional CSS 3D Perspective Stage */}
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

        {/* Top-Left Compact Traffic Legend Pill (Leaves 90%+ of Hybrid Satellite unobstructed!) */}
        <div className="pointer-events-auto absolute top-2.5 left-2.5 z-[600] flex flex-col items-start gap-1.5 max-w-[240px]">
          <div className="bg-slate-900/80 backdrop-blur-md rounded-full border border-white/20 shadow-lg overflow-hidden">
            <button
              type="button"
              onClick={() => setIsLegendOpen((prev) => !prev)}
              className="px-3 py-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-white hover:bg-white/10 transition-colors"
              aria-expanded={isLegendOpen}
            >
              <Activity className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>{BASEMAP_CONFIGS[activeBasemap].label}</span>
              {activeBasemap === 'esri' && hdMode && (
                <span className="px-1 py-0.2 rounded bg-cyan-500/25 border border-cyan-400/50 text-[8.5px] font-extrabold text-cyan-300 leading-tight">
                  HD
                </span>
              )}
              <span className="text-white/40">•</span>
              <span className="text-[10px] text-slate-200">Legend</span>
              {isLegendOpen ? (
                <ChevronUp className="w-3.5 h-3.5 text-slate-300" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 text-slate-300" />
              )}
            </button>
          </div>

          {isLegendOpen && (
            <div className="bg-slate-900/90 backdrop-blur-md rounded-xl border border-white/20 shadow-xl p-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[10px] text-slate-100">
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981] shrink-0" />
                <span>Low (&lt;30%)</span>
              </div>
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B] shrink-0" />
                <span>Moderate</span>
              </div>
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F97316] shrink-0" />
                <span>Heavy</span>
              </div>
              <div className="flex items-center gap-1.5 whitespace-nowrap">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EF4444] shrink-0" />
                <span>Severe</span>
              </div>
            </div>
          )}

          {isTilesLoading && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/85 border border-cyan-400/40 text-[10px] font-semibold text-cyan-300 shadow">
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Loading imagery...</span>
            </div>
          )}
        </div>

        {/* Right-Edge Google-Maps-Style Circular Action Stack */}
        <div className="pointer-events-auto absolute top-2.5 right-2.5 z-[650] flex flex-col items-end gap-2">
          {/* Map Layers Button + Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setIsLayersOpen((prev) => !prev)}
              className={`w-10 h-10 rounded-full shadow-lg border flex items-center justify-center transition-all backdrop-blur-md ${
                isLayersOpen
                  ? 'bg-teal-600 text-white border-teal-300'
                  : 'bg-[#0f4c5c]/90 hover:bg-[#136073] text-white border-white/25'
              }`}
              title="Map type (Hybrid, Streets, Light, Dark)"
              aria-label="Change map layer"
            >
              <Layers className="w-4 h-4" />
            </button>

            {isLayersOpen && (
              <div className="absolute right-12 top-0 w-56 bg-slate-900/95 backdrop-blur-md rounded-2xl border border-white/20 shadow-2xl p-2 space-y-1">
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span>Map Type</span>
                  <button
                    type="button"
                    onClick={() => setIsLayersOpen(false)}
                    className="text-slate-400 hover:text-white"
                    aria-label="Close map layers"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                {LAYER_ORDER.map((key) => {
                  const cfg = BASEMAP_CONFIGS[key];
                  const active = activeBasemap === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => switchBasemap(key)}
                      className={`w-full px-2 py-1.5 rounded-xl flex items-center gap-2.5 text-left transition-all ${
                        active
                          ? 'bg-cyan-500/20 border border-cyan-400/50 text-white'
                          : 'border border-transparent hover:bg-white/10 text-slate-200'
                      }`}
                    >
                      <span
                        className="w-8 h-8 rounded-lg border border-white/30 shrink-0 shadow-inner"
                        style={{ background: cfg.swatch }}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-bold leading-tight">{cfg.label}</span>
                        <span className="block text-[10px] text-slate-400 truncate">{cfg.description}</span>
                      </span>
                      {active && <Check className="w-4 h-4 text-cyan-400 shrink-0" />}
                    </button>
                  );
                })}
                <div className="pt-1.5 mt-1 border-t border-white/15">
                  <button
                    type="button"
                    onClick={toggleHdMode}
                    className="w-full px-2.5 py-1.5 rounded-xl flex items-center justify-between gap-2 text-left hover:bg-white/10 transition-all"
                  >
                    <span>
                      <span className="block text-[11px] font-bold text-white">HD Retina Clarity</span>
                      <span className="block text-[9.5px] text-slate-400">2x sharper satellite (uses more data)</span>
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        hdMode
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-slate-700 text-slate-300'
                      }`}
                    >
                      {hdMode ? 'ON' : 'OFF'}
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={resetToAllIndia}
            className="w-10 h-10 rounded-full bg-slate-900/85 hover:bg-slate-800 text-emerald-300 border border-white/25 shadow-lg backdrop-blur-md flex items-center justify-center transition-all"
            title="Show All of India"
            aria-label="Show All of India"
          >
            <MapIcon className="w-4 h-4" />
          </button>

          {(gpsLocation || onRequestGps) && (
            <button
              type="button"
              onClick={handleGpsButton}
              className={`w-10 h-10 rounded-full shadow-lg border backdrop-blur-md flex items-center justify-center transition-all ${
                gpsLocation || isTrackingGps
                  ? 'bg-[#1A73E8] hover:bg-blue-500 text-white border-blue-300'
                  : 'bg-slate-900/85 hover:bg-slate-800 text-cyan-300 border-white/25'
              }`}
              title={gpsLocation ? 'Recenter on your live GPS location' : 'Show my live GPS location'}
              aria-label="My GPS location"
            >
              <LocateFixed className={`w-4 h-4 ${isTrackingGps ? 'animate-pulse' : ''}`} />
            </button>
          )}

          <button
            type="button"
            onClick={toggleTilt}
            className={`w-10 h-10 rounded-full shadow-lg border backdrop-blur-md flex items-center justify-center text-[10px] font-extrabold transition-all ${
              is3DTilt
                ? 'bg-cyan-600 text-white border-cyan-300'
                : 'bg-slate-900/85 hover:bg-slate-800 text-cyan-300 border-white/25'
            }`}
            title="Toggle 2D Flat / 3D Perspective View"
            aria-label="Toggle 2D or 3D view"
          >
            {is3DTilt ? <Box className="w-4 h-4" /> : '3D'}
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            className="w-10 h-10 rounded-full bg-slate-900/85 hover:bg-slate-800 text-white border border-white/25 shadow-lg backdrop-blur-md flex items-center justify-center transition-all"
            title={isFullscreen ? 'Exit Fullscreen Map' : 'Fullscreen Map'}
            aria-label={isFullscreen ? 'Exit Fullscreen Map' : 'Fullscreen Map'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Ultra-Compact Bottom Status Pill (Keeps Google-Maps-style open canvas!) */}
        <div className="pointer-events-none absolute bottom-2 left-2.5 right-14 sm:right-16 z-[600] flex items-center">
          <div className="pointer-events-auto inline-flex items-center gap-2 sm:gap-3 flex-wrap max-w-full bg-slate-900/86 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/20 shadow-xl text-[10px] sm:text-[11px] text-slate-100 tabular-nums">
            <span className="flex items-center gap-1.5 font-mono font-medium whitespace-nowrap">
              <Navigation className="w-3 h-3 text-cyan-400 shrink-0" />
              {cursorCoords
                ? `${Math.abs(cursorCoords.lat).toFixed(3)}°${cursorCoords.lat >= 0 ? 'N' : 'S'}, ${Math.abs(cursorCoords.lng).toFixed(3)}°${cursorCoords.lng >= 0 ? 'E' : 'W'}`
                : 'Tap any road to inspect'}
            </span>
            {hoverInfo && (
              <>
                <span className="hidden sm:inline text-white/30">|</span>
                <span className="font-semibold text-white whitespace-nowrap">{hoverInfo.speed} km/h</span>
                <span className="hidden sm:inline text-slate-300 whitespace-nowrap">{hoverInfo.density} veh/km</span>
                <span
                  className="px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold text-slate-950 whitespace-nowrap"
                  style={{ backgroundColor: hoverInfo.color }}
                >
                  {hoverInfo.congestionPct}% {hoverInfo.level}
                </span>
              </>
            )}
          </div>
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
