import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { InstallAppButton } from './InstallAppButton';
import {
  LayoutDashboard,
  Radio,
  TrendingUp,
  GitCompare,
  BarChart3,
  History,
  FileDown,
  UserCheck,
  LogOut,
  ChevronRight,
  X,
  Sun,
  Moon,
  Map as MapIcon
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen = false, onClose }) => {
  const { logout } = useAuth();
  const { isDark, setTheme } = useTheme();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'india_navigator', label: 'India Map & Navigation', icon: MapIcon, highlight: true },
    { id: 'current_traffic', label: 'Current Traffic', icon: Radio },
    { id: 'future_prediction', label: 'Future Traffic Prediction', icon: TrendingUp, highlight: true },
    { id: 'route_comparison', label: 'Route Comparison', icon: GitCompare },
    { id: 'traffic_analytics', label: 'Traffic Analytics', icon: BarChart3 },
    { id: 'history', label: 'Prediction History', icon: History },
    { id: 'reports', label: 'Download Reports', icon: FileDown },
    { id: 'profile', label: 'User Profile', icon: UserCheck },
  ];

  const handleSelect = (id: string) => {
    setActiveTab(id);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 dark:bg-black/65 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-navy-900/95 backdrop-blur-xl border-r border-slate-200/90 dark:border-slate-800/80 p-4 flex flex-col justify-between shrink-0 select-none overflow-y-auto transition-all duration-200 ease-out lg:translate-x-0 lg:w-64 lg:inset-auto lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:z-30 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-[10px] font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase font-mono">
              System Navigation
            </span>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="lg:hidden p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-navy-850 border border-transparent hover:border-slate-300 dark:hover:border-slate-700"
                aria-label="Close navigation menu"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-50 to-blue-50 dark:from-cyan-950/80 dark:to-blue-950/60 text-cyan-800 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-500/50 shadow-sm dark:shadow-glow-cyan font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-navy-850 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive
                        ? 'text-cyan-600 dark:text-cyan-400'
                        : 'text-slate-400 group-hover:text-cyan-600 dark:group-hover:text-cyan-300'
                    }`}
                  />
                  <span className={`truncate ${item.highlight && !isActive ? 'text-slate-800 dark:text-slate-200 font-semibold' : ''}`}>
                    {item.label}
                  </span>
                </div>
                {item.highlight && !isActive && (
                  <span className="w-2 h-2 rounded-full bg-cyan-500 dark:bg-cyan-400 shrink-0"></span>
                )}
                {isActive && (
                  <ChevronRight className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Install App + Appearance Switcher + Logout */}
        <div className="pt-4 mt-4 border-t border-slate-200 dark:border-slate-800/80 space-y-2.5">
          <InstallAppButton />
          <div className="grid grid-cols-2 p-1 rounded-xl bg-navy-850 border border-slate-200 dark:border-slate-800 gap-1">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                !isDark
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-500" />
              Light
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-semibold transition-all ${
                isDark
                  ? 'bg-navy-900 text-cyan-300 shadow-sm border border-slate-700'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-cyan-400" />
              Dark
            </button>
          </div>

          <button
            onClick={() => {
              if (onClose) onClose();
              logout();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 border border-transparent hover:border-red-200 dark:hover:border-red-500/30 transition-all"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};
