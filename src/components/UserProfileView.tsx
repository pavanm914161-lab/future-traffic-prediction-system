import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiFetch } from '../api';
import { User, Mail, Calendar, Key, Cpu, CheckCircle2, Sun, Moon, Palette } from 'lucide-react';

export const UserProfileView: React.FC = () => {
  const { user, userProfile } = useAuth();
  const { isDark, setTheme } = useTheme();
  const [modelInfo, setModelInfo] = useState<any>(null);

  useEffect(() => {
    apiFetch('/api/model/info')
      .then((res) => res.json())
      .then((data) => setModelInfo(data))
      .catch((err) => console.warn('Model info error:', err));
  }, []);

  return (
    <div className="space-y-4 sm:space-y-6 max-w-4xl">
      {/* Profile Card */}
      <div className="ui-card rounded-2xl p-4 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 p-[2px] shadow-glow-cyan flex items-center justify-center shrink-0">
            <div className="w-full h-full bg-navy-900 rounded-[14px] flex items-center justify-center text-2xl font-bold text-cyan-700 dark:text-cyan-300">
              {userProfile?.fullName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
            </div>
          </div>
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 truncate">
              {userProfile?.fullName || 'Traffic Research Analyst'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{user?.email}</p>
            <span className="inline-flex items-center gap-1.5 mt-2 px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-500/30 text-[10px] font-semibold">
              <CheckCircle2 className="w-3 h-3" /> Authenticated via Firebase Auth
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
          <div className="p-3.5 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800 space-y-1">
            <span className="text-slate-500 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" /> Full Name
            </span>
            <div className="font-semibold text-slate-900 dark:text-slate-200">
              {userProfile?.fullName || 'Traffic Analyst'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800 space-y-1">
            <span className="text-slate-500 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" /> Email Address
            </span>
            <div className="font-semibold text-slate-900 dark:text-slate-200 break-all">
              {user?.email}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800 space-y-1">
            <span className="text-slate-500 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" /> Registration Date
            </span>
            <div className="font-semibold text-slate-900 dark:text-slate-200 font-mono tabular-nums">
              {userProfile?.registrationDate ? new Date(userProfile.registrationDate).toLocaleDateString() : 'Active Member'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800 space-y-1">
            <span className="text-slate-500 flex items-center gap-1.5">
              <Key className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Firebase User UID
            </span>
            <div className="font-mono text-[11px] text-slate-600 dark:text-slate-400 truncate">
              {user?.uid}
            </div>
          </div>
        </div>
      </div>

      {/* Appearance Preference Card */}
      <div className="ui-card rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <Palette className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
              Display Theme &amp; Appearance
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Choose between crisp Light Mode and Obsidian Dark Mode (map basemap and charts adapt automatically).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
              !isDark
                ? 'bg-cyan-50/70 border-cyan-500 ring-1 ring-cyan-500/20'
                : 'bg-navy-850 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-white border border-slate-200 shadow-sm">
                <Sun className="w-5 h-5 text-amber-500" />
              </span>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">Light Mode</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Crisp daylight interface</div>
              </div>
            </div>
            {!isDark && <CheckCircle2 className="w-5 h-5 text-cyan-600" />}
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`p-4 rounded-xl border text-left transition-all flex items-center justify-between ${
              isDark
                ? 'bg-cyan-950/40 border-cyan-500/70 ring-1 ring-cyan-500/20'
                : 'bg-navy-850 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-slate-900 border border-slate-700">
                <Moon className="w-5 h-5 text-cyan-400" />
              </span>
              <div>
                <div className="text-sm font-bold text-slate-900 dark:text-slate-100">Dark Mode</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400">Midnight command center</div>
              </div>
            </div>
            {isDark && <CheckCircle2 className="w-5 h-5 text-cyan-400" />}
          </button>
        </div>
      </div>

      {/* Trained ML Model Telemetry */}
      <div className="ui-card border-cyan-500/25 dark:border-cyan-500/30 rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
              Active Machine Learning Model Architecture
            </h3>
          </div>
          <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-950 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-500/40 font-mono font-bold">
            {modelInfo?.model_version || 'v1.4.0'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800">
            <span className="text-slate-500 text-[10px] block">Champion Architecture</span>
            <span className="text-slate-900 dark:text-slate-100 font-bold font-mono text-sm">{modelInfo?.champion_model || 'XGBoost'}</span>
          </div>
          <div className="p-3 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800">
            <span className="text-slate-500 text-[10px] block">Training Records</span>
            <span className="text-slate-900 dark:text-slate-100 font-bold font-mono text-sm tabular-nums">
              {modelInfo?.total_training_samples?.toLocaleString() || '56,064'}
            </span>
          </div>
          <div className="p-3 rounded-xl bg-navy-850 border border-slate-200/80 dark:border-slate-800">
            <span className="text-slate-500 text-[10px] block">Test Split Validation</span>
            <span className="text-slate-900 dark:text-slate-100 font-bold font-mono text-sm tabular-nums">
              {modelInfo?.total_test_samples?.toLocaleString() || '14,016'}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
          <table className="w-full text-left text-slate-700 dark:text-slate-300">
            <thead className="bg-navy-850 text-slate-500 dark:text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-2.5 px-3">Target Metric</th>
                <th className="py-2.5 px-3">MAE</th>
                <th className="py-2.5 px-3">RMSE</th>
                <th className="py-2.5 px-3">R² Score</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800 font-mono text-[11px] tabular-nums">
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-900 dark:text-slate-200">Vehicle Count (veh/hr)</td>
                <td className="py-2.5 px-3">80.38</td>
                <td className="py-2.5 px-3">132.67</td>
                <td className="py-2.5 px-3 font-bold text-cyan-700 dark:text-cyan-300">0.9811</td>
                <td className="py-2.5 px-3 text-emerald-700 dark:text-emerald-400">Validated</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-900 dark:text-slate-200">Average Velocity (km/h)</td>
                <td className="py-2.5 px-3">2.73</td>
                <td className="py-2.5 px-3">3.90</td>
                <td className="py-2.5 px-3 font-bold text-cyan-700 dark:text-cyan-300">0.9765</td>
                <td className="py-2.5 px-3 text-emerald-700 dark:text-emerald-400">Validated</td>
              </tr>
              <tr>
                <td className="py-2.5 px-3 font-sans font-medium text-slate-900 dark:text-slate-200">Congestion Percentage (%)</td>
                <td className="py-2.5 px-3">2.74</td>
                <td className="py-2.5 px-3">4.10</td>
                <td className="py-2.5 px-3 font-bold text-cyan-700 dark:text-cyan-300">0.9744</td>
                <td className="py-2.5 px-3 text-emerald-700 dark:text-emerald-400">Validated</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
