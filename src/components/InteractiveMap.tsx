import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { useTheme } from '../context/ThemeContext';
import { apiFetch } from '../api';
import { Layers, Activity, Navigation } from 'lucide-react';

interface RouteData {
  route_id: string;
  route_name: string;
  route_type: string;
  distance_km: number;
  coordinates: number[][]; // [lon, lat]
  congestion_level: string;
  congestion_percentage: number;
  congestion_color: string;
  is_recommended?: boolean;
}

interface InteractiveMapProps {
  onLocationSelect?: (info: any) => void;
  activeRoutes?: RouteData[];
  selectedLocation?: { lat: number; lon: number; name?: string } | null;
  heightClass?: string;
}

type BasemapKey = 'vector' | 'light' | 'esri' | 'osm';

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
          tiles: [
            'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
          ],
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

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  onLocationSelect,
  activeRoutes = [],
  selectedLocation,
  heightClass = "h-[540px]"
}) => {
  const { isDark } = useTheme();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const activeRoutesRef = useRef<RouteData[]>(activeRoutes);
  activeRoutesRef.current = activeRoutes;

  const [activeBasemap, setActiveBasemap] = useState<BasemapKey>(() => (isDark ? 'vector' : 'light'));
  const activeBasemapRef = useRef<BasemapKey>(activeBasemap);
  activeBasemapRef.current = activeBasemap;

  // Purge any stale legacy keys from localStorage to ensure 100% permanent key-free operation
  useEffect(() => {
    localStorage.removeItem('future_traffic_custom_key');
    localStorage.removeItem('future_traffic_custom_provider');
  }, []);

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

  const addCorridorsOverlay = (map: maplibregl.Map) => {
    if (map.getSource('traffic-corridors')) return;

    const trafficCorridors = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: { color: '#EF4444', name: 'NH 44 Bengaluru-Chikkaballapur Corridor', congestion: '84% Severe Peak' },
          geometry: {
            type: 'LineString',
            coordinates: [
              [77.5946, 12.9716],
              [77.5970, 13.0358],
              [77.5963, 13.1007],
              [77.7066, 13.1986],
              [77.7128, 13.2483],
              [77.7275, 13.4325]
            ]
          }
        },
        {
          type: 'Feature',
          properties: { color: '#F97316', name: 'Outer Ring Road (ORR) Silk Board - Bellandur', congestion: '88% Heavy' },
          geometry: {
            type: 'LineString',
            coordinates: [
              [77.6238, 12.9177],
              [77.6446, 12.9121],
              [77.6784, 12.9304],
              [77.6974, 12.9591]
            ]
          }
        },
        {
          type: 'Feature',
          properties: { color: '#10B981', name: 'Bengaluru-Mysuru 10-Lane Expressway (NH 275)', congestion: '22% Free Flow' },
          geometry: {
            type: 'LineString',
            coordinates: [
              [77.5946, 12.9716],
              [77.2799, 12.7209],
              [76.8958, 12.5244],
              [76.6394, 12.2958]
            ]
          }
        },
        {
          type: 'Feature',
          properties: { color: '#F59E0B', name: 'Hosur Road Elevated Tollway (NH 44)', congestion: '45% Moderate' },
          geometry: {
            type: 'LineString',
            coordinates: [
              [77.6238, 12.9177],
              [77.6602, 12.8452],
              [77.8253, 12.7409]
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
      paint: {
        'line-color': ['get', 'color'],
        'line-width': 8,
        'line-opacity': 0.35,
        'line-blur': 3
      }
    });

    map.addLayer({
      id: 'traffic-line-layer',
      type: 'line',
      source: 'traffic-corridors',
      paint: {
        'line-color': ['get', 'color'],
        'line-width': 4.5,
        'line-opacity': 0.95
      }
    });
  };

  // Initialize MapLibre GL
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const initialStyle: any = BASEMAP_STYLES[isDark ? 'vector' : 'light'].style;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: initialStyle,
      center: [77.5946, 12.9716], // Bengaluru, Karnataka, India perspective default
      zoom: 11.0,
      pitch: 48, // 3D tilted perspective
      bearing: -10,
      maxPitch: 65,
      minPitch: 0
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: true, visualizePitch: true }), 'top-right');
    mapRef.current = map;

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
        let speed = Math.round(90 - (congestionPct * 0.7));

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
        const locName = lat >= 8 && lat <= 37 && lng >= 68 && lng <= 98 ? 'India Highway Network' : 'Metropolitan Sector';
        const road = latVariance > 0 ? 'National / Express Corridor' : 'Metropolitan Arterial Road';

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

    // Map click handler for telemetry probe
    map.on('click', async (e) => {
      const { lng, lat } = e.lngLat;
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

    // Add static prominent corridors overlay once style is loaded
    map.on('load', () => {
      addCorridorsOverlay(map);
      if (activeRoutesRef.current && activeRoutesRef.current.length > 0) {
        renderRoutesOnMap(map, activeRoutesRef.current);
      }
    });

    // Error fallback to ESRI Dark Canvas if vector fails
    map.on('error', (e) => {
      if (e?.error?.message?.includes('style') || e?.error?.message?.includes('vector')) {
        console.warn('Switching to ESRI Canvas fallback due to style error:', e.error);
        map.setStyle(BASEMAP_STYLES.esri.style as any);
        setActiveBasemap('esri');
      }
    });

    return () => {
      map.remove();
    };
  }, []);

  // Automatically sync basemap with Light/Dark theme switch
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const current = activeBasemapRef.current;
    const target: BasemapKey = isDark ? 'vector' : 'light';
    if (current === target) return;
    if (current === 'vector' || current === 'light') {
      setActiveBasemap(target);
      activeBasemapRef.current = target;
      map.setStyle(BASEMAP_STYLES[target].style as any);
      map.once('style.load', () => {
        addCorridorsOverlay(map);
        if (activeRoutesRef.current && activeRoutesRef.current.length > 0) {
          renderRoutesOnMap(map, activeRoutesRef.current);
        }
      });
    }
  }, [isDark]);

  // Handle Dynamic Route Rendering
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !activeRoutes || activeRoutes.length === 0) return;

    if (!map.isStyleLoaded()) {
      map.once('load', () => renderRoutesOnMap(map, activeRoutes));
    } else {
      renderRoutesOnMap(map, activeRoutes);
    }
  }, [activeRoutes]);

  // Handle selectedLocation flyTo
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedLocation) return;

    map.flyTo({
      center: [selectedLocation.lon, selectedLocation.lat],
      zoom: 13,
      pitch: tiltAngle,
      duration: 1500
    });

    if (markerRef.current) {
      markerRef.current.setLngLat([selectedLocation.lon, selectedLocation.lat]);
    } else {
      const el = document.createElement('div');
      el.className = 'w-5 h-5 rounded-full bg-cyan-400 border-2 border-white shadow-[0_0_12px_#38bdf8] animate-pulse';
      markerRef.current = new maplibregl.Marker({ element: el })
        .setLngLat([selectedLocation.lon, selectedLocation.lat])
        .addTo(map);
    }
  }, [selectedLocation]);

  const renderRoutesOnMap = (map: maplibregl.Map, routes: RouteData[]) => {
    // Remove previous route layers/sources
    for (let i = 1; i <= 5; i++) {
      if (map.getLayer(`route-glow-${i}`)) map.removeLayer(`route-glow-${i}`);
      if (map.getLayer(`route-line-${i}`)) map.removeLayer(`route-line-${i}`);
      if (map.getSource(`route-source-${i}`)) map.removeSource(`route-source-${i}`);
    }

    const bounds = new maplibregl.LngLatBounds();

    routes.forEach((route, idx) => {
      const sourceId = `route-source-${idx + 1}`;
      const lineLayerId = `route-line-${idx + 1}`;
      const glowLayerId = `route-glow-${idx + 1}`;
      
      const geojson = {
        type: 'Feature',
        properties: {
          color: route.congestion_color || (idx === 0 ? '#10B981' : idx === 1 ? '#F59E0B' : '#EF4444'),
          name: route.route_name
        },
        geometry: {
          type: 'LineString',
          coordinates: route.coordinates
        }
      };

      map.addSource(sourceId, {
        type: 'geojson',
        data: geojson as any
      });

      // Glow layer
      map.addLayer({
        id: glowLayerId,
        type: 'line',
        source: sourceId,
        paint: {
          'line-color': geojson.properties.color,
          'line-width': route.is_recommended ? 10 : 7,
          'line-opacity': 0.4,
          'line-blur': 2
        }
      });

      // Line layer
      map.addLayer({
        id: lineLayerId,
        type: 'line',
        source: sourceId,
        paint: {
          'line-color': geojson.properties.color,
          'line-width': route.is_recommended ? 5.5 : 3.5,
          'line-opacity': 0.95
        }
      });

      // Extend bounds
      route.coordinates.forEach(([lng, lat]) => bounds.extend([lng, lat]));
    });

    if (!bounds.isEmpty()) {
      map.fitBounds(bounds, { padding: 60, maxZoom: 14, duration: 1200 });
    }
  };

  const toggleTilt = () => {
    const map = mapRef.current;
    if (!map) return;
    const nextTilt = tiltAngle === 48 ? 15 : tiltAngle === 15 ? 60 : 48;
    setTiltAngle(nextTilt);
    map.easeTo({ pitch: nextTilt, duration: 800 });
  };

  const switchBasemap = (key: BasemapKey) => {
    const map = mapRef.current;
    if (!map || key === activeBasemap) return;
    setActiveBasemap(key);
    map.setStyle(BASEMAP_STYLES[key].style as any);
    map.once('style.load', () => {
      addCorridorsOverlay(map);
      if (activeRoutesRef.current && activeRoutesRef.current.length > 0) {
        renderRoutesOnMap(map, activeRoutesRef.current);
      }
    });
  };

  return (
    <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200 dark:border-cyan-500/25 shadow-elevated bg-navy-900`}>
      {/* 3D Map canvas */}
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
          <div className="bg-navy-900/90 backdrop-blur-md p-1 rounded-lg border border-slate-200/90 dark:border-slate-700/60 shadow inline-flex flex-wrap items-center gap-1 text-[10px]">
            {(['vector', 'light', 'esri', 'osm'] as const).map((key) => (
              <button
                key={key}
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

        {/* Perspective Tilt Control */}
        <button
          onClick={toggleTilt}
          className="pointer-events-auto self-start sm:self-auto bg-navy-900/95 hover:bg-navy-800 text-cyan-700 dark:text-cyan-400 border border-cyan-300 dark:border-cyan-500/40 px-2.5 py-1.5 sm:p-2.5 rounded-xl shadow-lg flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold transition-all hover:shadow-glow-cyan whitespace-nowrap shrink-0"
          title="Toggle 3D Perspective Tilt"
        >
          <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span>Tilt: {tiltAngle}°</span>
        </button>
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
  );
};
