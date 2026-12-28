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
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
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

  return (
    <aside className="w-64 bg-navy-950/95 border-r border-slate-800/80 p-4 flex flex-col justify-between shrink-0 h-[calc(100vh-4rem)] sticky top-16 z-30 select-none">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[10px] font-bold tracking-wider text-slate-500 uppercase font-mono">
          System Navigation
        </div>

        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-950/80 to-blue-950/60 text-cyan-300 border border-cyan-500/50 shadow-glow-cyan'
                  : 'text-slate-400 hover:text-slate-100 hover:bg-navy-900/60 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-cyan-300'
                  }`}
                />
                <span className={item.highlight && !isActive ? 'text-slate-200 font-semibold' : ''}>
                  {item.label}
                </span>
              </div>
              {item.highlight && !isActive && (
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              )}
              {isActive && (
                <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
              )}
            </button>
          );
        })}
      </div>

      {/* Logout button at bottom */}
      <div className="pt-4 border-t border-slate-800/80">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium text-slate-400 hover:text-red-400 hover:bg-red-950/30 border border-transparent hover:border-red-500/30 transition-all"
        >
          <LogOut className="w-4 h-4 text-slate-400 hover:text-red-400" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};
