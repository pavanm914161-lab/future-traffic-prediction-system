import React from 'react';
import { useAuth } from '../context/AuthContext';
import { ShieldCheck, Cpu, User, LogOut, Activity, BarChart2 } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const { user, userProfile, logout } = useAuth();

  return (
    <header className="h-16 border-b border-slate-800 bg-navy-950/80 backdrop-blur-xl px-6 flex items-center justify-between sticky top-0 z-40 shadow-md">
      {/* Brand Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-cyan-400 p-[2px] shadow-glow-cyan flex items-center justify-center">
          <div className="w-full h-full bg-navy-950 rounded-[10px] flex items-center justify-center">
            <Activity className="w-5 h-5 text-cyan-400" />
          </div>
        </div>
        <div>
          <h1 className="text-sm md:text-base font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-cyan-200 to-blue-400 tracking-wide uppercase">
            Future Traffic Prediction & Congestion Analysis
          </h1>
          <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="text-emerald-400 font-semibold">AI SYSTEM ONLINE</span>
            <span>•</span>
            <span className="text-cyan-300">XGBoost & Random Forest Hybrid</span>
          </div>
        </div>
      </div>

      {/* Model Benchmark & User Info */}
      <div className="flex items-center gap-4">
        {/* ML Benchmark Pill */}
        <div className="hidden lg:flex items-center gap-2 bg-navy-900/90 border border-cyan-500/30 px-3 py-1.5 rounded-full text-xs shadow-inner">
          <Cpu className="w-4 h-4 text-cyan-400" />
          <span className="text-slate-300 font-medium">Champion Model:</span>
          <span className="text-cyan-300 font-bold font-mono">XGBoost (R² 0.977)</span>
        </div>

        {/* User Card & Logout */}
        {user ? (
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2 bg-navy-900 hover:bg-navy-800 border border-slate-700/80 hover:border-cyan-500/50 px-3 py-1.5 rounded-xl transition-all text-xs"
            >
              <div className="w-6 h-6 rounded-full bg-cyan-600/30 text-cyan-300 flex items-center justify-center font-bold text-xs border border-cyan-500/40">
                {userProfile?.fullName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className="hidden sm:inline font-medium text-slate-200 max-w-[120px] truncate">
                {userProfile?.fullName || user.email?.split('@')[0]}
              </span>
            </button>
            <button
              onClick={logout}
              className="p-2 rounded-xl bg-slate-900/80 hover:bg-red-950/60 text-slate-400 hover:text-red-400 border border-slate-800 hover:border-red-500/40 transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
};
