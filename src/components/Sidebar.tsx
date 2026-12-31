import React from 'react';
import { useAuth } from '../context/AuthContext';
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
  X
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpen?: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, isOpen = false, onClose }) => {
  const { logout } = useAuth();

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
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
          className="fixed inset-0 bg-black/65 backdrop-blur-sm z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-navy-950/95 backdrop-blur-xl border-r border-slate-800/80 p-4 flex flex-col justify-between shrink-0 select-none overflow-y-auto transition-transform duration-200 ease-out lg:translate-x-0 lg:w-64 lg:inset-auto lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] lg:z-30 ${
          isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="space-y-1">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase font-mono">
              System Navigation
            </span>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-navy-900 border border-transparent hover:border-slate-700"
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
                    ? 'bg-gradient-to-r from-cyan-950/80 to-blue-950/60 text-cyan-300 border border-cyan-500/50 shadow-glow-cyan'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-navy-900/60 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-300'
                    }`}
                  />
                  <span className={`truncate ${item.highlight && !isActive ? 'text-slate-200 font-semibold' : ''}`}>
                    {item.label}
                  </span>
                </div>
                {item.highlight && !isActive && (
                  <span className="w-2 h-2 rounded-full bg-cyan-400 shrink-0"></span>
                )}
                {isActive && (
                  <ChevronRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Logout button at bottom */}
        <div className="pt-4 mt-4 border-t border-slate-800/80">
          <button
            onClick={() => {
              if (onClose) onClose();
              logout();
            }}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-red-400 hover:bg-red-950/30 border border-transparent hover:border-red-500/30 transition-all"
          >
            <LogOut className="w-4 h-4 text-slate-400 hover:text-red-400" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};
