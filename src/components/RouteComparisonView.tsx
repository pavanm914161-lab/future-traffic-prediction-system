import React, { useState } from 'react';
import { apiFetch } from '../api';
import { buildGoogleMapsDirectionsUrl } from '../utils/googleMaps';
import { LocationAutocomplete, SelectedGeoPoint } from './LocationAutocomplete';
import { GitCompare, CheckCircle2, AlertTriangle, Zap, Navigation, ExternalLink } from 'lucide-react';

interface RouteComparisonViewProps {
  initialRoutes?: any[];
  onSelectRoute?: (route: any, allRoutes?: any[], query?: { start_location: string; destination: string }) => void;
}

export const RouteComparisonView: React.FC<RouteComparisonViewProps> = ({
  initialRoutes = [],
  onSelectRoute
}) => {
  const [start, setStart] = useState('Bengaluru, Karnataka');
  const [dest, setDest] = useState('Chikkaballapur, Karnataka');
  const [startCoords, setStartCoords] = useState<SelectedGeoPoint | null>(null);
  const [destCoords, setDestCoords] = useState<SelectedGeoPoint | null>(null);
  const [routes, setRoutes] = useState<any[]>(initialRoutes.length > 0 ? initialRoutes : [
    {
      route_id: 'route_1',
      route_name: 'Route 1: NH 44 (Bengaluru-Hyderabad National Highway via Hebbal)',
      route_type: 'National Highway',
      description: 'Fastest dual-carriageway corridor with grade-separated elevated airport expressway',
      distance_km: 57.7,
      baseline_duration_minutes: 58.2,
      predicted_duration_minutes: 65.5,
      predicted_speed_kmh: 70.6,
      congestion_percentage: 31.5,
      congestion_level: 'Moderate',
      congestion_color: '#F59E0B',
      is_recommended: true
    },
    {
      route_id: 'route_2',
      route_name: 'Route 2: SH 9 via Yelahanka - Doddaballapur Bypass',
      route_type: 'State Highway',
      description: 'Alternative bypass avoiding Devanahalli airport bottlenecks with steady flow',
      distance_km: 64.8,
      baseline_duration_minutes: 68.0,
      predicted_duration_minutes: 79.0,
      predicted_speed_kmh: 49.2,
      congestion_percentage: 38.0,
      congestion_level: 'Moderate',
      congestion_color: '#10B981',
      is_recommended: false
    },
    {
      route_id: 'route_3',
      route_name: 'Route 3: Urban Arterial via Bagalur - Vijayapura Corridor',
      route_type: 'Arterial Road',
      description: 'Surface state corridor with local township access and speed limits',
      distance_km: 61.5,
      baseline_duration_minutes: 74.0,
      predicted_duration_minutes: 92.4,
      predicted_speed_kmh: 39.9,
      congestion_percentage: 68.0,
      congestion_level: 'Heavy',
      congestion_color: '#F97316',
      is_recommended: false
    }
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>('route_1');

  const handleSearchRoutes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!start.trim() || !dest.trim()) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await apiFetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          start_location: start.trim(),
          destination: dest.trim(),
          start_coords: startCoords
            ? { lat: startCoords.lat, lon: startCoords.lon, name: startCoords.name, state: startCoords.state, road: startCoords.road }
            : null,
          destination_coords: destCoords
            ? { lat: destCoords.lat, lon: destCoords.lon, name: destCoords.name, state: destCoords.state, road: destCoords.road }
            : null,
          prediction_date: new Date().toISOString().split('T')[0],
          prediction_time: '08:30'
        })
      });
      if (!res.ok) {
        let serverError = '';
        let errBody: any = null;
        try {
          errBody = await res.json();
          serverError = errBody?.error || '';
        } catch {
          serverError = '';
        }
        if (res.status === 409 && errBody?.ambiguous && Array.isArray(errBody.candidates)) {
          throw new Error(
            `${serverError || 'Multiple places match your input.'} Please pick the exact place from the search dropdown (${errBody.candidates.slice(0, 3).map((c: any) => c.name).join(' | ')}).`
          );
        }
        throw new Error(serverError || `Route service returned HTTP ${res.status}`);
      }
      const data = await res.json();
      const fetched = data.routes || [];
      setRoutes(fetched);
      const recId = data.recommended_route_id || fetched[0]?.route_id || 'route_1';
      setSelectedId(recId);
      const recRoute = fetched.find((r: any) => r.route_id === recId) || fetched[0];
      if (onSelectRoute && recRoute) {
        onSelectRoute(recRoute, fetched, data.query);
      }
    } catch (err: any) {
      console.warn('Route search error:', err);
      setErrorMsg(err?.message || 'Unable to compute routes right now. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Route Search Banner */}
      <div className="ui-card rounded-2xl p-4 sm:p-6">
        <div className="mb-4">
          <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-400 font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-1">
            <GitCompare className="w-4 h-4" /> Multi-Corridor Routing Engine
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
            Alternative Route Comparison &amp; Congestion Analysis
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Compare real travel times, expected delays, and congestion severity across any city, town, village, or landmark in India.
          </p>
        </div>

        <form onSubmit={handleSearchRoutes} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Start Location</label>
            <LocationAutocomplete
              value={start}
              onChange={setStart}
              onSelectLocation={setStartCoords}
              placeholder="Any city/place in India (e.g. Bengaluru)"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Destination</label>
            <LocationAutocomplete
              value={dest}
              onChange={setDest}
              onSelectLocation={setDestCoords}
              placeholder="Any city/place in India (e.g. Sabarimala, Kerala)"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-2.5 rounded-xl text-xs transition-all shadow-glow-cyan flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {isLoading ? 'Computing Routes...' : 'Compare Available Routes'}
            </button>
          </div>
        </form>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/40 text-red-700 dark:text-red-300 text-xs flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Routes Matrix Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
        {routes.map((route) => {
          const isSelected = route.route_id === selectedId;
          const isRec = route.is_recommended;
          const gmapsUrl = buildGoogleMapsDirectionsUrl(route, start, dest, true);

          return (
            <div
              key={route.route_id}
              onClick={() => {
                setSelectedId(route.route_id);
                if (onSelectRoute) onSelectRoute(route, routes, { start_location: start, destination: dest });
              }}
              className={`cursor-pointer rounded-2xl p-5 ui-card transition-all relative flex flex-col justify-between gap-4 ${
                isRec
                  ? 'border-emerald-500/70 ring-1 ring-emerald-500/20'
                  : isSelected
                  ? 'border-cyan-500/70 ring-1 ring-cyan-500/20'
                  : 'hover:border-slate-400 dark:hover:border-slate-600'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-md text-slate-950 uppercase"
                    style={{ backgroundColor: route.congestion_color }}
                  >
                    {route.congestion_level}
                  </span>
                  {isRec && (
                    <span className="text-[10px] font-extrabold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Optimal Path
                    </span>
                  )}
                </div>

                <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1 leading-snug">{route.route_name}</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">{route.description}</p>
              </div>

              <div className="space-y-3">
                <div className="space-y-2 pt-3 border-t border-slate-200 dark:border-slate-800 text-xs tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Total Distance:</span>
                    <span className="text-slate-900 dark:text-slate-200 font-semibold">{route.distance_km} km</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Free Flow Time:</span>
                    <span className="text-slate-700 dark:text-slate-300 font-mono">{route.baseline_duration_minutes} min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Predicted Time:</span>
                    <span className="text-cyan-700 dark:text-cyan-300 font-bold font-mono">{route.predicted_duration_minutes} min</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Predicted Delay:</span>
                    <span className="font-bold text-red-600 dark:text-red-400 font-mono">
                      +{Math.max(0, Math.round((route.predicted_duration_minutes - route.baseline_duration_minutes) * 10) / 10)} min
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Congestion:</span>
                    <span className="font-bold font-mono" style={{ color: route.congestion_color }}>
                      {route.congestion_percentage}%
                    </span>
                  </div>
                </div>

                <a
                  href={gmapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="w-full justify-center py-2 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 border border-emerald-200 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 font-semibold text-xs flex items-center gap-1.5 transition-all"
                >
                  <Navigation className="w-3.5 h-3.5 shrink-0" />
                  <span>Open in Google Maps</span>
                  <ExternalLink className="w-3 h-3 shrink-0 opacity-80" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comparative Analysis Callout */}
      <div className="p-4 rounded-xl bg-navy-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 flex items-center gap-3 shadow-sm">
        <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/40 text-emerald-600 dark:text-emerald-400 shrink-0">
          <Zap className="w-4 h-4" />
        </div>
        <div>
          <span className="font-bold text-emerald-700 dark:text-emerald-400">AI Routing Insight:</span> The recommended route minimizes expected delay compared to secondary urban arterials by avoiding bottleneck signals and peak queues.
        </div>
      </div>
    </div>
  );
};
