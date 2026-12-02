import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileSpreadsheet,
  BrainCircuit,
  History,
  Info,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const menuItems = [
    { label: 'Analytics Dashboard', path: '/analytics', icon: LayoutDashboard },
    { label: 'New Application', path: '/apply', icon: FileSpreadsheet },
    { label: 'Bayesian Model (GNB)', path: '/bayesian', icon: BrainCircuit },
    { label: 'Application History', path: '/history', icon: History },
  ];

  return (
    <aside className="w-64 bg-white border-r border-slate-200 hidden lg:flex flex-col flex-shrink-0 min-h-[calc(100vh-4rem)]">
      <div className="p-4 border-b border-slate-100">
        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2">
          Fintech Control Center
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`
              }
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Quick Status Box */}
      <div className="p-4 m-3 bg-gradient-to-br from-blue-50 to-indigo-50/60 rounded-xl border border-blue-100">
        <div className="flex items-center gap-2 text-blue-900 font-semibold text-xs mb-1">
          <ShieldCheck className="w-4 h-4 text-blue-600" />
          <span>Active Knowledge Base</span>
        </div>
        <p className="text-[11px] text-blue-700/80 leading-relaxed">
          Inference Engine running with 7 active regulatory IF-THEN rules and Scikit-learn Gaussian Naive Bayes.
        </p>
      </div>
    </aside>
  );
};
