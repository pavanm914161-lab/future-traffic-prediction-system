import React, { useState, useEffect } from 'react';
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
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

export const TrafficAnalyticsView: React.FC = () => {
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [locationFilter, setLocationFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetch('/api/analytics/summary')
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
    { road: "I-94 Express", volume: 3850, capacity: 4500 },
    { road: "Central Blvd", volume: 2100, capacity: 2200 },
    { road: "Airport Route 101", volume: 2400, capacity: 3800 },
    { road: "Coastal Hwy", volume: 1650, capacity: 2800 },
    { road: "Tech Ring Pkwy", volume: 3400, capacity: 4200 },
    { road: "Riverway Pkwy", volume: 1950, capacity: 2500 },
    { road: "Grand Avenue", volume: 1780, capacity: 1900 },
    { road: "Beltway Loop 495", volume: 1900, capacity: 4000 }
  ];

  const filteredHourly = analyticsData?.hourly_trend || [
    { time: "00:00", vehicle_count: 420, speed_kmh: 95, congestion_pct: 8 },
    { time: "04:00", vehicle_count: 310, speed_kmh: 97, congestion_pct: 6 },
    { time: "06:00", vehicle_count: 1150, speed_kmh: 82, congestion_pct: 25 },
    { time: "08:00", vehicle_count: 3950, speed_kmh: 38, congestion_pct: 78 },
    { time: "10:00", vehicle_count: 2400, speed_kmh: 65, congestion_pct: 42 },
    { time: "12:00", vehicle_count: 2100, speed_kmh: 70, congestion_pct: 36 },
    { time: "14:00", vehicle_count: 2350, speed_kmh: 68, congestion_pct: 40 },
    { time: "16:00", vehicle_count: 4200, speed_kmh: 34, congestion_pct: 84 },
    { time: "18:00", vehicle_count: 4100, speed_kmh: 36, congestion_pct: 82 },
    { time: "20:00", vehicle_count: 2600, speed_kmh: 68, congestion_pct: 41 },
    { time: "22:00", vehicle_count: 1200, speed_kmh: 88, congestion_pct: 15 }
  ];

  const pieData = analyticsData?.congestion_distribution || [
    { name: "Low Traffic", value: 25, color: "#10B981" },
    { name: "Moderate", value: 35, color: "#F59E0B" },
    { name: "Heavy Traffic", value: 28, color: "#F97316" },
    { name: "Severe Congestion", value: 12, color: "#EF4444" }
  ];

  return (
    <div className="space-y-6">
      {/* Top Banner & Filter Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-navy-900/90 border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1">
            <BarChart3 className="w-4 h-4" /> Global Traffic Intelligence
          </div>
          <h2 className="text-xl font-bold text-slate-100">Traffic Analytics & Congestion Profiling</h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time sensor metrics and historical pattern trends across monitored highways and metropolitan corridors.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-navy-950 px-3 py-1.5 rounded-xl border border-slate-700 text-xs">
            <Filter className="w-3.5 h-3.5 text-cyan-400" />
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none"
            >
              <option value="All">All Road Corridors</option>
              <option value="Highways">Major Highways</option>
              <option value="Arterials">Urban Arterials</option>
            </select>
          </div>
          <div className="flex items-center gap-1.5 bg-navy-950 px-3 py-1.5 rounded-xl border border-slate-700 text-xs">
            <Calendar className="w-3.5 h-3.5 text-blue-400" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-navy-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <div className="flex justify-between text-xs text-slate-400 mb-2">
            <span>Total Monitored Vehicles</span>
            <Car className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100">
            {kpi.total_monitored_vehicles.toLocaleString()}
          </div>
          <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-2">
            <ArrowUpRight className="w-3 h-3" /> +4.2% vs baseline
          </span>
        </div>

        <div className="bg-navy-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <div className="flex justify-between text-xs text-slate-400 mb-2">
            <span>Average Vehicle Speed</span>
            <Gauge className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100">
            {kpi.average_speed_kmh} <span className="text-xs font-normal text-slate-400">km/h</span>
          </div>
          <span className="text-[10px] text-slate-400 mt-2 block">
            Across 8 major metropolitan corridors
          </span>
        </div>

        <div className="bg-navy-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <div className="flex justify-between text-xs text-slate-400 mb-2">
            <span>Average Traffic Density</span>
            <Activity className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-slate-100">
            {kpi.average_traffic_density} <span className="text-xs font-normal text-slate-400">veh/km</span>
          </div>
          <span className="text-[10px] text-amber-400 font-semibold flex items-center gap-1 mt-2">
            Moderate space occupancy
          </span>
        </div>

        <div className="bg-navy-900/90 border border-slate-800 rounded-2xl p-4 shadow-lg">
          <div className="flex justify-between text-xs text-slate-400 mb-2">
            <span>Overall Congestion</span>
            <TrendingUp className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-amber-400">
            {kpi.overall_congestion_percentage}%
          </div>
          <span className="text-[10px] text-slate-400 mt-2 block">
            Peak surge index: 84% at 17:00
          </span>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Line Chart: Traffic Trends (Speed vs Volume vs Congestion) */}
        <div className="bg-navy-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" /> Diurnal Congestion & Velocity Profile
            </h3>
            <span className="text-xs text-slate-400">24-Hour Cycle</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredHourly}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="time" stroke="#64748B" tick={{ fontSize: 10 }} />
                <YAxis yAxisId="left" stroke="#64748B" tick={{ fontSize: 10 }} unit="%" />
                <YAxis yAxisId="right" orientation="right" stroke="#64748B" tick={{ fontSize: 10 }} unit=" km/h" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B1120', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="congestion_pct"
                  name="Congestion %"
                  stroke="#EF4444"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="speed_kmh"
                  name="Avg Speed (km/h)"
                  stroke="#06B6D4"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart: Vehicle Counts across Corridors */}
        <div className="bg-navy-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Car className="w-4 h-4 text-blue-400" /> Corridor Hourly Vehicle Volume vs Capacity
            </h3>
            <span className="text-xs text-slate-400">Vehicles / Hour</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={roadVolumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                <XAxis dataKey="road" stroke="#64748B" tick={{ fontSize: 9 }} interval={0} angle={-15} textAnchor="end" height={40} />
                <YAxis stroke="#64748B" tick={{ fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B1120', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="volume" name="Observed Volume" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="capacity" name="Design Capacity" fill="#1E293B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie/Donut Chart: Congestion Distribution */}
        <div className="bg-navy-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
              <Layers className="w-4 h-4 text-purple-400" /> Congestion Level Distribution
            </h3>
            <span className="text-xs text-slate-400">Network Breakdown</span>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0B1120', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Most Congested vs Least Congested Roads Lists */}
        <div className="bg-navy-900/90 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div>
            <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ArrowUpRight className="w-4 h-4" /> Most Congested Corridors (Hotspots)
            </h4>
            <div className="space-y-1.5 text-xs">
              {(analyticsData?.most_congested_roads || []).map((road: any, i: number) => (
                <div key={i} className="flex justify-between items-center p-2 rounded-xl bg-navy-950/80 border border-slate-800">
                  <span className="text-slate-200 font-medium">{road.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 font-mono">{road.avg_speed} km/h</span>
                    <span className="text-red-400 font-bold font-mono">{road.congestion}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-800">
            <h4 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <ArrowDownRight className="w-4 h-4" /> Least Congested Corridors (Optimal Flow)
            </h4>
            <div className="space-y-1.5 text-xs">
              {(analyticsData?.least_congested_roads || []).map((road: any, i: number) => (
                <div key={i} className="flex justify-between items-center p-2 rounded-xl bg-navy-950/80 border border-slate-800">
                  <span className="text-slate-200 font-medium">{road.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-400 font-mono">{road.avg_speed} km/h</span>
                    <span className="text-emerald-400 font-bold font-mono">{road.congestion}%</span>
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
