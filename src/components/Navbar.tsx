import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Cpu, LogOut, Activity, Menu } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab, onToggleSidebar }) => {
  const { user, userProfile, logout } = useAuth();

  return (
    <header className="min-h-[4rem] border-b border-slate-800 bg-navy-950/90 backdrop-blur-xl px-3 sm:px-6 py-2 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-40 shadow-md">
      {/* Left: Hamburger (mobile) + Brand Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl bg-navy-900/90 hover:bg-navy-800 text-cyan-400 border border-slate-700/80 hover:border-cyan-500/50 transition-colors shrink-0"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-cyan-400 p-[2px] shadow-glow-cyan flex items-center justify-center shrink-0">
          <div className="w-full h-full bg-navy-950 rounded-[10px] flex items-center justify-center">
            <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="text-xs sm:text-sm md:text-base font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-cyan-200 to-blue-400 tracking-wide uppercase leading-tight truncate">
            Future Traffic Prediction & Congestion Analysis
          </h1>
          <div className="flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-[10px] text-slate-400 font-mono truncate">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-400 animate-ping shrink-0"></span>
            <span className="text-emerald-400 font-semibold whitespace-nowrap">AI SYSTEM ONLINE</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline text-cyan-300 truncate">XGBoost & Random Forest Hybrid</span>
          </div>
        </div>
      </div>

      {/* Model Benchmark & User Info */}
      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        {/* ML Benchmark Pill */}
        <div className="hidden lg:flex items-center gap-2 bg-navy-900/90 border border-cyan-500/30 px-3 py-1.5 rounded-full text-xs shadow-inner">
          <Cpu className="w-4 h-4 text-cyan-400" />
          <span className="text-slate-300 font-medium">Champion Model:</span>
          <span className="text-cyan-300 font-bold font-mono">XGBoost (R² 0.977)</span>
        </div>

        {/* User Card & Logout */}
        {user ? (
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2 bg-navy-900 hover:bg-navy-800 border border-slate-700/80 hover:border-cyan-500/50 p-1.5 sm:px-3 sm:py-1.5 rounded-xl transition-all text-xs shrink-0"
            >
              <div className="w-6 h-6 rounded-full bg-cyan-600/30 text-cyan-300 flex items-center justify-center font-bold text-xs border border-cyan-500/40 shrink-0">
                {userProfile?.fullName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className="hidden sm:inline font-medium text-slate-200 max-w-[120px] truncate">
                {userProfile?.fullName || user.email?.split('@')[0]}
              </span>
            </button>
            <button
              onClick={logout}
              className="p-2 rounded-xl bg-slate-900/80 hover:bg-red-950/60 text-slate-400 hover:text-red-400 border border-slate-800 hover:border-red-500/40 transition-colors shrink-0"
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
