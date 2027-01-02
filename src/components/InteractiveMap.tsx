import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { useTheme } from '../context/ThemeContext';
import { apiFetch } from '../api';
import { buildGoogleMapsDirectionsUrl, buildGoogleMapsLocationUrl } from '../utils/googleMaps';
import { Layers, Activity, Navigation, ExternalLink, MapPin, Map as MapIcon, Maximize2, Minimize2, X } from 'lucide-react';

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

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Certified permanent watermark-free basemaps
const BASEMAP_STYLES: Record<BasemapKey, { label: string; style: any }> = {
  vector: {
    label: 'Dark',
    style: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json'
  },
  light: {
    label: 'Light',
    style: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json'
  },
  esri: {
    label: 'Canvas',
    style: {
      version: 8,
      sources: {
        'esri-base': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}'
          ],
          tileSize: 256,
          attribution: 'Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ'
        },
        'esri-ref': {
          type: 'raster',
          tiles: [
            'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
          ],
          tileSize: 256
        }
      },
      layers: [
        { id: 'esri-base-layer', type: 'raster', source: 'esri-base', minzoom: 0, maxzoom: 18 },
        { id: 'esri-ref-layer', type: 'raster', source: 'esri-ref', minzoom: 0, maxzoom: 18 }
      ]
    }
  },
  osm: {
    label: 'Streets',
    style: {
      version: 8,
      sources: {
        'osm-base': {
          type: 'raster',
          tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
          tileSize: 256,
          attribution: '&copy; OpenStreetMap contributors'
        }
      },
      layers: [
        { id: 'osm-base-layer', type: 'raster', source: 'osm-base', minzoom: 0, maxzoom: 19 }
      ]
    }
  }
};

function hasValidCoords(route: RouteData): boolean {
  return Array.isArray(route.coordinates) && route.coordinates.length >= 2;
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
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const gpsMarkerRef = useRef<maplibregl.Marker | null>(null);
  const poiMarkersRef = useRef<maplibregl.Marker[]>([]);
  const endpointMarkersRef = useRef<maplibregl.Marker[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const activeRoutesRef = useRef<RouteData[]>(activeRoutes);
  activeRoutesRef.current = activeRoutes;

  const showCorridorsRef = useRef<boolean>(showCorridors);
  showCorridorsRef.current = showCorridors;

  const [internalSelectedRouteId, setInternalSelectedRouteId] = useState<string | null>(null);
  const effectiveSelectedRouteId =
    selectedRouteId ??
    internalSelectedRouteId ??
    activeRoutes.find((r) => r.is_recommended)?.route_id ??
    activeRoutes[0]?.route_id ??
    null;
  const selectedRouteIdRef = useRef<string | null>(effectiveSelectedRouteId);
  selectedRouteIdRef.current = effectiveSelectedRouteId;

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
  const [tiltAngle, setTiltAngle] = useState(48);

  // Purge any stale legacy keys from localStorage to ensure permanent key-free operation
  useEffect(() => {
    localStorage.removeItem('future_traffic_custom_key');
    localStorage.removeItem('future_traffic_custom_provider');
  }, []);

  const clearEndpointMarkers = () => {
    endpointMarkersRef.current.forEach((m) => m.remove());
    endpointMarkersRef.current = [];
  };

  const removeCorridorsOverlay = (map: maplibregl.Map) => {
    try {
      if (map.getLayer('traffic-line-layer')) map.removeLayer('traffic-line-layer');
      if (map.getLayer('traffic-glow-layer')) map.removeLayer('traffic-glow-layer');
      if (map.getSource('traffic-corridors')) map.removeSource('traffic-corridors');
    } catch {
      // Style may be mid-transition
    }
  };

  const clearRouteLayers = (map: maplibregl.Map) => {
    try {
      for (let i = 1; i <= 5; i++) {
        if (map.getLayer(`route-line-${i}`)) map.removeLayer(`route-line-${i}`);
        if (map.getLayer(`route-glow-${i}`)) map.removeLayer(`route-glow-${i}`);
        if (map.getLayer(`route-casing-${i}`)) map.removeLayer(`route-casing-${i}`);
        if (map.getSource(`route-source-${i}`)) map.removeSource(`route-source-${i}`);
      }
    } catch {
      // Style may be mid-transition
    }
  };

  const addCorridorsOverlay = (map: maplibregl.Map) => {
    try {
      if (!showCorridorsRef.current || activeRoutesRef.current.some(hasValidCoords)) {
        removeCorridorsOverlay(map);
        return;
      }
      if (map.getSource('traffic-corridors')) return;

      const trafficCorridors = {
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            properties: { color: '#EF4444', name: 'NH 44 North-South Corridor (Srinagar – Delhi – Hyderabad – Bengaluru – Kanyakumari)', congestion: 'Major Trunk' },
            geometry: {
              type: 'LineString',
              coordinates: [
                [74.7973, 34.0837], // Srinagar
                [74.8570, 32.7266], // Jammu
                [75.8573, 30.9010], // Ludhiana
                [77.2090, 28.6139], // New Delhi
                [78.0081, 27.1767], // Agra
                [78.5799, 25.4484], // Jhansi
                [79.0882, 21.1458], // Nagpur
                [78.4867, 17.3850], // Hyderabad
                [77.5946, 12.9716], // Bengaluru
                [78.1460, 11.6643], // Salem
                [78.1198, 9.9252],  // Madurai
                [77.5385, 8.0883]   // Kanyakumari
              ]
            }
          },
          {
            type: 'Feature',
            properties: { color: '#F97316', name: 'NH 48 Western Golden Quadrilateral (Delhi – Jaipur – Ahmedabad – Mumbai – Pune – Bengaluru – Chennai)', congestion: 'Heavy Freight' },
            geometry: {
              type: 'LineString',
              coordinates: [
                [77.2090, 28.6139], // Delhi
                [75.7873, 26.9124], // Jaipur
                [73.7125, 24.5854], // Udaipur
                [72.5714, 23.0225], // Ahmedabad
                [72.8311, 21.1702], // Surat
                [72.8777, 19.0760], // Mumbai
                [73.8567, 18.5204], // Pune
                [74.4977, 15.8497], // Belagavi
                [75.1240, 15.3647], // Hubballi
                [77.5946, 12.9716], // Bengaluru
                [79.1325, 12.9165], // Vellore
                [80.2707, 13.0827]  // Chennai
              ]
            }
          },
          {
            type: 'Feature',
            properties: { color: '#F59E0B', name: 'NH 16 East Coast Corridor (Kolkata – Bhubaneswar – Visakhapatnam – Vijayawada – Chennai)', congestion: 'Moderate Flow' },
            geometry: {
              type: 'LineString',
              coordinates: [
                [88.3639, 22.5726], // Kolkata
                [85.8245, 20.2961], // Bhubaneswar
                [83.2185, 17.6868], // Visakhapatnam
                [80.6480, 16.5062], // Vijayawada
                [79.9865, 14.4426], // Nellore
                [80.2707, 13.0827]  // Chennai
              ]
            }
          },
          {
            type: 'Feature',
            properties: { color: '#10B981', name: 'NH 27 / NH 19 East-West Corridor (Ahmedabad – Lucknow – Patna – Kolkata – Guwahati)', congestion: 'Steady Flow' },
            geometry: {
              type: 'LineString',
              coordinates: [
                [72.5714, 23.0225], // Ahmedabad
                [75.8577, 22.7196], // Indore
                [77.4126, 23.2599], // Bhopal
                [80.9462, 26.8467], // Lucknow
                [85.1376, 25.5941], // Patna
                [88.3953, 26.7271], // Siliguri
                [91.7362, 26.1445]  // Guwahati
              ]
            }
          },
          {
            type: 'Feature',
            properties: { color: '#10B981', name: 'Southern Peninsular & Kerala Corridor (Mumbai – Goa – Mangaluru – Kochi – Sabarimala – Trivandrum)', congestion: 'Coastal & Hill' },
            geometry: {
              type: 'LineString',
              coordinates: [
                [72.8777, 19.0760], // Mumbai
                [73.8278, 15.4909], // Panaji
                [74.8560, 12.9141], // Mangaluru
                [75.7804, 11.2588], // Kozhikode
                [76.2673, 9.9312],  // Kochi
                [77.0804, 9.4366],  // Sabarimala
                [76.9366, 8.5241]   // Thiruvananthapuram
              ]
            }
          }
        ]
      };

      map.addSource('traffic-corridors', {
        type: 'geojson',
        data: trafficCorridors as any
      });

      map.addLayer({
        id: 'traffic-glow-layer',
        type: 'line',
        source: 'traffic-corridors',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 8,
          'line-opacity': 0.3,
          'line-blur': 3
        }
      });

      map.addLayer({
        id: 'traffic-line-layer',
        type: 'line',
        source: 'traffic-corridors',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': ['get', 'color'],
          'line-width': 4,
          'line-opacity': 0.85
        }
      });
    } catch {
      // Style may still be initializing; styledata / style.load retry will add it cleanly
    }
  };

  const renderRoutesOnMap = (
    map: maplibregl.Map,
    routes: RouteData[],
    options: { fitBounds?: boolean; forceReplace?: boolean } = {}
  ) => {
    const { fitBounds = true, forceReplace = true } = options;
    const validRoutes = (routes || []).filter(hasValidCoords);
    if (validRoutes.length === 0) return;

    // Avoid redundant re-draws during styledata events if layers are already present
    if (!forceReplace) {
      try {
        const allPresent = validRoutes.every((_, idx) => Boolean(map.getLayer(`route-line-${idx + 1}`)));
        if (allPresent) return;
      } catch {
        // Proceed to add
      }
    }

    try {
      for (let i = 1; i <= 5; i++) {
        if (map.getLayer(`route-line-${i}`)) map.removeLayer(`route-line-${i}`);
        if (map.getLayer(`route-glow-${i}`)) map.removeLayer(`route-glow-${i}`);
        if (map.getLayer(`route-casing-${i}`)) map.removeLayer(`route-casing-${i}`);
        if (map.getSource(`route-source-${i}`)) map.removeSource(`route-source-${i}`);
      }

      const activeId =
        selectedRouteIdRef.current ??
        validRoutes.find((r) => r.is_recommended)?.route_id ??
        validRoutes[0].route_id;

      // Draw non-selected routes first so the active/recommended route always sits on top
      const ordered = [...validRoutes].sort((a, b) => {
        const aScore = a.route_id === activeId ? 2 : a.is_recommended ? 1 : 0;
        const bScore = b.route_id === activeId ? 2 : b.is_recommended ? 1 : 0;
        return aScore - bScore;
      });

      const bounds = new maplibregl.LngLatBounds();
      const useDarkCasing = activeBasemapRef.current === 'vector' || activeBasemapRef.current === 'esri';

      ordered.forEach((route, idx) => {
        const sourceId = `route-source-${idx + 1}`;
        const casingLayerId = `route-casing-${idx + 1}`;
        const glowLayerId = `route-glow-${idx + 1}`;
        const lineLayerId = `route-line-${idx + 1}`;
        const isPrimary = route.route_id === activeId;
        const color = route.congestion_color || (route.is_recommended ? '#10B981' : '#F59E0B');

        const geojson = {
          type: 'Feature',
          properties: { color, name: route.route_name },
          geometry: { type: 'LineString', coordinates: route.coordinates }
        };

        map.addSource(sourceId, { type: 'geojson', data: geojson as any });

        // High-contrast casing outline so routes pop clearly even on busy OpenStreetMap Streets tiles
        map.addLayer({
          id: casingLayerId,
          type: 'line',
          source: sourceId,
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: {
            'line-color': useDarkCasing ? '#020617' : '#FFFFFF',
            'line-width': isPrimary ? 10.5 : 7,
            'line-opacity': isPrimary ? 0.92 : 0.78
          }
        });

        // Soft glow layer
        map.addLayer({
          id: glowLayerId,
          type: 'line',
          source: sourceId,
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: {
            'line-color': color,
            'line-width': isPrimary ? 13 : 8,
            'line-opacity': isPrimary ? 0.35 : 0.18,
            'line-blur': 3
          }
        });

        // Main colored traffic line
        map.addLayer({
          id: lineLayerId,
          type: 'line',
          source: sourceId,
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: {
            'line-color': color,
            'line-width': isPrimary ? 6 : 3.5,
            'line-opacity': isPrimary ? 1 : 0.78
          }
        });

        route.coordinates.forEach(([lng, lat]) => {
          if (typeof lng === 'number' && typeof lat === 'number') {
            bounds.extend([lng, lat]);
          }
        });
      });

      // Place Origin (A) & Destination (B) markers for the active route
      clearEndpointMarkers();
      const primaryRoute = ordered[ordered.length - 1];
      if (primaryRoute && primaryRoute.coordinates.length >= 2) {
        const start = primaryRoute.coordinates[0];
        const end = primaryRoute.coordinates[primaryRoute.coordinates.length - 1];

        const makePin = (label: string, bg: string) => {
          const el = document.createElement('div');
          el.className = 'w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-extrabold text-white border-2 border-white shadow-lg';
          el.style.backgroundColor = bg;
          el.textContent = label;
          return el;
        };

        endpointMarkersRef.current.push(
          new maplibregl.Marker({ element: makePin('A', '#10B981') }).setLngLat([start[0], start[1]]).addTo(map),
          new maplibregl.Marker({ element: makePin('B', '#EF4444') }).setLngLat([end[0], end[1]]).addTo(map)
        );
      }

      if (fitBounds && !bounds.isEmpty()) {
        const isNarrow = window.innerWidth < 640;
        map.fitBounds(bounds, {
          padding: isNarrow
            ? { top: 120, bottom: 115, left: 45, right: 55 }
            : { top: 110, bottom: 95, left: 75, right: 75 },
          maxZoom: 14,
          duration: 950
        });
      }
    } catch {
      // Style may still be finalizing; styledata/style.load retry will render it cleanly
    }
  };

  const mapMountedRef = useRef<boolean>(false);

  // Re-applies only the active searched routes (or background heat corridors when no route is active) across ANY style switch
  const applyStyleOverlays = (map: maplibregl.Map, fitBounds = false) => {
    if (!mapMountedRef.current) return;
    const hasActiveRoutes =
      Array.isArray(activeRoutesRef.current) &&
      activeRoutesRef.current.some(hasValidCoords);

    if (hasActiveRoutes) {
      removeCorridorsOverlay(map);
      renderRoutesOnMap(map, activeRoutesRef.current, { fitBounds, forceReplace: false });
    } else if (showCorridorsRef.current) {
      addCorridorsOverlay(map);
    } else {
      removeCorridorsOverlay(map);
    }
  };

  const applyBasemapStyle = (map: maplibregl.Map, key: BasemapKey) => {
    activeBasemapRef.current = key;
    setActiveBasemap(key);
    // diff: false ensures clean swap between Carto vector styles and inline OSM/ESRI raster styles
    map.setStyle(BASEMAP_STYLES[key].style as any, { diff: false });

    const reapply = () => applyStyleOverlays(map, false);
    // Listen to both style.load and styledata, plus short safety ticks for inline raster styles
    map.once('style.load', reapply);
    window.setTimeout(reapply, 80);
    window.setTimeout(reapply, 350);
  };

  // Initialize MapLibre GL centered on All of India
  useEffect(() => {
    if (!mapContainerRef.current) return;
    mapMountedRef.current = true;

    const initialKey: BasemapKey = defaultBasemap ?? (isDark ? 'vector' : 'light');
    activeBasemapRef.current = initialKey;
    const isNarrow = window.innerWidth < 640;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: BASEMAP_STYLES[initialKey].style,
      center: [78.9629, 21.8], // Center of India (Kashmir to Kanyakumari, Gujarat to Arunachal)
      zoom: isNarrow ? 3.8 : 4.5,
      pitch: isNarrow ? 20 : 32,
      bearing: 0,
      maxPitch: 65,
      minPitch: 0
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: true, visualizePitch: true }), 'top-right');
    mapRef.current = map;

    // Permanent idempotent overlay guard whenever any style finishes updating
    // (guarantees routes stay visible across Dark, Light, Canvas, and Streets modes!)
    map.on('styledata', () => {
      applyStyleOverlays(map, false);
    });

    map.on('style.load', () => {
      applyStyleOverlays(map, false);
    });

    map.on('load', () => {
      applyStyleOverlays(map, activeRoutesRef.current.length > 0);
    });

    // Throttled probe calculation on mouse movement
    let lastProbeTime = 0;

    map.on('mousemove', (e) => {
      const { lng, lat } = e.lngLat;
      setCursorCoords({ lat: Number(lat.toFixed(4)), lng: Number(lng.toFixed(4)) });

      const now = Date.now();
      if (now - lastProbeTime > 120) {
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
      }
    });

    // Map click/tap handler for telemetry probe
    map.on('click', async (e) => {
      const { lng, lat } = e.lngLat;
      setPinnedCoords({ lat, lng });
      setCursorCoords({ lat: Number(lat.toFixed(4)), lng: Number(lng.toFixed(4)) });
      try {
        const res = await apiFetch('/api/traffic/probe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ latitude: lat, longitude: lng })
        });
        if (!res.ok) return;
        const data = await res.json();
        if (onLocationSelect) {
          onLocationSelect(data);
        }
      } catch (err) {
        console.warn('Probe error:', err);
      }
    });

    // Error fallback to ESRI Canvas if vector fails
    map.on('error', (e) => {
      if (
        (activeBasemapRef.current === 'vector' || activeBasemapRef.current === 'light') &&
        (e?.error?.message?.includes('style') || e?.error?.message?.includes('vector'))
      ) {
        console.warn('Switching to ESRI Canvas fallback due to style error:', e.error);
        applyBasemapStyle(map, 'esri');
      }
    });

    return () => {
      mapMountedRef.current = false;
      clearEndpointMarkers();
      map.remove();
    };
  }, []);

  // Automatically sync basemap with Light/Dark theme switch (without touching Canvas or Streets if user picked them)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const current = activeBasemapRef.current;
    const target: BasemapKey = isDark ? 'vector' : 'light';
    if (current === target) return;
    if (current === 'vector' || current === 'light') {
      applyBasemapStyle(map, target);
    }
  }, [isDark]);

  // Handle Dynamic Route Rendering when activeRoutes, selectedRouteId, or showCorridors changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const hasValidRoutes = activeRoutes && activeRoutes.some(hasValidCoords);
    if (!hasValidRoutes) {
      clearEndpointMarkers();
      clearRouteLayers(map);
      if (showCorridorsRef.current) {
        addCorridorsOverlay(map);
      } else {
        removeCorridorsOverlay(map);
      }
      return;
    }

    removeCorridorsOverlay(map);
    renderRoutesOnMap(map, activeRoutes, { fitBounds: true, forceReplace: true });
    const t = window.setTimeout(() => {
      removeCorridorsOverlay(map);
      renderRoutesOnMap(map, activeRoutesRef.current, { fitBounds: false, forceReplace: false });
    }, 300);
    return () => window.clearTimeout(t);
  }, [activeRoutes, effectiveSelectedRouteId, showCorridors]);

  // Handle selectedLocation flyTo (supports custom zoom and safe popup label)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!selectedLocation) {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      return;
    }
    setPinnedCoords({ lat: selectedLocation.lat, lng: selectedLocation.lon });

    map.flyTo({
      center: [selectedLocation.lon, selectedLocation.lat],
      zoom: selectedLocation.zoom ?? 12.5,
      pitch: tiltAngle,
      duration: 1200
    });

    const popupHtml = selectedLocation.name
      ? `<div style="font-size:12px;max-width:220px;"><strong>${escapeHtml(selectedLocation.name)}</strong><div style="font-size:10px;opacity:0.75;margin-top:2px;">${selectedLocation.lat.toFixed(4)}° N, ${selectedLocation.lon.toFixed(4)}° E</div></div>`
      : '';

    if (markerRef.current) {
      markerRef.current.setLngLat([selectedLocation.lon, selectedLocation.lat]);
      if (popupHtml) {
        markerRef.current.setPopup(new maplibregl.Popup({ offset: 14 }).setHTML(popupHtml));
      }
    } else {
      const el = document.createElement('div');
      el.className = 'w-5 h-5 rounded-full bg-cyan-500 border-2 border-white shadow-[0_0_12px_#06b6d4] animate-pulse';
      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([selectedLocation.lon, selectedLocation.lat]);
      if (popupHtml) {
        marker.setPopup(new maplibregl.Popup({ offset: 14 }).setHTML(popupHtml));
      }
      markerRef.current = marker.addTo(map);
    }
  }, [selectedLocation]);

  // Handle Public Places / POI Markers
  useEffect(() => {
    const map = mapRef.current;
    poiMarkersRef.current.forEach((m) => m.remove());
    poiMarkersRef.current = [];
    if (!map || !Array.isArray(poiMarkers) || poiMarkers.length === 0) return;

    const bounds = new maplibregl.LngLatBounds();
    poiMarkers.forEach((p) => {
      const el = document.createElement('div');
      el.className = 'w-4 h-4 rounded-full bg-amber-500 border-2 border-white shadow-md cursor-pointer transition-transform hover:scale-125';
      el.title = p.name;

      const gmapsUrl = buildGoogleMapsLocationUrl(p.lat, p.lon);
      const html = `
        <div style="font-size:12px;max-width:240px;line-height:1.35;">
          <div style="font-weight:700;margin-bottom:2px;">${escapeHtml(p.name)}</div>
          <div style="font-size:10px;text-transform:uppercase;color:#0284c7;font-weight:600;margin-bottom:3px;">${escapeHtml(p.category.replace(/_/g, ' '))}${p.distance_km != null ? ` • ${p.distance_km} km` : ''}</div>
          <div style="font-size:10px;opacity:0.8;">${escapeHtml(p.address)}</div>
          <a href="${gmapsUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:5px;font-size:10px;font-weight:700;color:#059669;text-decoration:none;">Open in Google Maps ↗</a>
        </div>
      `;

      const m = new maplibregl.Marker({ element: el })
        .setLngLat([p.lon, p.lat])
        .setPopup(new maplibregl.Popup({ offset: 12 }).setHTML(html))
        .addTo(map);
      poiMarkersRef.current.push(m);
      bounds.extend([p.lon, p.lat]);
    });

    if (!bounds.isEmpty() && (!activeRoutesRef.current || activeRoutesRef.current.length === 0)) {
      const isNarrow = window.innerWidth < 640;
      map.fitBounds(bounds, {
        padding: isNarrow
          ? { top: 120, bottom: 115, left: 40, right: 50 }
          : { top: 95, bottom: 90, left: 65, right: 65 },
        maxZoom: 14,
        duration: 900
      });
    }
  }, [poiMarkers]);

  // Handle User GPS Location Pulsing Blue Dot
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    if (!gpsLocation) {
      if (gpsMarkerRef.current) {
        gpsMarkerRef.current.remove();
        gpsMarkerRef.current = null;
      }
      return;
    }

    const html = `<div style="font-size:11px;"><strong>Your GPS Location</strong><div style="font-size:10px;opacity:0.75;">${gpsLocation.lat.toFixed(5)}° N, ${gpsLocation.lon.toFixed(5)}° E${gpsLocation.accuracy ? ` (±${Math.round(gpsLocation.accuracy)} m)` : ''}</div></div>`;
    if (gpsMarkerRef.current) {
      gpsMarkerRef.current.setLngLat([gpsLocation.lon, gpsLocation.lat]);
      gpsMarkerRef.current.setPopup(new maplibregl.Popup({ offset: 12 }).setHTML(html));
    } else {
      const el = document.createElement('div');
      el.className = 'w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow-[0_0_0_6px_rgba(37,99,235,0.28)]';
      gpsMarkerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([gpsLocation.lon, gpsLocation.lat])
        .setPopup(new maplibregl.Popup({ offset: 12 }).setHTML(html))
        .addTo(map);
    }
  }, [gpsLocation]);

  // Sync fullscreen state with native browser Fullscreen API
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
      window.setTimeout(() => mapRef.current?.resize(), 120);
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
      window.setTimeout(() => mapRef.current?.resize(), 120);
      return next;
    });
  };

  const toggleTilt = () => {
    const map = mapRef.current;
    if (!map) return;
    const nextTilt = tiltAngle === 48 ? 15 : tiltAngle === 15 ? 60 : 48;
    setTiltAngle(nextTilt);
    map.easeTo({ pitch: nextTilt, duration: 800 });
  };

  const resetToAllIndia = () => {
    const map = mapRef.current;
    if (!map) return;
    const isNarrow = window.innerWidth < 640;
    map.fitBounds(
      [
        [68.1, 6.7], // Southwest India (Gujarat / Kerala / Kanyakumari)
        [97.4, 35.8] // Northeast / North India (Ladakh / Arunachal Pradesh)
      ],
      {
        padding: isNarrow
          ? { top: 90, bottom: 95, left: 20, right: 32 }
          : { top: 75, bottom: 75, left: 50, right: 55 },
        duration: 950
      }
    );
    map.easeTo({ pitch: isNarrow ? 20 : 32, bearing: 0, duration: 800 });
    setTiltAngle(isNarrow ? 20 : 32);
  };

  const switchBasemap = (key: BasemapKey) => {
    const map = mapRef.current;
    if (!map || key === activeBasemapRef.current) return;
    applyBasemapStyle(map, key);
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
      {/* Interactive 3D Map Card */}
      <div
        ref={mapWrapperRef}
        className={`relative w-full ${
          isFullscreen
            ? 'fixed inset-0 z-[100] h-screen w-screen rounded-none border-0'
            : `${heightClass} rounded-2xl border border-slate-200 dark:border-cyan-500/25 shadow-elevated`
        } overflow-hidden bg-navy-900`}
      >
        <div ref={mapContainerRef} className="w-full h-full" />

        {/* Top Floating Controls (Legend, Basemap & Tilt) - non-overlapping on mobile */}
        <div className="pointer-events-none absolute top-2.5 sm:top-4 left-2.5 sm:left-4 right-12 sm:right-14 z-10 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
          <div className="pointer-events-auto space-y-1.5 sm:space-y-2 max-w-full sm:max-w-[340px]">
            <div className="bg-navy-900/95 backdrop-blur-md p-2.5 sm:p-3.5 rounded-xl border border-slate-200/90 dark:border-slate-700/60 shadow-lg text-xs space-y-1.5 sm:space-y-2">
              <div className="flex items-center justify-between pb-1 sm:pb-1.5 border-b border-slate-200 dark:border-slate-700/50 gap-2">
                <span className="font-semibold text-slate-800 dark:text-slate-200 uppercase tracking-wider text-[10px] sm:text-[11px] flex items-center gap-1.5 truncate">
                  <Activity className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" /> Traffic Heat Map
                </span>
                <span className="text-[9px] sm:text-[10px] text-cyan-800 dark:text-cyan-300 font-mono px-1.5 py-0.5 rounded bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-500/30 whitespace-nowrap shrink-0">
                  <span className="sm:hidden">3D</span>
                  <span className="hidden sm:inline">3D Tilted View</span>
                </span>
              </div>
              <div className="grid grid-cols-2 gap-x-2.5 sm:gap-x-4 gap-y-1 sm:gap-y-1.5 text-[10px] sm:text-[11px]">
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
            </div>

            {/* Quick Basemap Switcher */}
            <div className="bg-navy-900/95 backdrop-blur-md p-1 rounded-lg border border-slate-200/90 dark:border-slate-700/60 shadow inline-flex flex-wrap items-center gap-1 text-[10px]">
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
                  {BASEMAP_STYLES[key].label}
                </button>
              ))}
            </div>
          </div>

          {/* All India, Perspective Tilt & Fullscreen Controls */}
          <div className="pointer-events-auto self-start sm:self-auto flex flex-wrap items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={resetToAllIndia}
              className="bg-navy-900/95 hover:bg-navy-800 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/40 px-2.5 py-1.5 sm:p-2.5 rounded-xl shadow-lg flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold transition-all whitespace-nowrap shrink-0"
              title="Zoom out to show All of India"
            >
              <MapIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>All India</span>
            </button>
            <button
              type="button"
              onClick={toggleTilt}
              className="bg-navy-900/95 hover:bg-navy-800 text-cyan-700 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-500/40 px-2.5 py-1.5 sm:p-2.5 rounded-xl shadow-lg flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold transition-all hover:shadow-glow-cyan whitespace-nowrap shrink-0"
              title="Toggle 3D Perspective Tilt"
            >
              <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>Tilt: {tiltAngle}°</span>
            </button>
            <button
              type="button"
              onClick={toggleFullscreen}
              className="bg-navy-900/95 hover:bg-navy-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-600 px-2 py-1.5 sm:p-2.5 rounded-xl shadow-lg flex items-center gap-1 text-[11px] sm:text-xs font-semibold transition-all whitespace-nowrap shrink-0"
              title={isFullscreen ? 'Exit Fullscreen Map' : 'Fullscreen Map'}
              aria-label={isFullscreen ? 'Exit Fullscreen Map' : 'Fullscreen Map'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
            </button>
          </div>
        </div>

        {/* Bottom Floating Cursor Coordinate & Live Traffic HUD */}
        <div className="absolute bottom-2.5 sm:bottom-4 left-2.5 sm:left-4 right-2.5 sm:right-4 z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-2 sm:gap-3 bg-navy-900/95 backdrop-blur-md px-3 py-2 sm:px-4 sm:py-3 rounded-xl border border-slate-200/90 dark:border-slate-700/80 shadow-xl text-[11px] sm:text-xs">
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
