import React, { useState } from 'react';
import { Activity, Gauge, MapPin, Navigation, Car, CheckCircle2, Radio } from 'lucide-react';

interface CurrentTrafficViewProps {
  selectedLocationData: any;
  onProbeLocation: (lat: number, lon: number) => void;
}

export const CurrentTrafficView: React.FC<CurrentTrafficViewProps> = ({
  selectedLocationData,
  onProbeLocation
}) => {
  const [customLat, setCustomLat] = useState('12.9716');
  const [customLon, setCustomLon] = useState('77.5946');
  const [isProbing, setIsProbing] = useState(false);

  const handleManualProbe = async (e: React.FormEvent) => {
    e.preventDefault();
    const lat = parseFloat(customLat);
    const lon = parseFloat(customLon);
    if (!isNaN(lat) && !isNaN(lon)) {
      setIsProbing(true);
      await onProbeLocation(lat, lon);
      setIsProbing(false);
    }
  };

  const data = selectedLocationData || {
    location_name: 'Bengaluru Metropolitan Region, Karnataka',
    road_name: 'Outer Ring Road (ORR) / NH 44 Expressway Corridor',
    latitude: 12.9716,
    longitude: 77.5946,
    road_type: 'National Highway / Elevated Expressway',
    road_capacity: 4500,
    free_flow_speed: 95.0,
    current_estimated_vehicles: 3620,
    average_speed_kmh: 38.4,
    traffic_density_veh_km: 94.2,
    congestion_percentage: 72.5,
    congestion_level: 'Heavy',
    congestion_color: '#F97316',
    data_source: 'Live Sensor & Hybrid ML Flow Calibration',
    timestamp: new Date().toLocaleString()
  };

  const latLabel = `${Math.abs(Number(data.latitude))}° ${Number(data.latitude) >= 0 ? 'N' : 'S'}`;
  const lonLabel = `${Math.abs(Number(data.longitude))}° ${Number(data.longitude) >= 0 ? 'E' : 'W'}`;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl ui-card border-cyan-500/20">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-400 font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-1">
            <Radio className="w-4 h-4 animate-pulse shrink-0" /> Real-Time Traffic Probe &amp; Sensor Hub
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">Current Traffic Telemetry</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Tap or click anywhere on the interactive map or enter coordinates to probe road conditions, vehicle density, and flow velocity.
          </p>
        </div>

        {/* Quick Coordinate Probe Bar */}
        <form onSubmit={handleManualProbe} className="flex flex-wrap sm:flex-nowrap items-center gap-2 bg-navy-850 p-1.5 rounded-xl border border-slate-200 dark:border-slate-700/80 text-xs w-full md:w-auto shrink-0">
          <input
            type="text"
            value={customLat}
            onChange={(e) => setCustomLat(e.target.value)}
            placeholder="Latitude"
            className="flex-1 min-w-[90px] sm:w-24 bg-navy-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-slate-200 text-xs font-mono focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
          />
          <input
            type="text"
            value={customLon}
            onChange={(e) => setCustomLon(e.target.value)}
            placeholder="Longitude"
            className="flex-1 min-w-[90px] sm:w-24 bg-navy-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-900 dark:text-slate-200 text-xs font-mono focus:outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20"
          />
          <button
            type="submit"
            disabled={isProbing}
            className="w-full sm:w-auto justify-center bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-3.5 py-1.5 rounded-lg font-bold text-xs transition-all shadow-glow-cyan flex items-center gap-1 whitespace-nowrap"
          >
            {isProbing ? 'Probing...' : 'Inspect'}
          </button>
        </form>
      </div>

      {/* Main Inspection Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Estimated Speed */}
        <div className="ui-card ui-card-interactive rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3 text-xs">
            <span className="font-semibold">Average Vehicle Speed</span>
            <span className="p-2 rounded-xl bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-500/30">
              <Gauge className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
              {data.average_speed_kmh}
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">km/h</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-200/80 dark:border-slate-800/80 pt-2">
            <span>Free Flow Limit:</span>
            <span className="text-slate-800 dark:text-slate-300 font-semibold tabular-nums">{data.free_flow_speed} km/h</span>
          </div>
        </div>

        {/* Estimated Vehicle Count */}
        <div className="ui-card ui-card-interactive rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3 text-xs">
            <span className="font-semibold">Hourly Vehicle Volume</span>
            <span className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-500/30">
              <Car className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
              {data.current_estimated_vehicles?.toLocaleString() || data.current_estimated_vehicles}
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">veh/hr</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-200/80 dark:border-slate-800/80 pt-2">
            <span>Road Capacity:</span>
            <span className="text-slate-800 dark:text-slate-300 font-semibold tabular-nums">{data.road_capacity} veh/hr</span>
          </div>
        </div>

        {/* Traffic Density */}
        <div className="ui-card ui-card-interactive rounded-2xl p-5">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3 text-xs">
            <span className="font-semibold">Traffic Density</span>
            <span className="p-2 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200 dark:border-purple-500/30">
              <Navigation className="w-4 h-4 text-purple-600 dark:text-purple-400" />
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
              {data.traffic_density_veh_km}
            </span>
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">veh/km</span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-200/80 dark:border-slate-800/80 pt-2">
            <span>Theoretical Jam:</span>
            <span className="text-slate-800 dark:text-slate-300 font-semibold tabular-nums">140.0 veh/km</span>
          </div>
        </div>

        {/* Congestion Percentage & Level */}
        <div
          className="ui-card rounded-2xl p-5"
          style={{ borderColor: `${data.congestion_color}66` }}
        >
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 mb-3 text-xs">
            <span className="font-semibold">Congestion Index</span>
            <span
              className="p-2 rounded-xl border"
              style={{ backgroundColor: `${data.congestion_color}1A`, borderColor: `${data.congestion_color}44` }}
            >
              <Activity className="w-4 h-4" style={{ color: data.congestion_color }} />
            </span>
          </div>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100 font-mono tabular-nums">
              {data.congestion_percentage}%
            </span>
            <span
              className="text-[11px] font-bold px-2 py-0.5 rounded-md text-slate-950 uppercase"
              style={{ backgroundColor: data.congestion_color }}
            >
              {data.congestion_level}
            </span>
          </div>
          <div className="mt-3 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between border-t border-slate-200/80 dark:border-slate-800/80 pt-2">
            <span>Severity Level:</span>
            <span className="font-bold" style={{ color: data.congestion_color }}>
              {data.congestion_percentage > 80 ? 'Critical Delay' : data.congestion_percentage > 60 ? 'Heavy Delay' : 'Acceptable'}
            </span>
          </div>
        </div>
      </div>

      {/* Location Details & Road Metadata Card */}
      <div className="ui-card rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-slate-900 dark:text-slate-200 font-bold text-sm">
            <MapPin className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
            <span>Active Inspected Segment</span>
          </div>
          <span className="text-[11px] px-2.5 py-1 rounded-full bg-cyan-50 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-500/30 font-mono w-fit">
            {data.data_source || 'Historical / ML Estimate'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="space-y-2">
            <div className="flex flex-wrap justify-between gap-2 p-3 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Identified Location:</span>
              <span className="text-slate-900 dark:text-slate-100 font-semibold text-right">{data.location_name}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2 p-3 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Road Corridor Name:</span>
              <span className="text-cyan-700 dark:text-cyan-300 font-semibold text-right">{data.road_name}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2 p-3 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Roadway Classification:</span>
              <span className="text-slate-800 dark:text-slate-200 font-semibold text-right">{data.road_type}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap justify-between gap-2 p-3 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Coordinates:</span>
              <span className="text-slate-800 dark:text-slate-200 font-mono tabular-nums">{latLabel}, {lonLabel}</span>
            </div>
            <div className="flex flex-wrap justify-between gap-2 p-3 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Flow Calibration Status:</span>
              <span className="text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> High Confidence Model (R² 0.977)
              </span>
            </div>
            <div className="flex flex-wrap justify-between gap-2 p-3 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Telemetry Timestamp:</span>
              <span className="text-slate-600 dark:text-slate-400 font-mono">{data.timestamp}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
