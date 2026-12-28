import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { collection, query, where, getDocs, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { History, Search, Trash2, Calendar, MapPin, Gauge, Activity, RefreshCw } from 'lucide-react';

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
      // 1. Fetch user's predictions
      const predQ = query(
        collection(db, 'predictions'),
        where('ownerId', '==', user.uid)
      );
      const predSnap = await getDocs(predQ);
      const predList = predSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
      setPredictions(predList);

      // 2. Fetch user's search history
      const searchQ = query(
        collection(db, 'search_history'),
        where('ownerId', '==', user.uid)
      );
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
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-navy-900/90 border border-slate-800 shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-cyan-400 font-mono text-xs uppercase tracking-wider mb-1">
            <History className="w-4 h-4" /> Cloud Firestore Vault
          </div>
          <h2 className="text-xl font-bold text-slate-100">Prediction & Search History</h2>
          <p className="text-xs text-slate-400 mt-1">
            Your private query telemetry and ML prediction forecasts saved in Firestore with strict user isolation.
          </p>
        </div>

        <button
          onClick={fetchHistory}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-950 border border-slate-700 hover:border-cyan-500/50 text-xs text-slate-300 hover:text-cyan-300 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Records</span>
        </button>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-2 p-1 bg-navy-950/80 rounded-xl border border-slate-800 w-fit">
        <button
          onClick={() => setActiveTab('predictions')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'predictions'
              ? 'bg-cyan-500 text-slate-950 shadow-glow-cyan'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Saved Predictions ({predictions.length})
        </button>
        <button
          onClick={() => setActiveTab('searches')}
          className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeTab === 'searches'
              ? 'bg-cyan-500 text-slate-950 shadow-glow-cyan'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Search History ({searches.length})
        </button>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-slate-400">
          <span className="inline-block w-6 h-6 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin mb-2"></span>
          <div>Loading historical records from Cloud Firestore...</div>
        </div>
      ) : activeTab === 'predictions' ? (
        predictions.length === 0 ? (
          <div className="p-10 rounded-2xl bg-navy-900/60 border border-slate-800 text-center text-xs text-slate-400">
            No saved predictions found. Use the Future Traffic Prediction tool to generate and store forecasts.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {predictions.map((p) => (
              <div key={p.id} className="bg-navy-900/90 border border-slate-800 rounded-2xl p-5 shadow-lg space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-200">
                    <MapPin className="w-4 h-4 text-cyan-400" />
                    <span>{p.startLocation} → {p.destination}</span>
                  </div>
                  <button
                    onClick={() => handleDelete('predictions', p.id)}
                    className="text-slate-500 hover:text-red-400 transition-colors p-1"
                    title="Delete record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-xs bg-navy-950/70 p-3 rounded-xl border border-slate-800 font-mono">
                  <div>
                    <span className="text-slate-500 text-[10px] block">Speed</span>
                    <span className="text-slate-200 font-semibold">{p.predictedSpeed} km/h</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Volume</span>
                    <span className="text-slate-200 font-semibold">{Math.round(p.predictedVehicleCount)} veh</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Congestion</span>
                    <span className="text-cyan-400 font-bold">{p.congestionPercentage}% ({p.congestionLevel})</span>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[11px] text-slate-400 pt-1">
                  <span>Target: <b className="text-slate-300">{p.predictionDate}</b></span>
                  <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-navy-950 border border-slate-800">
                    {p.modelVersion}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        searches.length === 0 ? (
          <div className="p-10 rounded-2xl bg-navy-900/60 border border-slate-800 text-center text-xs text-slate-400">
            No search history found.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-navy-900/90 shadow-xl">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-navy-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Starting Point</th>
                  <th className="py-3 px-4">Destination</th>
                  <th className="py-3 px-4">Prediction Date</th>
                  <th className="py-3 px-4">Selected Route</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 font-mono text-[11px]">
                {searches.map((s) => (
                  <tr key={s.id} className="hover:bg-navy-950/60 transition-colors">
                    <td className="py-3 px-4 text-slate-100 font-sans font-medium">{s.startLocation}</td>
                    <td className="py-3 px-4 text-slate-100 font-sans font-medium">{s.destination}</td>
                    <td className="py-3 px-4 text-cyan-300">{s.predictionDate}</td>
                    <td className="py-3 px-4 text-slate-300">{s.selectedRoute || 'Primary Highway'}</td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => handleDelete('search_history', s.id)}
                        className="text-slate-500 hover:text-red-400 transition-colors p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
};
