import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { apiFetch } from '../api';
import { buildGoogleMapsDirectionsUrl } from '../utils/googleMaps';
import { LocationAutocomplete, SelectedGeoPoint } from './LocationAutocomplete';
import {
  TrendingUp,
  Search,
  Calendar,
  Clock,
  CloudRain,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Navigation,
  ExternalLink
} from 'lucide-react';
import {
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';

interface FuturePredictionViewProps {
  onPredictionComplete: (routes: any[], queryInfo: any, selectedRouteId?: string) => void;
  initialStart?: string;
  initialDest?: string;
}

export const FuturePredictionView: React.FC<FuturePredictionViewProps> = ({
  onPredictionComplete,
  initialStart,
  initialDest
}) => {
  const { user } = useAuth();
  const { isDark } = useTheme();

  // Inputs
  const [startLocation, setStartLocation] = useState(initialStart || 'Bengaluru');
  const [destination, setDestination] = useState(initialDest || 'Chikkaballapur');
  const [startCoords, setStartCoords] = useState<SelectedGeoPoint | null>(null);
  const [destCoords, setDestCoords] = useState<SelectedGeoPoint | null>(null);

  useEffect(() => {
    if (initialStart) {
      setStartLocation(initialStart);
      setStartCoords(null);
    }
    if (initialDest) {
      setDestination(initialDest);
      setDestCoords(null);
    }
  }, [initialStart, initialDest]);

  // Default future date (tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];

  const [predictionDate, setPredictionDate] = useState(tomorrowStr);
  const [predictionTime, setPredictionTime] = useState('08:30');
  const [weatherCondition, setWeatherCondition] = useState('Clear');
  const [temperature] = useState(25.0);

  // States
  const [isLoading, setIsLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState<any>(null);
  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [ambiguousInfo, setAmbiguousInfo] = useState<{ field: 'start' | 'destination'; candidates: SelectedGeoPoint[] } | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Quick preset shortcuts (All-India Highways & Pilgrimage Hubs)
  const presets = [
    { start: 'Bengaluru', dest: 'Chikkaballapur' },
    { start: 'Bengaluru', dest: 'Sabarimala, Kerala' },
    { start: 'Hebbal, Bengaluru', dest: 'Kempegowda Airport (KIA)' },
    { start: 'Mumbai', dest: 'Pune' },
    { start: 'Delhi', dest: 'Jaipur' }
  ];

  const handlePredict = async (
    e?: React.FormEvent,
    override?: { start?: string; dest?: string; sCoords?: SelectedGeoPoint | null; dCoords?: SelectedGeoPoint | null }
  ) => {
    if (e) e.preventDefault();
    const sText = (override?.start ?? startLocation).trim();
    const dText = (override?.dest ?? destination).trim();
    const sPt = override && 'sCoords' in override ? override.sCoords : startCoords;
    const dPt = override && 'dCoords' in override ? override.dCoords : destCoords;

    if (!sText || !dText) {
      setPredictionError('Please enter both a starting location and a destination.');
      return;
    }

    setIsLoading(true);
    setPredictionError(null);
    setAmbiguousInfo(null);
    setSaveStatus(null);

    try {
      const res = await apiFetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          start_location: sText,
          destination: dText,
          start_coords: sPt
            ? { lat: sPt.lat, lon: sPt.lon, name: sPt.name, short_name: sPt.short_name, district: sPt.district, state: sPt.state, road: sPt.road }
            : null,
          destination_coords: dPt
            ? { lat: dPt.lat, lon: dPt.lon, name: dPt.name, short_name: dPt.short_name, district: dPt.district, state: dPt.state, road: dPt.road }
            : null,
          prediction_date: predictionDate,
          prediction_time: predictionTime,
          weather_condition: weatherCondition,
          temperature: Number(temperature)
        })
      });

      if (!res.ok) {
        let serverError = '';
        let errBody: any = null;
        try {
          errBody = await res.json();
          serverError = errBody?.error || '';
        } catch {
          serverError = await res.text().catch(() => '');
        }
        if (res.status === 409 && errBody?.ambiguous) {
          setAmbiguousInfo({ field: errBody.field, candidates: errBody.candidates || [] });
        }
        throw new Error(serverError || `Prediction server returned HTTP ${res.status}`);
      }

      const data = await res.json();
      if (!data || !Array.isArray(data.routes) || data.routes.length === 0) {
        throw new Error('Prediction response did not contain route forecast data.');
      }

      setPredictionResult(data);
      setSelectedRouteId(data.recommended_route_id || data.routes[0]?.route_id);

      // Notify parent to display on 3D map
      onPredictionComplete(data.routes, data.query);

      // Save to Firestore automatically if user is signed in
      if (user) {
        try {
          const recRoute =
            data.routes.find((r: any) => r.route_id === data.recommended_route_id) || data.routes[0];

          await addDoc(collection(db, 'search_history'), {
            ownerId: user.uid,
            startLocation: String(data.query.start_location).slice(0, 256),
            destination: String(data.query.destination).slice(0, 256),
            searchDate: new Date().toISOString(),
            predictionDate: `${data.query.prediction_date} ${data.query.prediction_time}`.slice(0, 50),
            selectedRoute: String(recRoute.route_name || 'Primary Highway').slice(0, 128),
            createdAt: new Date().toISOString()
          });

          const coords = recRoute.coordinates || [];
          await addDoc(collection(db, 'predictions'), {
            ownerId: user.uid,
            startLocation: String(data.query.start_location).slice(0, 256),
            destination: String(data.query.destination).slice(0, 256),
            coordinates: coords.length > 0 ? JSON.stringify([coords[0], coords[coords.length - 1]]).slice(0, 512) : '[]',
            predictedVehicleCount: Number(recRoute.predicted_vehicle_count) || 0,
            predictedSpeed: Number(recRoute.predicted_speed_kmh) || 0,
            congestionPercentage: Math.min(100, Math.max(0, Number(recRoute.congestion_percentage) || 0)),
            congestionLevel: String(recRoute.congestion_level || 'Moderate').slice(0, 32),
            predictionDate: `${data.query.prediction_date} ${data.query.prediction_time}`.slice(0, 50),
            modelVersion: String(data.model_metadata?.model_version || 'v1.4.0').slice(0, 64),
            forecast15Days: Array.isArray(data.forecast_15_days) ? data.forecast_15_days.slice(0, 15) : [],
            createdAt: new Date().toISOString()
          });

          setSaveStatus('Prediction & search record securely stored in Cloud Firestore.');
        } catch (dbErr) {
          console.warn('Firestore save notice:', dbErr);
        }
      }
    } catch (err: any) {
      console.error('Prediction error:', err);
      setPredictionError(
        err?.message || 'Unable to generate prediction right now. Please verify your connection and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const chartGrid = isDark ? '#1E293B' : '#E2E8F0';
  const chartAxis = isDark ? '#94A3B8' : '#64748B';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0B1120' : '#FFFFFF',
    borderColor: isDark ? '#334155' : '#CBD5E1',
    borderRadius: '12px',
    fontSize: '11px',
    color: isDark ? '#F1F5F9' : '#0F172A',
    boxShadow: isDark ? '0 12px 24px rgba(0,0,0,0.45)' : '0 10px 24px rgba(15,23,42,0.12)'
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Search & Prediction Form Card */}
      <div className="ui-card border-cyan-500/25 dark:border-cyan-500/30 rounded-2xl p-4 sm:p-6 relative">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div>
            <div className="inline-flex items-center gap-2 text-cyan-700 dark:text-cyan-400 font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-1">
              <TrendingUp className="w-4 h-4" /> Machine Learning Traffic Forecaster
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
              Future Traffic Prediction &amp; Route Optimization
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
              Search any city, town, district, shrine, or highway landmark anywhere in India. Pick from live suggestions for exact pin routing and 15-day ML forecasting.
            </p>
          </div>

          {/* Quick Preset Selector */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">Presets:</span>
            {presets.map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setStartLocation(p.start);
                  setDestination(p.dest);
                  setStartCoords(null);
                  setDestCoords(null);
                  setPredictionError(null);
                }}
                className="px-2.5 py-1 rounded-lg bg-navy-850 border border-slate-200 dark:border-slate-700 hover:border-cyan-500/60 text-[11px] font-medium text-slate-700 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300 transition-all"
              >
                {p.start.split(',')[0]} → {p.dest.split(',')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handlePredict} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Starting Location
            </label>
            <LocationAutocomplete
              required
              value={startLocation}
              onChange={setStartLocation}
              onSelectLocation={setStartCoords}
              placeholder="Any place in India (e.g. Bengaluru)"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" /> Destination
            </label>
            <LocationAutocomplete
              required
              value={destination}
              onChange={setDestination}
              onSelectLocation={setDestCoords}
              placeholder="Any place in India (e.g. Sabarimala, Kerala)"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Prediction Date
            </label>
            <input
              type="date"
              required
              value={predictionDate}
              onChange={(e) => setPredictionDate(e.target.value)}
              className="w-full bg-navy-850 border border-slate-300 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" /> Target Time
            </label>
            <select
              value={predictionTime}
              onChange={(e) => setPredictionTime(e.target.value)}
              className="w-full bg-navy-850 border border-slate-300 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
            >
              <option value="07:30">07:30 AM (Early Rush)</option>
              <option value="08:30">08:30 AM (Morning Peak)</option>
              <option value="09:30">09:30 AM (Late Morning)</option>
              <option value="12:00">12:00 PM (Midday Flow)</option>
              <option value="15:30">03:30 PM (Early Afternoon)</option>
              <option value="17:30">05:30 PM (Evening Peak)</option>
              <option value="19:00">07:00 PM (Post Rush)</option>
              <option value="22:00">10:00 PM (Night Transit)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
              <CloudRain className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" /> Weather
            </label>
            <select
              value={weatherCondition}
              onChange={(e) => setWeatherCondition(e.target.value)}
              className="w-full bg-navy-850 border border-slate-300 dark:border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
            >
              <option value="Clear">Clear</option>
              <option value="Drizzle">Drizzle</option>
              <option value="Rain">Rain</option>
              <option value="Mist/Fog">Mist / Fog</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold py-2.5 px-3 rounded-xl text-xs transition-all shadow-glow-cyan flex items-center justify-center gap-2 disabled:opacity-50 active:scale-[0.98]"
            >
              {isLoading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Predicting...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">SEARCH &amp; PREDICT</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Visible Error Banner & Ambiguous Location Picker */}
        {predictionError && (
          <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-500/40 text-red-700 dark:text-red-300 text-xs space-y-2">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
              <span>{predictionError}</span>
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
                        setStartLocation(label);
                        setStartCoords(cand);
                        handlePredict(undefined, { start: label, sCoords: cand });
                      } else {
                        setDestination(label);
                        setDestCoords(cand);
                        handlePredict(undefined, { dest: label, dCoords: cand });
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

        {/* Success / Saved Notification */}
        {saveStatus && (
          <div className="mt-4 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{saveStatus}</span>
          </div>
        )}
      </div>

      {/* Results Section */}
      {predictionResult && (
        <div className="space-y-4 sm:space-y-6 animate-fade-up">
          {/* Alternative Routes Comparison Cards */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-3">
              <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-600 dark:text-cyan-400" /> Alternative Route Options &amp; ML Congestion Evaluation
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Found {predictionResult.routes.length} routes for {predictionResult.query.prediction_date} ({predictionResult.query.prediction_time})
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {predictionResult.routes.map((route: any) => {
                const isSelected = route.route_id === selectedRouteId;
                const isRecommended = route.is_recommended;

                return (
                  <div
                    key={route.route_id}
                    onClick={() => {
                      setSelectedRouteId(route.route_id);
                      onPredictionComplete(predictionResult.routes, predictionResult.query, route.route_id);
                    }}
                    className={`cursor-pointer rounded-2xl p-5 ui-card relative transition-all flex flex-col justify-between gap-3 ${
                      isRecommended
                        ? 'border-emerald-500/70 ring-1 ring-emerald-500/20'
                        : isSelected
                        ? 'border-cyan-500/70 ring-1 ring-cyan-500/20'
                        : 'hover:border-slate-400 dark:hover:border-slate-600'
                    }`}
                  >
                    {isRecommended && (
                      <span className="absolute -top-2.5 right-4 bg-emerald-500 text-slate-950 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full shadow-sm">
                        ★ Recommended Route
                      </span>
                    )}

                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-slate-100 leading-snug">{route.route_name}</span>
                        <span
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold text-slate-950 uppercase shrink-0"
                          style={{ backgroundColor: route.congestion_color }}
                        >
                          {route.congestion_level}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{route.description}</p>
                    </div>

                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3 text-xs bg-navy-850 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800/80">
                        <div>
                          <span className="text-slate-500 text-[10px] block">Distance</span>
                          <span className="text-slate-900 dark:text-slate-100 font-semibold tabular-nums">{route.distance_km} km</span>
                        </div>
                        <div>
                          <span className="text-slate-500 text-[10px] block">Predicted Travel Time</span>
                          <span className="text-cyan-700 dark:text-cyan-300 font-semibold tabular-nums">{route.predicted_duration_minutes} min</span>
                        </div>
                        <div>
                          <span className="text-slate-500 text-[10px] block">Predicted Speed</span>
                          <span className="text-slate-900 dark:text-slate-100 font-semibold tabular-nums">{route.predicted_speed_kmh} km/h</span>
                        </div>
                        <div>
                          <span className="text-slate-500 text-[10px] block">Congestion Index</span>
                          <span className="font-bold tabular-nums" style={{ color: route.congestion_color }}>
                            {route.congestion_percentage}%
                          </span>
                        </div>
                      </div>

                      <a
                        href={buildGoogleMapsDirectionsUrl(
                          route,
                          predictionResult.query.start_location,
                          predictionResult.query.destination,
                          true
                        )}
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
          </div>

          {/* 15-DAY FUTURE TRAFFIC FORECAST */}
          <div className="ui-card rounded-2xl p-4 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-cyan-600 dark:text-cyan-400" /> 15-Day Future Traffic Forecast
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  Consecutive daily ML traffic volume, velocity, and congestion predictions along target corridor.
                </p>
              </div>
              <div className="text-xs text-slate-700 dark:text-slate-300 bg-navy-850 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 font-mono w-fit">
                {predictionResult.query.start_location} → {predictionResult.query.destination}
              </div>
            </div>

            {/* 15-Day Trend Chart */}
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={predictionResult.forecast_15_days}>
                  <defs>
                    <linearGradient id="congGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={isDark ? 0.4 : 0.25} />
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} />
                  <XAxis dataKey="date" stroke={chartAxis} tick={{ fontSize: 10, fill: chartAxis }} />
                  <YAxis yAxisId="left" stroke={chartAxis} tick={{ fontSize: 10, fill: chartAxis }} unit="%" />
                  <YAxis yAxisId="right" orientation="right" stroke={chartAxis} tick={{ fontSize: 10, fill: chartAxis }} unit=" km/h" />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="congestion_percentage"
                    name="Congestion Index (%)"
                    stroke="#06B6D4"
                    fillOpacity={1}
                    fill="url(#congGradient)"
                    strokeWidth={2.5}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="predicted_speed_kmh"
                    name="Avg Speed (km/h)"
                    stroke="#10B981"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* 15-Day Detailed Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
              <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                <thead className="bg-navy-850 text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th className="py-2.5 px-3">Day</th>
                    <th className="py-2.5 px-3">Date</th>
                    <th className="py-2.5 px-3">Day of Week</th>
                    <th className="py-2.5 px-3">Weather</th>
                    <th className="py-2.5 px-3">Vehicles (est)</th>
                    <th className="py-2.5 px-3">Avg Speed</th>
                    <th className="py-2.5 px-3">Density</th>
                    <th className="py-2.5 px-3">Congestion %</th>
                    <th className="py-2.5 px-3">Category</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/60 font-mono text-[11px] tabular-nums">
                  {predictionResult.forecast_15_days.map((item: any) => (
                    <tr key={item.day_index} className="hover:bg-navy-850/80 transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-cyan-700 dark:text-cyan-400">Day {item.day_index}</td>
                      <td className="py-2.5 px-3">{item.date}</td>
                      <td className="py-2.5 px-3 text-slate-900 dark:text-slate-200 font-sans font-medium">{item.day_of_week}</td>
                      <td className="py-2.5 px-3 font-sans">{item.weather}</td>
                      <td className="py-2.5 px-3">{Math.round(item.predicted_vehicle_count).toLocaleString()}</td>
                      <td className="py-2.5 px-3">{item.predicted_speed_kmh} km/h</td>
                      <td className="py-2.5 px-3">{item.predicted_density_veh_km} veh/km</td>
                      <td className="py-2.5 px-3 font-bold" style={{ color: item.congestion_color }}>
                        {item.congestion_percentage}%
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className="px-2 py-0.5 rounded-md text-[10px] font-bold text-slate-950 uppercase"
                          style={{ backgroundColor: item.congestion_color }}
                        >
                          {item.congestion_level}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
