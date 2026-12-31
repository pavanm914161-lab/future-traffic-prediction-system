import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { History, Trash2, MapPin, RefreshCw } from 'lucide-react';

export const PredictionHistoryView: React.FC = () => {
  const { user } = useAuth();
  const [predictions, setPredictions] = useState<any[]>([]);
  const [searches, setSearches] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'predictions' | 'searches'>('predictions');

  const fetchHistory = async () => {
    if (!user) return;
    setIsLoading(true);
    try {
      const predQ = query(collection(db, 'predictions'), where('ownerId', '==', user.uid));
      const predSnap = await getDocs(predQ);
      const predList = predSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setPredictions(predList);

      const searchQ = query(collection(db, 'search_history'), where('ownerId', '==', user.uid));
      const searchSnap = await getDocs(searchQ);
      const searchList = searchSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setSearches(searchList);
    } catch (err) {
      console.warn('History fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [user]);

  const handleDelete = async (collName: string, id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, collName, id));
      if (collName === 'predictions') {
        setPredictions((prev) => prev.filter((p) => p.id !== id));
      } else {
        setSearches((prev) => prev.filter((s) => s.id !== id));
      }
    } catch (err) {
      console.warn('Delete error:', err);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl ui-card">
        <div>
          <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-400 font-mono text-[10px] sm:text-xs font-semibold uppercase tracking-wider mb-1">
            <History className="w-4 h-4" /> Cloud Firestore Vault
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100">Prediction &amp; Search History</h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Your private query telemetry and ML prediction forecasts saved in Firestore with strict user isolation.
          </p>
        </div>

        <button
          onClick={fetchHistory}
          className="flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-850 border border-slate-300 dark:border-slate-700 hover:border-cyan-500/50 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-cyan-700 dark:hover:text-cyan-300 transition-all shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Records</span>
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-1.5 p-1 bg-navy-900 rounded-xl border border-slate-200 dark:border-slate-800 w-fit shadow-sm">
        <button
          onClick={() => setActiveTab('predictions')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'predictions'
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-glow-cyan'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Saved Predictions ({predictions.length})
        </button>
        <button
          onClick={() => setActiveTab('searches')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'searches'
              ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-glow-cyan'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          }`}
        >
          Search History ({searches.length})
        </button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-slate-500 dark:text-slate-400 ui-card rounded-2xl">
          <span className="inline-block w-6 h-6 border-2 border-cyan-500 border-t-transparent rounded-full animate-spin mb-2"></span>
          <div>Loading historical records from Cloud Firestore...</div>
        </div>
      ) : activeTab === 'predictions' ? (
        predictions.length === 0 ? (
          <div className="p-10 rounded-2xl ui-card text-center text-xs text-slate-500 dark:text-slate-400">
            No saved predictions found. Use the Future Traffic Prediction tool to generate and store forecasts.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {predictions.map((p) => (
              <div key={p.id} className="ui-card ui-card-interactive rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100 min-w-0">
                    <MapPin className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                    <span className="truncate">{p.startLocation} → {p.destination}</span>
                  </div>
                  <button
                    onClick={() => handleDelete('predictions', p.id)}
                    className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors p-1 shrink-0"
                    title="Delete record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs bg-navy-850 p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 font-mono tabular-nums">
                  <div>
                    <span className="text-slate-500 text-[10px] block font-sans">Speed</span>
                    <span className="text-slate-900 dark:text-slate-200 font-semibold">{p.predictedSpeed} km/h</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block font-sans">Volume</span>
                    <span className="text-slate-900 dark:text-slate-200 font-semibold">{Math.round(p.predictedVehicleCount)} veh</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block font-sans">Congestion</span>
                    <span className="text-cyan-700 dark:text-cyan-400 font-bold">{p.congestionPercentage}%</span>
                  </div>
                </div>

                <div className="flex flex-wrap justify-between items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                  <span>Target: <b className="text-slate-800 dark:text-slate-300">{p.predictionDate}</b></span>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-navy-850 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400">
                    {p.modelVersion}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )
      ) : searches.length === 0 ? (
        <div className="p-10 rounded-2xl ui-card text-center text-xs text-slate-500 dark:text-slate-400">
          No search history found.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl ui-card">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-navy-850 text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Starting Point</th>
                <th className="py-3 px-4">Destination</th>
                <th className="py-3 px-4">Prediction Date</th>
                <th className="py-3 px-4">Selected Route</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 font-mono text-[11px]">
              {searches.map((s) => (
                <tr key={s.id} className="hover:bg-navy-850/80 transition-colors">
                  <td className="py-3 px-4 text-slate-900 dark:text-slate-100 font-sans font-medium">{s.startLocation}</td>
                  <td className="py-3 px-4 text-slate-900 dark:text-slate-100 font-sans font-medium">{s.destination}</td>
                  <td className="py-3 px-4 text-cyan-700 dark:text-cyan-300">{s.predictionDate}</td>
                  <td className="py-3 px-4 font-sans text-slate-600 dark:text-slate-300">{s.selectedRoute || 'Primary Highway'}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => handleDelete('search_history', s.id)}
                      className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
