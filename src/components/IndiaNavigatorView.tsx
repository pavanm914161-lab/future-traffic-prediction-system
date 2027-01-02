import React, { useEffect, useRef, useState } from 'react';
import { apiFetch } from '../api';
import { LocationAutocomplete, SelectedGeoPoint } from './LocationAutocomplete';
import { InteractiveMap, PoiMarker } from './InteractiveMap';
import {
  ArrowUpDown,
  Car,
  Bike,
  Footprints,
  LocateFixed,
  Search,
  Trash2,
  Navigation,
  AlertTriangle,
  Route,
  ChevronDown,
  ChevronUp,
  MapPin,
  Loader2,
  Building2,
  Fuel,
  Utensils,
  Hotel,
  GraduationCap,
  Plane,
  Train,
  Bus,
  Landmark,
  Camera,
  CreditCard,
  TrendingUp,
  ExternalLink
} from 'lucide-react';
import { buildGoogleMapsDirectionsUrl, buildGoogleMapsLocationUrl } from '../utils/googleMaps';

type TransportMode = 'car' | 'motorcycle' | 'walking';

interface RouteStep {
  instruction: string;
  road_name: string;
  highway_ref: string;
  distance_m: number;
  duration_s: number;
  maneuver_type: string;
  modifier: string;
  location: [number, number] | null;
}

interface NavRoute {
  route_id: string;
  route_name: string;
  route_type: string;
  distance_km: number;
  baseline_duration_minutes: number;
  predicted_duration_minutes?: number;
  baseline_speed_kmh: number;
  highways?: string[];
  steps?: RouteStep[];
  is_fastest?: boolean;
  is_shortest?: boolean;
  is_recommended?: boolean;
  transport_mode?: string;
  routing_source?: string;
  congestion_level: string;
  congestion_percentage: number;
  congestion_color: string;
  coordinates: number[][];
}

interface IndiaNavigatorViewProps {
  onPredictWithRoute?: (startLabel: string, destLabel: string) => void;
}

const POI_CATEGORIES = [
  { id: 'hospital', label: 'Hospitals', icon: Building2 },
  { id: 'fuel', label: 'Petrol Pumps', icon: Fuel },
  { id: 'restaurant', label: 'Restaurants', icon: Utensils },
  { id: 'hotel', label: 'Hotels', icon: Hotel },
  { id: 'college', label: 'Colleges', icon: GraduationCap },
  { id: 'airport', label: 'Airports', icon: Plane },
  { id: 'railway_station', label: 'Railway Stations', icon: Train },
  { id: 'bus_station', label: 'Bus Stations', icon: Bus },
  { id: 'temple', label: 'Temples', icon: Landmark },
  { id: 'tourist', label: 'Tourist Spots', icon: Camera },
  { id: 'atm', label: 'ATMs', icon: CreditCard }
];

function formatDuration(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return '—';
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
}

function formatStepDist(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${Math.round(meters)} m`;
}

export const IndiaNavigatorView: React.FC<IndiaNavigatorViewProps> = ({ onPredictWithRoute }) => {
  // Route inputs
  const [originText, setOriginText] = useState('');
  const [destText, setDestText] = useState('');
  const [originPoint, setOriginPoint] = useState<SelectedGeoPoint | null>(null);
  const [destPoint, setDestPoint] = useState<SelectedGeoPoint | null>(null);
  const [mode, setMode] = useState<TransportMode>('car');

  // Map focus & live GPS tracking
  const [focusedLocation, setFocusedLocation] = useState<{ lat: number; lon: number; name?: string; zoom?: number } | null>(null);
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lon: number; accuracy?: number } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isTrackingGps, setIsTrackingGps] = useState(false);
  const watchIdRef = useRef<number | null>(null);
  const gpsFirstFixRef = useRef(true);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
        watchIdRef.current = null;
      }
    };
  }, []);

  // Route results
  const [routes, setRoutes] = useState<NavRoute[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [resolvedStart, setResolvedStart] = useState<SelectedGeoPoint | null>(null);
  const [resolvedDest, setResolvedDest] = useState<SelectedGeoPoint | null>(null);
  const [modeNote, setModeNote] = useState<string | null>(null);
  const [isRouting, setIsRouting] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);
  const [ambiguousInfo, setAmbiguousInfo] = useState<{ field: 'start' | 'destination'; candidates: SelectedGeoPoint[] } | null>(null);
  const [showSteps, setShowSteps] = useState(false);

  // Public Places / POI search
  const [poiNear, setPoiNear] = useState('');
  const [poiQuery, setPoiQuery] = useState('');
  const [poiCategory, setPoiCategory] = useState('');
  const [poiMarkers, setPoiMarkers] = useState<PoiMarker[]>([]);
  const [poiError, setPoiError] = useState<string | null>(null);
  const [isSearchingPoi, setIsSearchingPoi] = useState(false);

  const calculateRoute = async (
    sText: string,
    dText: string,
    sCoords: SelectedGeoPoint | null,
    dCoords: SelectedGeoPoint | null,
    travelMode: TransportMode
  ) => {
    if (!sText.trim() || !dText.trim()) {
      setRouteError('Enter both an origin and a destination anywhere in India.');
      return;
    }

    setIsRouting(true);
    setRouteError(null);
    setAmbiguousInfo(null);
    setModeNote(null);

    try {
      const res = await apiFetch('/api/navigation/route', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          start_location: sText.trim(),
          destination: dText.trim(),
          start_coords: sCoords
            ? { lat: sCoords.lat, lon: sCoords.lon, name: sCoords.name, short_name: sCoords.short_name, district: sCoords.district, state: sCoords.state }
            : null,
          destination_coords: dCoords
            ? { lat: dCoords.lat, lon: dCoords.lon, name: dCoords.name, short_name: dCoords.short_name, district: dCoords.district, state: dCoords.state }
            : null,
          mode: travelMode
        })
      });

      const data = await res.json().catch(() => ({}));

      if (res.status === 409 && data?.ambiguous) {
        setAmbiguousInfo({ field: data.field, candidates: data.candidates || [] });
        setRouteError(data.error || 'Multiple locations matched. Please choose one below.');
        return;
      }

      if (!res.ok) {
        setRoutes([]);
        setSelectedRouteId(null);
        throw new Error(data?.error || `Routing service returned HTTP ${res.status}`);
      }

      const fetched: NavRoute[] = (data.routes || []).map((r: any, idx: number) => ({
        ...r,
        predicted_duration_minutes: r.baseline_duration_minutes,
        congestion_level: idx === 0 ? 'Low' : idx === 1 ? 'Moderate' : 'Heavy',
        congestion_percentage: r.is_fastest ? 22 : r.is_shortest ? 35 : 52,
        congestion_color: r.is_fastest ? '#2563EB' : idx === 1 ? '#10B981' : '#F59E0B',
        is_recommended: Boolean(r.is_fastest)
      }));

      // Clear any stale single-point focus so map fits the full route cleanly with no animation conflict
      setFocusedLocation(null);
      setRoutes(fetched);
      setResolvedStart(data.start_point || null);
      setResolvedDest(data.destination_point || null);
      setModeNote(data.mode_note || null);
      setSelectedRouteId(fetched.find((r) => r.is_fastest)?.route_id || fetched[0]?.route_id || null);
      setShowSteps(true);
    } catch (err: any) {
      setRouteError(err?.message || 'Unable to calculate route right now. Please try again.');
    } finally {
      setIsRouting(false);
    }
  };

  // Dynamically zoom to selected single location; auto-route when both points are explicitly chosen
  useEffect(() => {
    if (originPoint && !destPoint) {
      setFocusedLocation({ lat: originPoint.lat, lon: originPoint.lon, name: originPoint.name, zoom: 11 });
    } else if (destPoint && !originPoint) {
      setFocusedLocation({ lat: destPoint.lat, lon: destPoint.lon, name: destPoint.name, zoom: 11 });
    } else if (originPoint && destPoint) {
      setFocusedLocation(null);
      calculateRoute(originText, destText, originPoint, destPoint, mode);
    }
  }, [originPoint, destPoint]);

  const handleModeChange = (nextMode: TransportMode) => {
    setMode(nextMode);
    if (originText.trim() && destText.trim() && routes.length > 0) {
      calculateRoute(originText, destText, originPoint || resolvedStart, destPoint || resolvedDest, nextMode);
    }
  };

  const handleSwap = () => {
    const nextOriginText = destText;
    const nextDestText = originText;
    const nextOriginPt = destPoint || resolvedDest;
    const nextDestPt = originPoint || resolvedStart;
    setOriginText(nextOriginText);
    setDestText(nextDestText);
    setOriginPoint(nextOriginPt);
    setDestPoint(nextDestPt);
    if (nextOriginText.trim() && nextDestText.trim()) {
      calculateRoute(nextOriginText, nextDestText, nextOriginPt, nextDestPt, mode);
    }
  };

  const handleClearRoute = () => {
    setOriginText('');
    setDestText('');
    setOriginPoint(null);
    setDestPoint(null);
    setResolvedStart(null);
    setResolvedDest(null);
    setRoutes([]);
    setSelectedRouteId(null);
    setRouteError(null);
    setModeNote(null);
    setAmbiguousInfo(null);
    setShowSteps(false);
    setFocusedLocation(null);
  };

  const stopGpsTracking = () => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTrackingGps(false);
    setIsLocating(false);
  };

  const handleUseGps = () => {
    if (isTrackingGps) {
      stopGpsTracking();
      return;
    }
    if (!navigator.geolocation) {
      setRouteError('GPS / Geolocation is not supported by this browser.');
      return;
    }
    setIsLocating(true);
    setIsTrackingGps(true);
    setRouteError(null);
    gpsFirstFixRef.current = true;

    watchIdRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setGpsLocation({ lat: latitude, lon: longitude, accuracy });

        // Only populate origin & fly on the initial fix so continuous GPS tracking
        // moves the live blue dot smoothly without jumping the camera or re-routing
        if (!gpsFirstFixRef.current) return;
        gpsFirstFixRef.current = false;
        setIsLocating(false);

        if (!destPoint) {
          setFocusedLocation({ lat: latitude, lon: longitude, name: 'Current GPS Location', zoom: 13.5 });
        }

        try {
          const res = await apiFetch('/api/traffic/probe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ latitude, longitude })
          });
          if (res.ok) {
            const info = await res.json();
            const label = info.location_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
            setOriginText(label);
            setOriginPoint({
              name: label,
              short_name: label.split(',')[0],
              lat: latitude,
              lon: longitude
            });
          } else {
            setOriginText(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
            setOriginPoint({ name: 'My GPS Location', lat: latitude, lon: longitude });
          }
        } catch {
          setOriginText(`${latitude.toFixed(5)}, ${longitude.toFixed(5)}`);
          setOriginPoint({ name: 'My GPS Location', lat: latitude, lon: longitude });
        }
      },
      (err) => {
        stopGpsTracking();
        setRouteError(
          err.code === 1
            ? 'Location permission denied. Please allow GPS access or type your starting location manually.'
            : 'Unable to get your current GPS position. Please type your starting location.'
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }
    );
  };

  const handlePoiSearch = async (catOverride?: string) => {
    const chosenCat = catOverride !== undefined ? catOverride : poiCategory;
    const anchor = poiNear.trim() || destPoint?.short_name || resolvedDest?.name || originPoint?.short_name || resolvedStart?.name || '';
    if (!chosenCat && !poiQuery.trim()) {
      setPoiError('Pick a category (e.g., Hospitals, Petrol Pumps) or enter a place keyword.');
      return;
    }

    setIsSearchingPoi(true);
    setPoiError(null);
    try {
      const params = new URLSearchParams();
      if (poiQuery.trim()) params.set('q', poiQuery.trim());
      if (chosenCat) params.set('category', chosenCat);
      if (anchor) params.set('near', anchor);
      else if (gpsLocation) {
        params.set('lat', String(gpsLocation.lat));
        params.set('lon', String(gpsLocation.lon));
      } else {
        params.set('near', 'India');
      }
      params.set('limit', '12');

      const res = await apiFetch(`/api/places/search?${params.toString()}`);
      if (!res.ok) throw new Error(`Places search returned HTTP ${res.status}`);
      const data = await res.json();
      const found: PoiMarker[] = Array.isArray(data?.places) ? data.places : [];
      setPoiMarkers(found);
      if (found.length === 0) {
        setPoiError(`No matching places found${anchor ? ` near "${anchor}"` : ''}. Try a nearby city or broader keyword.`);
      } else if (data?.anchor) {
        setFocusedLocation({ lat: data.anchor.lat, lon: data.anchor.lon, name: data.anchor.name, zoom: 11 });
      } else {
        setFocusedLocation({ lat: found[0].lat, lon: found[0].lon, name: found[0].name, zoom: 11 });
      }
    } catch (err: any) {
      setPoiError(err?.message || 'Unable to search public places right now.');
    } finally {
      setIsSearchingPoi(false);
    }
  };

  const activeRoute = routes.find((r) => r.route_id === selectedRouteId) || routes[0] || null;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Navigation Control Header */}
      <div className="ui-card border-cyan-500/25 dark:border-cyan-500/30 rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 text-cyan-700 dark:text-cyan-400 font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-1">
              <Route className="w-4 h-4" /> Real-World OpenStreetMap India Navigation
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
              All-India Map, Search &amp; Turn-by-Turn Route Navigator
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              Covers all 28 states, 8 Union Territories, districts, towns, villages, PIN codes, highways, and public places with real OpenStreetMap + OSRM routing.
            </p>
          </div>

          {/* Transport Mode Selector */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-navy-850 border border-slate-200 dark:border-slate-700 self-start shrink-0">
            {[
              { id: 'car' as const, label: 'Car', icon: Car },
              { id: 'motorcycle' as const, label: '2-Wheeler', icon: Bike },
              { id: 'walking' as const, label: 'Walk', icon: Footprints }
            ].map((m) => {
              const Icon = m.icon;
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleModeChange(m.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                    active
                      ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{m.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Origin / Swap / Destination / Actions */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            calculateRoute(originText, destText, originPoint, destPoint, mode);
          }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-end"
        >
          <div className="lg:col-span-4 space-y-1">
            <label className="flex items-center justify-between text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span className="flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Origin (Start)
              </span>
              <button
                type="button"
                onClick={handleUseGps}
                className={`text-[11px] font-medium hover:underline flex items-center gap-1 ${
                  isTrackingGps ? 'text-blue-600 dark:text-blue-400 font-semibold' : 'text-cyan-700 dark:text-cyan-400'
                }`}
              >
                {isLocating ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <LocateFixed className={`w-3 h-3 ${isTrackingGps ? 'animate-pulse' : ''}`} />
                )}
                <span>{isLocating ? 'Locating...' : isTrackingGps ? 'Live GPS (Stop)' : 'Use GPS'}</span>
              </button>
            </label>
            <LocationAutocomplete
              required
              value={originText}
              onChange={setOriginText}
              onSelectLocation={setOriginPoint}
              showVerifiedBadge
              isSelected={Boolean(originPoint)}
              placeholder="City, village, PIN code (e.g. Bengaluru, 560001)"
            />
          </div>

          <div className="lg:col-span-1 flex justify-center lg:pb-0.5">
            <button
              type="button"
              onClick={handleSwap}
              className="p-2.5 rounded-xl bg-navy-850 hover:bg-navy-800 border border-slate-300 dark:border-slate-700 hover:border-cyan-500 text-slate-700 dark:text-slate-200 transition-all"
              title="Swap origin and destination"
              aria-label="Swap origin and destination"
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>

          <div className="lg:col-span-4 space-y-1">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-red-500 dark:text-red-400" /> Destination
            </label>
            <LocationAutocomplete
              required
              value={destText}
              onChange={setDestText}
              onSelectLocation={setDestPoint}
              showVerifiedBadge
              isSelected={Boolean(destPoint)}
              placeholder="e.g. Sabarimala, Kerala or Mumbai or 110001"
            />
          </div>

          <div className="lg:col-span-3 flex items-center gap-2">
            <button
              type="submit"
              disabled={isRouting}
              className="flex-1 justify-center bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition-all shadow-glow-cyan flex items-center gap-1.5 disabled:opacity-50 whitespace-nowrap"
            >
              {isRouting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              <span>{isRouting ? 'Routing...' : 'Search Route'}</span>
            </button>
            {(routes.length > 0 || originText || destText || poiMarkers.length > 0) && (
              <button
                type="button"
                onClick={() => {
                  handleClearRoute();
                  setPoiMarkers([]);
                }}
                className="p-2.5 rounded-xl bg-navy-850 hover:bg-red-50 dark:hover:bg-red-950/40 border border-slate-300 dark:border-slate-700 hover:border-red-400 text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 transition-all shrink-0"
                title="Clear route and markers"
                aria-label="Clear route"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>

        {/* Quick India Route Shortcuts */}
        <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
          <span className="text-slate-500 dark:text-slate-400 font-medium mr-1">Try Routes:</span>
          {[
            { s: 'Bengaluru, Karnataka', d: 'Sabarimala, Kerala' },
            { s: 'Chikkaballapur, Karnataka', d: 'Mysuru, Karnataka' },
            { s: 'Bengaluru, Karnataka', d: 'Hyderabad, Telangana' },
            { s: 'Delhi', d: 'Mumbai, Maharashtra' },
            { s: 'Chennai, Tamil Nadu', d: 'Hyderabad, Telangana' },
            { s: 'Bengaluru, Karnataka', d: 'Goa' },
            { s: 'Bengaluru, Karnataka', d: 'Tirupati, Andhra Pradesh' }
          ].map((pair, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setOriginText(pair.s);
                setDestText(pair.d);
                setOriginPoint(null);
                setDestPoint(null);
                calculateRoute(pair.s, pair.d, null, null, mode);
              }}
              className="px-2.5 py-1 rounded-lg bg-navy-850 border border-slate-200 dark:border-slate-700 hover:border-cyan-500/60 text-slate-700 dark:text-slate-300 transition-all"
            >
              {pair.s.split(',')[0]} → {pair.d.split(',')[0]}
            </button>
          ))}
        </div>

        {/* Mode Notice */}
        {modeNote && (
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-500/40 text-amber-800 dark:text-amber-200 text-xs">
            {modeNote}
          </div>
        )}

        {/* Error & Ambiguous Location Picker */}
        {routeError && (
          <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/40 text-red-700 dark:text-red-300 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{routeError}</span>
            </div>
            {ambiguousInfo && ambiguousInfo.candidates.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {ambiguousInfo.candidates.map((cand, idx) => (
                  <button
                    key={`${cand.lat}-${cand.lon}-${idx}`}
                    type="button"
                    onClick={() => {
                      const label = [cand.short_name, cand.district, cand.state].filter(Boolean).join(', ');
                      if (ambiguousInfo.field === 'start') {
                        setOriginText(label);
                        setOriginPoint(cand);
                        calculateRoute(label, destText, cand, destPoint, mode);
                      } else {
                        setDestText(label);
                        setDestPoint(cand);
                        calculateRoute(originText, label, originPoint, cand, mode);
                      }
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-900 border border-red-300 dark:border-red-500/50 text-slate-800 dark:text-slate-100 hover:border-cyan-500 text-[11px] font-semibold"
                  >
                    {cand.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Google-Maps-Style Quick Place Filter Chips (One-tap pins right on Hybrid Satellite!) */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 -mx-1 px-1">
        {POI_CATEGORIES.map((cat) => {
          const Icon = cat.icon;
          const active = poiCategory === cat.id;
          return (
            <button
              key={`chip-${cat.id}`}
              type="button"
              onClick={() => {
                setPoiCategory(cat.id);
                handlePoiSearch(cat.id);
              }}
              className={`px-3 py-1.5 rounded-full border text-[11px] font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 shadow-sm transition-all ${
                active
                  ? 'bg-teal-600 text-white border-teal-500'
                  : 'bg-navy-900/95 border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:border-cyan-500/70'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{cat.label}</span>
            </button>
          );
        })}
        {poiMarkers.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setPoiMarkers([]);
              setPoiCategory('');
            }}
            className="px-3 py-1.5 rounded-full border border-red-400/60 bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-300 text-[11px] font-semibold whitespace-nowrap shrink-0"
          >
            Clear {poiMarkers.length} pins
          </button>
        )}
      </div>

      {/* Real-World Interactive Map of India (Defaults to Google-Maps-style Hybrid Satellite + Roads + Labels) */}
      <InteractiveMap
        activeRoutes={routes}
        selectedLocation={focusedLocation}
        originLabel={resolvedStart?.name || originText}
        destinationLabel={resolvedDest?.name || destText}
        selectedRouteId={selectedRouteId}
        onSelectRoute={setSelectedRouteId}
        onClearRoutes={handleClearRoute}
        poiMarkers={poiMarkers}
        gpsLocation={gpsLocation}
        onRequestGps={handleUseGps}
        isTrackingGps={isTrackingGps}
        showCorridors={false}
        defaultBasemap="esri"
        heightClass="h-[480px] sm:h-[560px] lg:h-[620px]"
      />

      {/* Route Summary Cards & Turn-by-Turn Instructions */}
      {routes.length > 0 && activeRoute && (
        <div className="space-y-4 animate-fade-up">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {routes.map((r) => {
              const isSelected = r.route_id === activeRoute.route_id;
              return (
                <div
                  key={r.route_id}
                  onClick={() => setSelectedRouteId(r.route_id)}
                  className={`cursor-pointer ui-card rounded-2xl p-4 space-y-2.5 transition-all ${
                    isSelected ? 'border-cyan-500 ring-1 ring-cyan-500/25' : 'hover:border-slate-400 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {r.is_fastest && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/40">
                        Fastest
                      </span>
                    )}
                    {r.is_shortest && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/40">
                        Shortest
                      </span>
                    )}
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 ml-auto uppercase">
                      {r.routing_source?.replace(/_/g, ' ')}
                    </span>
                  </div>

                  <div className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">
                    {r.route_name}
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-navy-850 p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 tabular-nums">
                    <div>
                      <span className="text-[10px] text-slate-500 block">Distance</span>
                      <span className="font-bold text-slate-900 dark:text-slate-100">{r.distance_km} km</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-500 block">Est. Travel Time</span>
                      <span className="font-bold text-cyan-700 dark:text-cyan-300">{formatDuration(r.baseline_duration_minutes)}</span>
                    </div>
                  </div>

                  {r.highways && r.highways.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {r.highways.slice(0, 5).map((hw, i) => (
                        <span
                          key={i}
                          className="px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30"
                        >
                          {hw}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <a
                      href={buildGoogleMapsDirectionsUrl(r, resolvedStart?.name || originText, resolvedDest?.name || destText, true)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 justify-center py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-[11px] flex items-center gap-1.5 transition-all"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Google Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    {onPredictWithRoute && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPredictWithRoute(resolvedStart?.name || originText, resolvedDest?.name || destText);
                        }}
                        className="py-2 px-3 rounded-xl bg-navy-850 hover:bg-navy-800 border border-slate-300 dark:border-slate-700 text-cyan-700 dark:text-cyan-300 font-semibold text-[11px] flex items-center gap-1 whitespace-nowrap"
                      >
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>Predict Traffic</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Turn-by-Turn Instructions Accordion */}
          {activeRoute.steps && activeRoute.steps.length > 0 && (
            <div className="ui-card rounded-2xl overflow-hidden">
              <button
                type="button"
                onClick={() => setShowSteps((s) => !s)}
                className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between text-left hover:bg-navy-850/60 transition-colors"
              >
                <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-900 dark:text-slate-100">
                  <Navigation className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                  <span>Turn-by-Turn Directions ({activeRoute.steps.length} steps)</span>
                </div>
                {showSteps ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {showSteps && (
                <ol className="divide-y divide-slate-200/80 dark:divide-slate-800 max-h-80 overflow-y-auto px-4 sm:px-5 pb-3">
                  {activeRoute.steps.map((step, i) => (
                    <li
                      key={i}
                      className="py-2.5 flex items-start justify-between gap-3 text-xs cursor-pointer hover:text-cyan-700 dark:hover:text-cyan-300"
                      onClick={() => {
                        if (step.location) {
                          setFocusedLocation({ lat: step.location[1], lon: step.location[0], name: step.instruction, zoom: 14 });
                        }
                      }}
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="w-5 h-5 rounded-full bg-navy-850 border border-slate-300 dark:border-slate-700 flex items-center justify-center text-[10px] font-mono font-bold shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="leading-relaxed">{step.instruction}</span>
                      </div>
                      <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0 tabular-nums">
                        {formatStepDist(step.distance_m)}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </div>
      )}

      {/* Search Public Places / POIs Anywhere in India */}
      <div className="ui-card rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
              <MapPin className="w-4 h-4 text-cyan-600 dark:text-cyan-400" /> Search Public Places Across India
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Find real hospitals, petrol pumps, restaurants, hotels, colleges, airports, railway stations, and temples near any city or state.
            </p>
          </div>
          {poiMarkers.length > 0 && (
            <button
              type="button"
              onClick={() => setPoiMarkers([])}
              className="text-xs text-red-600 dark:text-red-400 hover:underline self-start sm:self-auto"
            >
              Clear {poiMarkers.length} place pins
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <input
            type="text"
            value={poiQuery}
            onChange={(e) => setPoiQuery(e.target.value)}
            placeholder="Keyword (optional, e.g. Apollo, IndianOil)"
            className="sm:col-span-4 bg-navy-850 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500"
          />
          <div className="sm:col-span-5">
            <LocationAutocomplete
              value={poiNear}
              onChange={setPoiNear}
              placeholder="Near city/state (e.g. Mysore, Sabarimala, Kerala)"
            />
          </div>
          <button
            type="button"
            disabled={isSearchingPoi}
            onClick={() => handlePoiSearch()}
            className="sm:col-span-3 justify-center bg-navy-900 hover:bg-navy-800 border border-cyan-500/60 text-cyan-700 dark:text-cyan-300 font-bold py-2 px-3 rounded-xl text-xs flex items-center gap-1.5"
          >
            {isSearchingPoi ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            <span>Find Places</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {POI_CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = poiCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setPoiCategory(cat.id);
                  handlePoiSearch(cat.id);
                }}
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center gap-1.5 transition-all ${
                  active
                    ? 'bg-cyan-600 text-white border-cyan-600'
                    : 'bg-navy-850 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-cyan-500/60'
                }`}
              >
                <Icon className="w-3 h-3" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {poiError && (
          <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-500/40 text-amber-800 dark:text-amber-200 text-xs">
            {poiError}
          </div>
        )}

        {poiMarkers.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {poiMarkers.map((p) => (
              <div
                key={p.id}
                onClick={() => setFocusedLocation({ lat: p.lat, lon: p.lon, name: p.name, zoom: 15 })}
                className="cursor-pointer p-3 rounded-xl bg-navy-850 border border-slate-200 dark:border-slate-800 hover:border-cyan-500/60 text-xs space-y-1 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-bold text-slate-900 dark:text-slate-100 leading-snug">{p.name}</span>
                  {p.distance_km !== null && p.distance_km !== undefined && (
                    <span className="text-[10px] font-mono text-cyan-700 dark:text-cyan-400 shrink-0 tabular-nums">
                      {p.distance_km} km
                    </span>
                  )}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-2">{p.address}</div>
                <a
                  href={buildGoogleMapsLocationUrl(p.lat, p.lon)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 hover:underline pt-0.5"
                >
                  Open in Google Maps <ExternalLink className="w-2.5 h-2.5" />
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
