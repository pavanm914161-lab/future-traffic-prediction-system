import React, { useState } from 'react';
import { GitCompare, MapPin, Search, Clock, ArrowRight, ShieldCheck, CheckCircle2, AlertTriangle, Zap, Fuel, Activity } from 'lucide-react';

interface RouteComparisonViewProps {
  initialRoutes?: any[];
  onSelectRoute?: (route: any) => void;
}

export const RouteComparisonView: React.FC<RouteComparisonViewProps> = ({
  initialRoutes = [],
  onSelectRoute
}) => {
  const [start, setStart] = useState('Bengaluru, Karnataka');
  const [dest, setDest] = useState('Chikkaballapur, Karnataka');
  const [routes, setRoutes] = useState<any[]>(initialRoutes.length > 0 ? initialRoutes : [
    {
      route_id: "route_1",
      route_name: "Route 1: NH 44 (Bengaluru-Hyderabad National Highway via Hebbal)",
      route_type: "National Highway",
      description: "Fastest dual-carriageway corridor with grade-separated elevated airport expressway",
      distance_km: 57.7,
      baseline_duration_minutes: 58.2,
      predicted_duration_minutes: 68.5,
      predicted_speed_kmh: 50.5,
      congestion_percentage: 48.0,
      congestion_level: "Moderate",
      congestion_color: "#F59E0B",
      is_recommended: true
    },
    {
      route_id: "route_2",
      route_name: "Route 2: SH 9 via Yelahanka - Doddaballapur Bypass",
      route_type: "State Highway",
      description: "Alternative bypass avoiding Devanahalli airport bottlenecks with steady flow",
      distance_km: 64.8,
      baseline_duration_minutes: 68.0,
      predicted_duration_minutes: 79.0,
      predicted_speed_kmh: 49.2,
      congestion_percentage: 38.0,
      congestion_level: "Moderate",
      congestion_color: "#10B981",
      is_recommended: false
    },
    {
      route_id: "route_3",
      route_name: "Route 3: Urban Arterial via Bagalur - Vijayapura Corridor",
      route_type: "Arterial Road",
      description: "Surface state corridor with local township access and speed limits",
      distance_km: 61.5,
      baseline_duration_minutes: 74.0,
      predicted_duration_minutes: 92.4,
      predicted_speed_kmh: 39.9,
      congestion_percentage: 68.0,
      congestion_level: "Heavy",
      congestion_color: "#F97316",
      is_recommended: false
    }
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [selectedId, setSelectedId] = useState<string>("route_1");

  const handleSearchRoutes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!start.trim() || !dest.trim()) return;
    setIsLoading(true);
    try {
      const res = await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          start_location: start,
          destination: dest,
          prediction_date: new Date().toISOString().split('T')[0],
          prediction_time: "08:30"
        })
      });
      if (res.ok) {
        const data = await res.json();
        setRoutes(data.routes);
        setSelectedId(data.recommended_route_id);
      }
    } catch (err) {
      console.warn('Route search error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Route Search Banner */}
      <div className="bg-navy-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1">
              <GitCompare className="w-4 h-4" /> Multi-Corridor Routing Engine
            </div>
            <h2 className="text-xl font-bold text-slate-100">Alternative Route Comparison & Congestion Analysis</h2>
            <p className="text-xs text-slate-400 mt-1">
              Compare travel times, expected delays, and congestion severity across available paths between your origin and destination.
            </p>
          </div>
        </div>

        <form onSubmit={handleSearchRoutes} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Start Location</label>
            <input
              type="text"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="w-full bg-navy-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Destination</label>
            <input
              type="text"
              value={dest}
              onChange={(e) => setDest(e.target.value)}
              className="w-full bg-navy-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold py-2 rounded-xl text-xs transition-all shadow-glow-cyan flex items-center justify-center gap-1.5"
            >
              {isLoading ? 'Computing Routes...' : 'Compare Available Routes'}
            </button>
          </div>
        </form>
      </div>

      {/* Routes Matrix Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {routes.map((route) => {
          const isSelected = route.route_id === selectedId;
          const isRec = route.is_recommended;

          return (
            <div
              key={route.route_id}
              onClick={() => {
                setSelectedId(route.route_id);
                if (onSelectRoute) onSelectRoute(route);
              }}
              className={`cursor-pointer rounded-2xl p-5 border transition-all relative flex flex-col justify-between ${
                isRec
                  ? 'bg-navy-900/90 border-emerald-500/70 shadow-[0_0_25px_rgba(16,185,129,0.25)]'
                  : isSelected
                  ? 'bg-navy-900/90 border-cyan-500/60 shadow-glow-cyan'
                  : 'bg-navy-900/70 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded text-slate-950 uppercase"
                    style={{ backgroundColor: route.congestion_color }}
                  >
                    {route.congestion_level}
                  </span>
                  {isRec && (
                    <span className="text-[10px] font-extrabold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Optimal Path
                    </span>
                  )}
                </div>

                <h4 className="text-sm font-bold text-slate-100 mb-1">{route.route_name}</h4>
                <p className="text-xs text-slate-400 mb-4">{route.description}</p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-slate-800">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Total Distance:</span>
                  <span className="text-slate-200 font-semibold">{route.distance_km} km</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Free Flow Travel Time:</span>
                  <span className="text-slate-300 font-mono">{route.baseline_duration_minutes} min</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Congested Expected Time:</span>
                  <span className="text-cyan-300 font-bold font-mono">{route.predicted_duration_minutes} min</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Predicted Delay:</span>
                  <span className="font-bold text-red-400 font-mono">
                    +{Math.max(0, Math.round((route.predicted_duration_minutes - route.baseline_duration_minutes) * 10) / 10)} min
                  </span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Congestion Percentage:</span>
                  <span className="font-bold font-mono" style={{ color: route.congestion_color }}>
                    {route.congestion_percentage}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Comparative Analysis Callout */}
      <div className="p-4 rounded-xl bg-navy-950/80 border border-slate-800 text-xs text-slate-300 flex items-center gap-3">
        <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 shrink-0">
          <Zap className="w-4 h-4" />
        </div>
        <div>
          <span className="font-bold text-emerald-400">AI Routing Insight:</span> The recommended route saves an estimated{' '}
          <span className="font-bold text-slate-100">12.5 to 28.7 minutes</span> compared to arterial avenues by avoiding bottleneck traffic signals and construction zones.
        </div>
      </div>
    </div>
  );
};
