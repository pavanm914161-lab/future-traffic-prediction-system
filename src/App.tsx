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
import { Activity, Radio, Layers, TrendingUp, Compass, ArrowUpRight, ShieldCheck, Zap } from 'lucide-react';

export const App: React.FC = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Shared state for map and views
  const [selectedLocationData, setSelectedLocationData] = useState<any>(null);
  const [activeRoutes, setActiveRoutes] = useState<any[]>([]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#060A12] flex flex-col items-center justify-center p-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 p-[2px] shadow-glow-cyan animate-pulse mb-4">
          <div className="w-full h-full bg-navy-950 rounded-[14px] flex items-center justify-center">
            <Activity className="w-7 h-7 text-cyan-400 animate-spin" />
          </div>
        </div>
        <h2 className="text-sm font-bold tracking-widest text-slate-200 uppercase font-mono text-center">
          Loading Traffic Prediction System
        </h2>
        <p className="text-xs text-slate-500 mt-1 text-center">Connecting to Cloud Firestore & ML Engines...</p>
      </div>
    );
  }

  // Enforce Authentication
  if (!user) {
    return <AuthModal />;
  }

  const handleProbeLocation = async (lat: number, lon: number) => {
    try {
      const res = await fetch('/api/traffic/probe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude: lat, longitude: lon })
      });
      const data = await res.json();
      setSelectedLocationData(data);
    } catch (err) {
      console.warn('Probe error:', err);
    }
  };

  const handlePredictionComplete = (routes: any[], queryInfo: any) => {
    setActiveRoutes(routes);
  };

  return (
    <div className="min-h-screen bg-[#060A12] text-slate-100 flex flex-col selection:bg-cyan-500/30 selection:text-cyan-200">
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
          {/* View 1: Main Dashboard (Interactive 3D Map + Quick KPIs + Live Probe) */}
          {activeTab === 'dashboard' && (
            <div className="space-y-4 sm:space-y-6">
              {/* Header Overview Card */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-navy-900 to-navy-850 border border-cyan-500/30 shadow-xl">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-cyan-400 font-mono text-[10px] sm:text-xs uppercase tracking-wider mb-1">
                    <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-pulse shrink-0" />
                    <span className="truncate">Live Metropolitan Traffic Console</span>
                  </div>
                  <h2 className="text-lg sm:text-xl md:text-2xl font-extrabold text-slate-100 leading-snug">
                    Interactive 3D World Traffic Map
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Perspective-tilted map visualization with dynamic road coordinate tracking, live vehicle velocity telemetry, and congestion heat layers.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 shrink-0">
                  <button
                    onClick={() => setActiveTab('future_prediction')}
                    className="w-full sm:w-auto justify-center bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold px-4 py-2.5 rounded-xl text-xs transition-all shadow-glow-cyan flex items-center gap-2 whitespace-nowrap"
                  >
                    <TrendingUp className="w-4 h-4 shrink-0" />
                    <span>Run 15-Day Prediction</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('route_comparison')}
                    className="w-full sm:w-auto justify-center bg-navy-950 hover:bg-navy-800 border border-slate-700 hover:border-cyan-500 text-slate-200 font-bold px-4 py-2.5 rounded-xl text-xs transition-all whitespace-nowrap"
                  >
                    Compare Routes
                  </button>
                </div>
              </div>

              {/* 3D Tilted Interactive World Map */}
              <InteractiveMap
                onLocationSelect={(data) => setSelectedLocationData(data)}
                activeRoutes={activeRoutes}
                heightClass="h-[440px] sm:h-[520px] lg:h-[560px]"
              />

              {/* Quick Live Probe Inspection Telemetry */}
              <CurrentTrafficView
                selectedLocationData={selectedLocationData}
                onProbeLocation={handleProbeLocation}
              />
            </div>
          )}

          {/* View 2: Current Traffic Analysis */}
          {activeTab === 'current_traffic' && (
            <div className="space-y-4 sm:space-y-6">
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

          {/* View 3: Future Traffic Prediction (Main Feature) */}
          {activeTab === 'future_prediction' && (
            <div className="space-y-4 sm:space-y-6">
              <FuturePredictionView onPredictionComplete={handlePredictionComplete} />
              {activeRoutes.length > 0 && (
                <div className="bg-navy-900/90 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-3">
                  <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                    <Layers className="w-4 h-4 text-cyan-400" /> 3D Map Route Visualization Overlay
                  </h3>
                  <InteractiveMap activeRoutes={activeRoutes} heightClass="h-[400px] sm:h-[480px]" />
                </div>
              )}
            </div>
          )}

          {/* View 4: Route Comparison */}
          {activeTab === 'route_comparison' && (
            <div className="space-y-4 sm:space-y-6">
              <RouteComparisonView
                initialRoutes={activeRoutes}
                onSelectRoute={(r) => setActiveRoutes([r])}
              />
              <InteractiveMap activeRoutes={activeRoutes} heightClass="h-[400px] sm:h-[460px]" />
            </div>
          )}

          {/* View 5: Traffic Analytics */}
          {activeTab === 'traffic_analytics' && <TrafficAnalyticsView />}

          {/* View 6: Prediction History */}
          {activeTab === 'history' && <PredictionHistoryView />}

          {/* View 7: Download Reports */}
          {activeTab === 'reports' && <DownloadReportView />}

          {/* View 8: User Profile */}
          {activeTab === 'profile' && <UserProfileView />}
        </main>
      </div>
    </div>
  );
};
