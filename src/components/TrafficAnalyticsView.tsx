import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { apiFetch } from '../api';
import {
  BarChart3,
  TrendingUp,
  Activity,
  Gauge,
  Car,
  Filter,
  Calendar,
  Layers,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

export const TrafficAnalyticsView: React.FC = () => {
  const { isDark } = useTheme();
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [locationFilter, setLocationFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    apiFetch('/api/analytics/summary')
      .then((res) => res.json())
      .then((data) => setAnalyticsData(data))
      .catch((err) => console.warn('Analytics fetch error:', err));
  }, []);

  const kpi = analyticsData?.kpi || {
    total_monitored_vehicles: 21330,
    average_speed_kmh: 50.2,
    average_traffic_density: 46.8,
    overall_congestion_percentage: 49.6
  };

  const roadVolumeData = [
    { road: 'NH 44 Express', volume: 3850, capacity: 4500 },
    { road: 'ORR Silk Board', volume: 2100, capacity: 2200 },
    { road: 'KIA Airport Rd', volume: 2400, capacity: 3800 },
    { road: 'Mysuru Hwy', volume: 1650, capacity: 2800 },
    { road: 'Hosur Tollway', volume: 3400, capacity: 4200 },
    { road: 'Old Madras Rd', volume: 1950, capacity: 2500 },
    { road: 'MG Road', volume: 1780, capacity: 1900 },
    { road: 'NICE Ring Rd', volume: 1900, capacity: 4000 }
  ];

  const filteredHourly = analyticsData?.hourly_trend || [
    { time: '00:00', vehicle_count: 420, speed_kmh: 95, congestion_pct: 8 },
    { time: '04:00', vehicle_count: 310, speed_kmh: 97, congestion_pct: 6 },
    { time: '06:00', vehicle_count: 1150, speed_kmh: 82, congestion_pct: 25 },
    { time: '08:00', vehicle_count: 3950, speed_kmh: 38, congestion_pct: 78 },
    { time: '10:00', vehicle_count: 2400, speed_kmh: 65, congestion_pct: 42 },
    { time: '12:00', vehicle_count: 2100, speed_kmh: 70, congestion_pct: 36 },
    { time: '14:00', vehicle_count: 2350, speed_kmh: 68, congestion_pct: 40 },
    { time: '16:00', vehicle_count: 4200, speed_kmh: 34, congestion_pct: 84 },
    { time: '18:00', vehicle_count: 4100, speed_kmh: 36, congestion_pct: 82 },
    { time: '20:00', vehicle_count: 2600, speed_kmh: 68, congestion_pct: 41 },
    { time: '22:00', vehicle_count: 1200, speed_kmh: 88, congestion_pct: 15 }
  ];

  const pieData = analyticsData?.congestion_distribution || [
    { name: 'Low Traffic', value: 25, color: '#10B981' },
    { name: 'Moderate', value: 35, color: '#F59E0B' },
    { name: 'Heavy Traffic', value: 28, color: '#F97316' },
    { name: 'Severe Congestion', value: 12, color: '#EF4444' }
  ];

  const chartGrid = isDark ? '#1E293B' : '#E2E8F0';
  const chartAxis = isDark ? '#94A3B8' : '#64748B';
  const capacityFill = isDark ? '#1E293B' : '#CBD5E1';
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
      {/* Top Banner & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl ui-card">
        <div>
          <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-400 font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-1">
            <BarChart3 className="w-4 h-4" /> Global Traffic Intelligence
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">
            Traffic Analytics &amp; Congestion Profiling
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Sensor metrics and historical pattern trends across monitored highways and metropolitan corridors.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 bg-navy-850 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs">
            <Filter className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="bg-transparent text-slate-800 dark:text-slate-200 focus:outline-none"
            >
              <option value="All">All Road Corridors</option>
              <option value="Highways">Major Highways</option>
              <option value="Arterials">Urban Arterials</option>
            </select>
          </div>
          <div className="flex items-center gap-1.5 bg-navy-850 px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs">
            <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent text-slate-800 dark:text-slate-200 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="ui-card ui-card-interactive rounded-2xl p-4 sm:p-5">
          <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span className="font-semibold">Total Monitored Vehicles</span>
            <Car className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {kpi.total_monitored_vehicles.toLocaleString()}
          </div>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1 mt-2">
            <ArrowUpRight className="w-3 h-3" /> +4.2% vs baseline
          </span>
        </div>

        <div className="ui-card ui-card-interactive rounded-2xl p-4 sm:p-5">
          <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span className="font-semibold">Average Vehicle Speed</span>
            <Gauge className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {kpi.average_speed_kmh} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">km/h</span>
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 block">
            Across 8 major corridors
          </span>
        </div>

        <div className="ui-card ui-card-interactive rounded-2xl p-4 sm:p-5">
          <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span className="font-semibold">Average Traffic Density</span>
            <Activity className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {kpi.average_traffic_density} <span className="text-xs font-normal text-slate-500 dark:text-slate-400">veh/km</span>
          </div>
          <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold mt-2 block">
            Moderate space occupancy
          </span>
        </div>

        <div className="ui-card ui-card-interactive rounded-2xl p-4 sm:p-5">
          <div className="flex justify-between items-center text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span className="font-semibold">Overall Congestion</span>
            <TrendingUp className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-amber-600 dark:text-amber-400">
            {kpi.overall_congestion_percentage}%
          </div>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 block">
            Peak surge index: 84% at 17:00
          </span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="ui-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4 gap-2">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-600 dark:text-cyan-400" /> Diurnal Congestion &amp; Velocity Profile
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">24-Hour Cycle</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredHourly}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} />
                <XAxis dataKey="time" stroke={chartAxis} tick={{ fontSize: 10, fill: chartAxis }} />
                <YAxis yAxisId="left" stroke={chartAxis} tick={{ fontSize: 10, fill: chartAxis }} unit="%" />
                <YAxis yAxisId="right" orientation="right" stroke={chartAxis} tick={{ fontSize: 10, fill: chartAxis }} unit=" km/h" />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line yAxisId="left" type="monotone" dataKey="congestion_pct" name="Congestion %" stroke="#EF4444" strokeWidth={2.5} dot={{ r: 3 }} />
                <Line yAxisId="right" type="monotone" dataKey="speed_kmh" name="Avg Speed (km/h)" stroke="#06B6D4" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ui-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4 gap-2">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Car className="w-4 h-4 text-blue-600 dark:text-blue-400" /> Corridor Volume vs Capacity
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">Vehicles / Hour</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roadVolumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartGrid} />
                <XAxis dataKey="road" stroke={chartAxis} tick={{ fontSize: 9, fill: chartAxis }} interval={0} angle={-15} textAnchor="end" height={42} />
                <YAxis stroke={chartAxis} tick={{ fontSize: 10, fill: chartAxis }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="volume" name="Observed Volume" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="capacity" name="Design Capacity" fill={capacityFill} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ui-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4 gap-2">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-600 dark:text-purple-400" /> Congestion Level Distribution
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">Network Breakdown</span>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={86}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="ui-card rounded-2xl p-4 sm:p-5 space-y-4">
          <div>
            <h4 className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ArrowUpRight className="w-4 h-4" /> Most Congested Corridors (Hotspots)
            </h4>
            <div className="space-y-1.5 text-xs">
              {(analyticsData?.most_congested_roads || []).map((road: any, i: number) => (
                <div key={i} className="flex justify-between items-center gap-2 p-2.5 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-800 dark:text-slate-200 font-medium truncate">{road.name}</span>
                  <div className="flex items-center gap-3 shrink-0 tabular-nums">
                    <span className="text-slate-500 dark:text-slate-400 font-mono">{road.avg_speed} km/h</span>
                    <span className="text-red-600 dark:text-red-400 font-bold font-mono">{road.congestion}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ArrowDownRight className="w-4 h-4" /> Least Congested Corridors (Optimal Flow)
            </h4>
            <div className="space-y-1.5 text-xs">
              {(analyticsData?.least_congested_roads || []).map((road: any, i: number) => (
                <div key={i} className="flex justify-between items-center gap-2 p-2.5 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-slate-800 dark:text-slate-200 font-medium truncate">{road.name}</span>
                  <div className="flex items-center gap-3 shrink-0 tabular-nums">
                    <span className="text-slate-500 dark:text-slate-400 font-mono">{road.avg_speed} km/h</span>
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold font-mono">{road.congestion}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
