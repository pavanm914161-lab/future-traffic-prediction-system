import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Mail, Calendar, Key, ShieldCheck, Cpu, CheckCircle2 } from 'lucide-react';

export const UserProfileView: React.FC = () => {
  const { user, userProfile } = useAuth();
  const [modelInfo, setModelInfo] = useState<any>(null);

  useEffect(() => {
    fetch('/api/model/info')
      .then((res) => res.json())
      .then((data) => setModelInfo(data))
      .catch((err) => console.warn('Model info error:', err));
  }, []);

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Profile Card */}
      <div className="bg-navy-900/90 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
        <div className="flex items-center gap-4 pb-5 border-b border-slate-800">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 p-[2px] shadow-glow-cyan flex items-center justify-center">
            <div className="w-full h-full bg-navy-950 rounded-[14px] flex items-center justify-center text-2xl font-bold text-cyan-300">
              {userProfile?.fullName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
            </div>
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">
              {userProfile?.fullName || 'Traffic Research Analyst'}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">{user?.email}</p>
            <span className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-full bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 text-[10px] font-semibold">
              <CheckCircle2 className="w-3 h-3" /> Authenticated via Firebase Auth
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-3.5 rounded-xl bg-navy-950 border border-slate-800 space-y-1">
            <span className="text-slate-500 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-cyan-400" /> Full Name
            </span>
            <div className="font-semibold text-slate-200">
              {userProfile?.fullName || 'Traffic Analyst'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-950 border border-slate-800 space-y-1">
            <span className="text-slate-500 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-blue-400" /> Email Address
            </span>
            <div className="font-semibold text-slate-200">
              {user?.email}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-950 border border-slate-800 space-y-1">
            <span className="text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-400" /> Registration Date
            </span>
            <div className="font-semibold text-slate-200 font-mono">
              {userProfile?.registrationDate ? new Date(userProfile.registrationDate).toLocaleDateString() : 'Active Member'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-950 border border-slate-800 space-y-1">
            <span className="text-slate-500 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-amber-400" /> Firebase User UID
            </span>
            <div className="font-mono text-[11px] text-slate-400 truncate">
              {user?.uid}
            </div>
          </div>
        </div>
      </div>

      {/* Trained ML Model Telemetry */}
      <div className="bg-navy-900/90 border border-cyan-500/30 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wide">
              Active Machine Learning Model Architecture
            </h3>
          </div>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/40 font-mono font-bold">
            {modelInfo?.model_version || 'v1.4.0'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-slate-500 text-[10px] block">Champion Architecture</span>
            <span className="text-slate-100 font-bold font-mono text-sm">{modelInfo?.champion_model || 'XGBoost'}</span>
          </div>
          <div className="p-3 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-slate-500 text-[10px] block">Training Records</span>
            <span className="text-slate-100 font-bold font-mono text-sm">
              {modelInfo?.total_training_samples?.toLocaleString() || '56,064'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-navy-950 border border-slate-800">
            <span className="text-slate-500 text-[10px] block">Test Split Validation</span>
            <span className="text-slate-100 font-bold font-mono text-sm">
              {modelInfo?.total_test_samples?.toLocaleString() || '14,016'}
            </span>
          </div>
        </div>

        {/* Model Metrics Table */}
        <div className="overflow-x-auto rounded-xl border border-slate-800 text-xs">
          <table className="w-full text-left text-slate-300">
            <thead className="bg-navy-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Target Metric</th>
                <th className="py-2.5 px-3">MAE</th>
                <th className="py-2.5 px-3">RMSE</th>
                <th className="py-2.5 px-3">R² Score</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 font-mono text-[11px]">
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-200">Vehicle Count (veh/hr)</td>
                <td className="py-2.5 px-3">80.38</td>
                <td className="py-2.5 px-3">132.67</td>
                <td className="py-2.5 px-3 font-bold text-cyan-300">0.9811</td>
                <td className="py-2.5 px-3 text-emerald-400">Validated</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-200">Average Velocity (km/h)</td>
                <td className="py-2.5 px-3">2.73</td>
                <td className="py-2.5 px-3">3.90</td>
                <td className="py-2.5 px-3 font-bold text-cyan-300">0.9765</td>
                <td className="py-2.5 px-3 text-emerald-400">Validated</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-200">Congestion Percentage (%)</td>
                <td className="py-2.5 px-3">2.74</td>
                <td className="py-2.5 px-3">4.10</td>
                <td className="py-2.5 px-3 font-bold text-cyan-300">0.9744</td>
                <td className="py-2.5 px-3 text-emerald-400">Validated</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
