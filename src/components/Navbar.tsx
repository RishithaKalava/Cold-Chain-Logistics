import React from 'react';
import { Download, Activity } from 'lucide-react';

export type NavTab = 
  | 'overview'
  | 'tracking'
  | 'charts'
  | 'alerts'
  | 'security'
  | 'customs'
  | 'project';

interface NavbarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  alertCount: number;
  isSimulating: boolean;
  onToggleSimulation: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  alertCount,
  isSimulating,
  onToggleSimulation,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Single Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-sky-400 font-bold">
            ❄
          </div>
          <span className="text-base font-bold tracking-tight text-white whitespace-nowrap">
            CryoTrace Cold-Chain
          </span>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 xl:gap-2 text-xs font-medium">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'overview'
                ? 'bg-slate-800 text-sky-400 font-semibold shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('tracking')}
            className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'tracking'
                ? 'bg-slate-800 text-sky-400 font-semibold shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Live Tracking
          </button>
          <button
            onClick={() => setActiveTab('charts')}
            className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'charts'
                ? 'bg-slate-800 text-sky-400 font-semibold shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Temperature History
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap relative ${
              activeTab === 'alerts'
                ? 'bg-slate-800 text-sky-400 font-semibold shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Alerts & Incidents
            {alertCount > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                {alertCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'security'
                ? 'bg-slate-800 text-sky-400 font-semibold shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Security & AES-GCM
          </button>
          <button
            onClick={() => setActiveTab('customs')}
            className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'customs'
                ? 'bg-slate-800 text-sky-400 font-semibold shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Customs Portal
          </button>
          <button
            onClick={() => setActiveTab('project')}
            className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap ${
              activeTab === 'project'
                ? 'bg-slate-800 text-sky-400 font-semibold shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            Project & Python Code
          </button>
        </nav>

        {/* Zone 3: Primary Action & Status */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={onToggleSimulation}
            className={`px-3 py-1.5 rounded-md text-xs font-medium border flex items-center gap-1.5 transition-colors whitespace-nowrap ${
              isSimulating
                ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800 hover:bg-emerald-900/50'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Activity className={`w-3.5 h-3.5 ${isSimulating ? 'animate-pulse text-emerald-400' : 'text-slate-400'}`} />
            <span>{isSimulating ? 'Simulation Live' : 'Simulation Paused'}</span>
          </button>

          <a
            href="/cold_chain_logistics_tracker.zip"
            download="cold_chain_logistics_tracker.zip"
            className="px-3.5 py-1.5 rounded-md text-xs font-semibold bg-sky-600 hover:bg-sky-500 text-white flex items-center gap-1.5 transition-colors shadow-xs whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Python (.zip)</span>
          </a>
        </div>
      </div>

      {/* Mobile nav scrollbar */}
      <div className="lg:hidden flex items-center gap-2 overflow-x-auto px-4 py-2 border-t border-slate-800 text-xs no-scrollbar">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-2.5 py-1 rounded whitespace-nowrap ${activeTab === 'overview' ? 'bg-sky-600 text-white font-medium' : 'text-slate-400'}`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('tracking')}
          className={`px-2.5 py-1 rounded whitespace-nowrap ${activeTab === 'tracking' ? 'bg-sky-600 text-white font-medium' : 'text-slate-400'}`}
        >
          Live Tracking
        </button>
        <button
          onClick={() => setActiveTab('charts')}
          className={`px-2.5 py-1 rounded whitespace-nowrap ${activeTab === 'charts' ? 'bg-sky-600 text-white font-medium' : 'text-slate-400'}`}
        >
          Charts
        </button>
        <button
          onClick={() => setActiveTab('alerts')}
          className={`px-2.5 py-1 rounded whitespace-nowrap ${activeTab === 'alerts' ? 'bg-sky-600 text-white font-medium' : 'text-slate-400'}`}
        >
          Alerts ({alertCount})
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`px-2.5 py-1 rounded whitespace-nowrap ${activeTab === 'security' ? 'bg-sky-600 text-white font-medium' : 'text-slate-400'}`}
        >
          Security
        </button>
        <button
          onClick={() => setActiveTab('customs')}
          className={`px-2.5 py-1 rounded whitespace-nowrap ${activeTab === 'customs' ? 'bg-sky-600 text-white font-medium' : 'text-slate-400'}`}
        >
          Customs
        </button>
        <button
          onClick={() => setActiveTab('project')}
          className={`px-2.5 py-1 rounded whitespace-nowrap ${activeTab === 'project' ? 'bg-sky-600 text-white font-medium' : 'text-slate-400'}`}
        >
          Code & Docs
        </button>
      </div>
    </header>
  );
};
