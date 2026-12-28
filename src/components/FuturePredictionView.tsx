import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import {
  TrendingUp,
  Search,
  Calendar,
  Clock,
  CloudRain,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  ArrowRight,
  Sparkles,
  BookmarkPlus,
  Layers,
  Car,
  Gauge
} from 'lucide-react';
import {
  LineChart,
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
  onPredictionComplete: (routes: any[], queryInfo: any) => void;
}

export const FuturePredictionView: React.FC<FuturePredictionViewProps> = ({
  onPredictionComplete
}) => {
  const { user } = useAuth();

  // Inputs
  const [startLocation, setStartLocation] = useState('Bengaluru');
  const [destination, setDestination] = useState('Chikkaballapur');
  
  // Default future date (tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  
  const [predictionDate, setPredictionDate] = useState(tomorrowStr);
  const [predictionTime, setPredictionTime] = useState('08:30');
  const [weatherCondition, setWeatherCondition] = useState('Clear');
  const [temperature, setTemperature] = useState(25.0);

  // States
  const [isLoading, setIsLoading] = useState(false);
  const [predictionResult, setPredictionResult] = useState<any>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  // Quick preset shortcuts (Indian National Highways & Global)
  const presets = [
    { start: 'Bengaluru', dest: 'Chikkaballapur' },
    { start: 'Hebbal, Bengaluru', dest: 'Kempegowda Airport (KIA)' },
    { start: 'Bengaluru', dest: 'Mysuru' },
    { start: 'Mumbai', dest: 'Pune' },
    { start: 'Delhi', dest: 'Gurugram' },
    { start: 'Times Square, New York', dest: 'JFK Airport, NY' }
  ];

  const handlePredict = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!startLocation.trim() || !destination.trim()) return;

    setIsLoading(true);
    setSaveStatus(null);
    setIsSaved(false);

    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          start_location: startLocation.trim(),
          destination: destination.trim(),
          prediction_date: predictionDate,
          prediction_time: predictionTime,
          weather_condition: weatherCondition,
          temperature: parseFloat(temperature.toString())
        })
      });

      if (!res.ok) throw new Error('Prediction API failed');
      const data = await res.json();
      setPredictionResult(data);
      setSelectedRouteId(data.recommended_route_id);

      // Notify parent to display on 3D map
      onPredictionComplete(data.routes, data.query);

      // Save to Firestore automatically if user is signed in
      if (user) {
        try {
          const recRoute = data.routes.find((r: any) => r.route_id === data.recommended_route_id) || data.routes[0];
          
          // 1. Save Search History
          await addDoc(collection(db, 'search_history'), {
            ownerId: user.uid,
            startLocation: data.query.start_location,
            destination: data.query.destination,
            searchDate: new Date().toISOString(),
            predictionDate: `${data.query.prediction_date} ${data.query.prediction_time}`,
            selectedRoute: recRoute.route_name,
            createdAt: new Date().toISOString()
          });

          // 2. Save Prediction Record
          await addDoc(collection(db, 'predictions'), {
            ownerId: user.uid,
            startLocation: data.query.start_location,
            destination: data.query.destination,
            coordinates: JSON.stringify([recRoute.coordinates[0], recRoute.coordinates[recRoute.coordinates.length - 1]]),
            predictedVehicleCount: recRoute.predicted_vehicle_count,
            predictedSpeed: recRoute.predicted_speed_kmh,
            congestionPercentage: recRoute.congestion_percentage,
            congestionLevel: recRoute.congestion_level,
            predictionDate: `${data.query.prediction_date} ${data.query.prediction_time}`,
            modelVersion: data.model_metadata.model_version || 'v1.4.0',
            forecast15Days: data.forecast_15_days,
            createdAt: new Date().toISOString()
          });

          setIsSaved(true);
          setSaveStatus('Prediction & search record securely stored in Cloud Firestore.');
        } catch (dbErr) {
          console.warn('Firestore save notice:', dbErr);
        }
      }
    } catch (err: any) {
      console.error('Prediction error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Search & Prediction Form Header Card */}
      <div className="bg-navy-900/90 border border-cyan-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1">
              <TrendingUp className="w-4 h-4" /> Machine Learning Traffic Forecaster
            </div>
            <h2 className="text-xl font-bold text-slate-100">Future Traffic Prediction & Route Optimization</h2>
            <p className="text-xs text-slate-400 mt-1">
              Enter origin, destination, and target date/time. The trained XGBoost & Random Forest model evaluates historical commute profiles, diurnal volume spikes, and weather degradation.
            </p>
          </div>

          {/* Quick Preset Selector */}
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[11px] text-slate-400 mr-1">Presets:</span>
            {presets.slice(0, 3).map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setStartLocation(p.start);
                  setDestination(p.dest);
                }}
                className="px-2.5 py-1 rounded-lg bg-navy-950 border border-slate-700 hover:border-cyan-500/50 text-[11px] text-slate-300 hover:text-cyan-300 transition-all"
              >
                {p.start.split(',')[0]} → {p.dest.split(',')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Form Inputs */}
        <form onSubmit={handlePredict} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {/* Start Location */}
          <div className="lg:col-span-1">
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Starting Location
            </label>
            <input
              type="text"
              required
              value={startLocation}
              onChange={(e) => setStartLocation(e.target.value)}
              placeholder="e.g. Times Square, NY"
              className="w-full bg-navy-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 placeholder:text-slate-600"
            />
          </div>

          {/* Destination */}
          <div className="lg:col-span-1">
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" /> Destination
            </label>
            <input
              type="text"
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="e.g. JFK Airport, NY"
              className="w-full bg-navy-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 placeholder:text-slate-600"
            />
          </div>

          {/* Prediction Date */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-blue-400" /> Prediction Date
            </label>
            <input
              type="date"
              required
              value={predictionDate}
              onChange={(e) => setPredictionDate(e.target.value)}
              className="w-full bg-navy-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
            />
          </div>

          {/* Prediction Time */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-purple-400" /> Target Time
            </label>
            <select
              value={predictionTime}
              onChange={(e) => setPredictionTime(e.target.value)}
              className="w-full bg-navy-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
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

          {/* Search Button */}
          <div className="flex items-end">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold py-2.5 rounded-xl text-xs transition-all shadow-glow-cyan flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                  <span>Executing ML...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>SEARCH & PREDICT</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* Success / Saved notification */}
        {saveStatus && (
          <div className="mt-4 p-2.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{saveStatus}</span>
          </div>
        )}
      </div>

      {/* Results Section */}
      {predictionResult && (
        <div className="space-y-6">
          {/* Alternative Routes Comparison Cards */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" /> Alternative Route Options & ML Congestion Evaluation
              </h3>
              <span className="text-xs text-slate-400">
                Found {predictionResult.routes.length} verified routes for {predictionResult.query.prediction_date}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {predictionResult.routes.map((route: any) => {
                const isSelected = route.route_id === selectedRouteId;
                const isRecommended = route.is_recommended;
                
                return (
                  <div
                    key={route.route_id}
                    onClick={() => setSelectedRouteId(route.route_id)}
                    className={`cursor-pointer rounded-2xl p-5 border transition-all relative ${
                      isRecommended
                        ? 'bg-navy-900/95 border-emerald-500/60 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                        : isSelected
                        ? 'bg-navy-900/95 border-cyan-500/60 shadow-glow-cyan'
                        : 'bg-navy-900/70 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {isRecommended && (
                      <span className="absolute -top-2.5 right-4 bg-emerald-500 text-slate-950 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full shadow-sm">
                        ★ Recommended Route
                      </span>
                    )}

                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-bold text-slate-100">{route.route_name}</span>
                      <span
                        className="px-2 py-0.5 rounded text-[11px] font-bold text-slate-950 uppercase"
                        style={{ backgroundColor: route.congestion_color }}
                      >
                        {route.congestion_level}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 mb-4 line-clamp-2">{route.description}</p>

                    <div className="grid grid-cols-2 gap-3 text-xs bg-navy-950/80 p-3 rounded-xl border border-slate-800/80">
                      <div>
                        <span className="text-slate-500 text-[10px] block">Distance</span>
                        <span className="text-slate-200 font-semibold">{route.distance_km} km</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Predicted Travel Time</span>
                        <span className="text-cyan-300 font-semibold">{route.predicted_duration_minutes} min</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Predicted Speed</span>
                        <span className="text-slate-200 font-semibold">{route.predicted_speed_kmh} km/h</span>
                      </div>
                      <div>
                        <span className="text-slate-500 text-[10px] block">Congestion Index</span>
                        <span className="font-bold" style={{ color: route.congestion_color }}>
                          {route.congestion_percentage}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 15-DAY FUTURE TRAFFIC FORECAST */}
          <div className="bg-navy-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-cyan-400" /> 15-Day Future Traffic Forecast
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Consecutive daily ML traffic volume, velocity, and congestion predictions along target corridor.
                </p>
              </div>
              <div className="text-xs text-slate-300 bg-navy-950 px-3 py-1.5 rounded-xl border border-slate-800 font-mono">
                Corridor: {predictionResult.query.start_location} → {predictionResult.query.destination}
              </div>
            </div>

            {/* 15-Day Trend Chart */}
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={predictionResult.forecast_15_days}>
                  <defs>
                    <linearGradient id="congGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0}/>
                    </linearGradient>
                    <linearGradient id="volGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                  <XAxis dataKey="date" stroke="#64748B" tick={{ fontSize: 10 }} />
                  <YAxis yAxisId="left" stroke="#64748B" tick={{ fontSize: 10 }} unit="%" />
                  <YAxis yAxisId="right" orientation="right" stroke="#64748B" tick={{ fontSize: 10 }} unit=" km/h" />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0B1120', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                    itemStyle={{ color: '#E2E8F0' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="congestion_percentage"
                    name="Congestion Index (%)"
                    stroke="#06B6D4"
                    fillOpacity={1}
                    fill="url(#congGradient)"
                    strokeWidth={2}
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="predicted_speed_kmh"
                    name="Avg Speed (km/h)"
                    stroke="#10B981"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* 15-Day Detailed Table */}
            <div className="overflow-x-auto rounded-xl border border-slate-800">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-navy-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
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
                <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
                  {predictionResult.forecast_15_days.map((item: any) => (
                    <tr key={item.day_index} className="hover:bg-navy-950/60 transition-colors">
                      <td className="py-2.5 px-3 font-semibold text-cyan-400">Day {item.day_index}</td>
                      <td className="py-2.5 px-3">{item.date}</td>
                      <td className="py-2.5 px-3 text-slate-200">{item.day_of_week}</td>
                      <td className="py-2.5 px-3">{item.weather}</td>
                      <td className="py-2.5 px-3">{Math.round(item.predicted_vehicle_count).toLocaleString()}</td>
                      <td className="py-2.5 px-3">{item.predicted_speed_kmh} km/h</td>
                      <td className="py-2.5 px-3">{item.predicted_density_veh_km} veh/km</td>
                      <td className="py-2.5 px-3 font-bold" style={{ color: item.congestion_color }}>
                        {item.congestion_percentage}%
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold text-slate-950 uppercase"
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
