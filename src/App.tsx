import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { AuthModal } from './components/AuthModal';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { InteractiveMap } from './components/InteractiveMap';
import { CurrentTrafficView } from './components/CurrentTrafficView';
import { FuturePredictionView } from './components/FuturePredictionView';
import { RouteComparisonView } from './components/RouteComparisonView';
import { TrafficAnalyticsView } from './components/TrafficAnalyticsView';
import { PredictionHistoryView } from './components/PredictionHistoryView';
import { DownloadReportView } from './components/DownloadReportView';
import { UserProfileView } from './components/UserProfileView';
import { IndiaNavigatorView } from './components/IndiaNavigatorView';
import { apiFetch } from './api';
import { Activity, Layers, TrendingUp, GitCompare, Map as MapIcon } from 'lucide-react';

export const App: React.FC = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Shared state for map and views
  const [selectedLocationData, setSelectedLocationData] = useState<any>(null);
  const [activeRoutes, setActiveRoutes] = useState<any[]>([]);
  const [activeQuery, setActiveQuery] = useState<{ start_location?: string; destination?: string } | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [prefillRoute, setPrefillRoute] = useState<{ start: string; dest: string } | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-navy-950 flex flex-col items-center justify-center p-4 transition-colors duration-200">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 p-[2px] shadow-glow-cyan animate-pulse mb-4">
          <div className="w-full h-full bg-navy-900 rounded-[14px] flex items-center justify-center">
            <Activity className="w-7 h-7 text-cyan-600 dark:text-cyan-400 animate-spin" />
          </div>
        </div>
        <h2 className="text-sm font-bold tracking-widest text-slate-800 dark:text-slate-200 uppercase font-mono text-center">
          Loading Traffic Prediction System
        </h2>
        <p className="text-xs text-slate-500 mt-1 text-center">Connecting to Cloud Firestore &amp; ML Engines...</p>
      </div>
    );
  }

  // Enforce Authentication
  if (!user) {
    return <AuthModal />;
  }

  const handleProbeLocation = async (lat: number, lon: number) => {
    try {
      const res = await apiFetch('/api/traffic/probe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude: lat, longitude: lon })
      });
      if (!res.ok) throw new Error('Probe request failed');
      const data = await res.json();
      setSelectedLocationData(data);
    } catch (err) {
      console.warn('Probe error:', err);
    }
  };

  const handlePredictionComplete = (routes: any[], queryInfo: any, chosenRouteId?: string) => {
    setActiveRoutes(routes);
    if (queryInfo) setActiveQuery(queryInfo);
    const nextSelected =
      chosenRouteId ||
      routes.find((r) => r.is_recommended)?.route_id ||
      routes[0]?.route_id ||
      null;
    setSelectedRouteId(nextSelected);
  };

  return (
    <div className="min-h-screen bg-navy-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors duration-200">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
      />

      <div className="flex flex-1 min-w-0 relative">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="flex-1 min-w-0 overflow-x-hidden overflow-y-auto p-3 sm:p-5 md:p-6 lg:p-8 space-y-4 sm:space-y-6">
          {/* View 1: Main Dashboard */}
          {activeTab === 'dashboard' && (
            <div className="space-y-4 sm:space-y-6 animate-fade-up">
              {/* Header Overview Card */}
              <div className="relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-6 rounded-2xl ui-card border-cyan-500/25 dark:border-cyan-500/30">
                <div className="pointer-events-none absolute -top-20 -right-16 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 left-12 w-56 h-56 bg-blue-500/10 rounded-full blur-3xl" />

                <div className="relative min-w-0">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-cyan-50 dark:bg-cyan-950/60 border border-cyan-200 dark:border-cyan-500/30 text-cyan-700 dark:text-cyan-400 font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-2">
                    <Activity className="w-3.5 h-3.5 animate-pulse shrink-0" />
                    <span className="truncate">All-India Live Traffic &amp; Navigation Console</span>
                  </div>
                  <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-900 dark:text-slate-100 leading-snug tracking-tight">
                    Interactive All-India 3D Traffic Map
                  </h2>
                  <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-400 mt-1 max-w-2xl">
                    Real-world OpenStreetMap map of all 28 states &amp; 8 Union Territories with road telemetry, GPS, public place search, and live turn-by-turn directions.
                  </p>
                </div>

                <div className="relative flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 shrink-0">
                  <button
                    onClick={() => setActiveTab('india_navigator')}
                    className="w-full sm:w-auto justify-center bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-all shadow-sm flex items-center gap-2 whitespace-nowrap active:scale-[0.98]"
                  >
                    <MapIcon className="w-4 h-4 shrink-0" />
                    <span>Explore India Map</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('future_prediction')}
                    className="w-full sm:w-auto justify-center bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold px-4 py-2.5 rounded-xl text-xs transition-all shadow-glow-cyan flex items-center gap-2 whitespace-nowrap active:scale-[0.98]"
                  >
                    <TrendingUp className="w-4 h-4 shrink-0" />
                    <span>Run 15-Day Prediction</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('route_comparison')}
                    className="w-full sm:w-auto justify-center bg-navy-850 hover:bg-navy-800 border border-slate-300 dark:border-slate-700 hover:border-cyan-500 text-slate-800 dark:text-slate-200 font-semibold px-4 py-2.5 rounded-xl text-xs transition-all flex items-center gap-2 whitespace-nowrap active:scale-[0.98]"
                  >
                    <GitCompare className="w-4 h-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
                    <span>Compare Routes</span>
                  </button>
                </div>
              </div>

              {/* 3D Tilted Interactive All-India Map */}
              <InteractiveMap
                onLocationSelect={(data) => setSelectedLocationData(data)}
                activeRoutes={activeRoutes}
                originLabel={activeQuery?.start_location}
                destinationLabel={activeQuery?.destination}
                selectedRouteId={selectedRouteId}
                onSelectRoute={setSelectedRouteId}
                onClearRoutes={() => {
                  setActiveRoutes([]);
                  setActiveQuery(null);
                  setSelectedRouteId(null);
                }}
                heightClass="h-[440px] sm:h-[520px] lg:h-[560px]"
              />

              {/* Quick Live Probe Inspection Telemetry */}
              <CurrentTrafficView
                selectedLocationData={selectedLocationData}
                onProbeLocation={handleProbeLocation}
              />
            </div>
          )}

          {/* View 1b: Full Real-World India Map & Turn-by-Turn Navigator */}
          {activeTab === 'india_navigator' && (
            <div className="animate-fade-up">
              <IndiaNavigatorView
                onPredictWithRoute={(start, dest) => {
                  setPrefillRoute({ start, dest });
                  setActiveTab('future_prediction');
                }}
              />
            </div>
          )}

          {/* View 2: Current Traffic Analysis */}
          {activeTab === 'current_traffic' && (
            <div className="space-y-4 sm:space-y-6 animate-fade-up">
              <CurrentTrafficView
                selectedLocationData={selectedLocationData}
                onProbeLocation={handleProbeLocation}
              />
              <InteractiveMap
                onLocationSelect={(data) => setSelectedLocationData(data)}
                heightClass="h-[400px] sm:h-[460px]"
              />
            </div>
          )}

          {/* View 3: Future Traffic Prediction */}
          {activeTab === 'future_prediction' && (
            <div className="space-y-4 sm:space-y-6 animate-fade-up">
              <FuturePredictionView
                onPredictionComplete={handlePredictionComplete}
                initialStart={prefillRoute?.start}
                initialDest={prefillRoute?.dest}
              />
              {activeRoutes.length > 0 && (
                <div className="ui-card rounded-2xl p-4 sm:p-5 space-y-3">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <Layers className="w-4 h-4 text-cyan-600 dark:text-cyan-400" /> 3D Map Route Visualization Overlay
                  </h3>
                  <InteractiveMap
                    activeRoutes={activeRoutes}
                    originLabel={activeQuery?.start_location}
                    destinationLabel={activeQuery?.destination}
                    selectedRouteId={selectedRouteId}
                    onSelectRoute={setSelectedRouteId}
                    onClearRoutes={() => {
                      setActiveRoutes([]);
                      setActiveQuery(null);
                      setSelectedRouteId(null);
                    }}
                    showCorridors={false}
                    heightClass="h-[400px] sm:h-[480px]"
                  />
                </div>
              )}
            </div>
          )}

          {/* View 4: Route Comparison */}
          {activeTab === 'route_comparison' && (
            <div className="space-y-4 sm:space-y-6 animate-fade-up">
              <RouteComparisonView
                initialRoutes={activeRoutes}
                onSelectRoute={(r, allRoutes, query) => {
                  if (allRoutes && allRoutes.length > 0) setActiveRoutes(allRoutes);
                  if (query) setActiveQuery(query);
                  setSelectedRouteId(r.route_id);
                }}
              />
              <InteractiveMap
                activeRoutes={activeRoutes}
                originLabel={activeQuery?.start_location}
                destinationLabel={activeQuery?.destination}
                selectedRouteId={selectedRouteId}
                onSelectRoute={setSelectedRouteId}
                showCorridors={false}
                heightClass="h-[400px] sm:h-[460px]"
              />
            </div>
          )}

          {/* View 5: Traffic Analytics */}
          {activeTab === 'traffic_analytics' && (
            <div className="animate-fade-up">
              <TrafficAnalyticsView />
            </div>
          )}

          {/* View 6: Prediction History */}
          {activeTab === 'history' && (
            <div className="animate-fade-up">
              <PredictionHistoryView />
            </div>
          )}

          {/* View 7: Download Reports */}
          {activeTab === 'reports' && (
            <div className="animate-fade-up">
              <DownloadReportView />
            </div>
          )}

          {/* View 8: User Profile */}
          {activeTab === 'profile' && (
            <div className="animate-fade-up">
              <UserProfileView />
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
