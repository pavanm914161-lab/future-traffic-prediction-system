import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Cpu, LogOut, Activity, Menu, Sun, Moon } from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeTab: _activeTab, setActiveTab, onToggleSidebar }) => {
  const { user, userProfile, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  return (
    <header className="min-h-[4rem] border-b border-slate-200/90 dark:border-slate-800/90 bg-navy-900/85 backdrop-blur-xl px-3 sm:px-6 py-2 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-40 shadow-sm dark:shadow-md transition-colors duration-200">
      {/* Left: Hamburger (mobile) + Brand Title */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-xl bg-navy-850 hover:bg-navy-800 text-cyan-600 dark:text-cyan-400 border border-slate-200 dark:border-slate-700/80 hover:border-cyan-500/50 transition-colors shrink-0"
            aria-label="Toggle navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-cyan-400 p-[2px] shadow-glow-cyan flex items-center justify-center shrink-0">
          <div className="w-full h-full bg-navy-900 rounded-[10px] flex items-center justify-center">
            <Activity className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-600 dark:text-cyan-400" />
          </div>
        </div>

        <div className="min-w-0 flex-1">
          <h1 className="text-xs sm:text-sm md:text-base font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-900 via-cyan-700 to-blue-700 dark:from-slate-100 dark:via-cyan-200 dark:to-blue-400 tracking-wide uppercase leading-tight truncate">
            Future Traffic Prediction &amp; Congestion Analysis
          </h1>
          <div className="flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-[10px] text-slate-500 dark:text-slate-400 font-mono truncate">
            <span className="relative flex h-1.5 w-1.5 sm:h-2 sm:w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-full w-full bg-emerald-500"></span>
            </span>
            <span className="text-emerald-700 dark:text-emerald-400 font-semibold whitespace-nowrap">AI SYSTEM ONLINE</span>
            <span className="hidden sm:inline">•</span>
            <span className="hidden sm:inline text-cyan-700 dark:text-cyan-300 truncate">XGBoost &amp; Random Forest Hybrid</span>
          </div>
        </div>
      </div>

      {/* Right: Benchmark, Theme Toggle & User Controls */}
      <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
        {/* ML Benchmark Pill */}
        <div className="hidden xl:flex items-center gap-2 bg-navy-850 border border-cyan-200 dark:border-cyan-500/30 px-3 py-1.5 rounded-full text-xs">
          <Cpu className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" />
          <span className="text-slate-600 dark:text-slate-300 font-medium">Model:</span>
          <span className="text-cyan-700 dark:text-cyan-300 font-bold font-mono tabular-nums">XGBoost (R² 0.977)</span>
        </div>

        {/* Light / Dark Mode Switch */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-navy-850 hover:bg-navy-800 border border-slate-200 dark:border-slate-700/80 hover:border-cyan-500/50 text-slate-700 dark:text-slate-200 transition-all flex items-center gap-1.5 text-xs font-medium shrink-0"
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDark ? (
            <>
              <Sun className="w-4 h-4 text-amber-400" />
              <span className="hidden md:inline text-slate-200">Light</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-blue-600" />
              <span className="hidden md:inline text-slate-700">Dark</span>
            </>
          )}
        </button>

        {/* User Card & Logout */}
        {user ? (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setActiveTab('profile')}
              className="flex items-center gap-2 bg-navy-850 hover:bg-navy-800 border border-slate-200 dark:border-slate-700/80 hover:border-cyan-500/50 p-1.5 sm:px-3 sm:py-1.5 rounded-xl transition-all text-xs shrink-0"
            >
              <div className="w-6 h-6 rounded-full bg-cyan-100 dark:bg-cyan-600/30 text-cyan-800 dark:text-cyan-300 flex items-center justify-center font-bold text-xs border border-cyan-300 dark:border-cyan-500/40 shrink-0">
                {userProfile?.fullName?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase() || 'U'}
              </div>
              <span className="hidden sm:inline font-medium text-slate-800 dark:text-slate-200 max-w-[120px] truncate">
                {userProfile?.fullName || user.email?.split('@')[0]}
              </span>
            </button>
            <button
              onClick={logout}
              className="p-2 rounded-xl bg-navy-850 hover:bg-red-50 dark:hover:bg-red-950/60 text-slate-500 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 border border-slate-200 dark:border-slate-800 hover:border-red-300 dark:hover:border-red-500/40 transition-colors shrink-0"
              title="Sign Out"
              aria-label="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : null}
      </div>
    </header>
  );
};
