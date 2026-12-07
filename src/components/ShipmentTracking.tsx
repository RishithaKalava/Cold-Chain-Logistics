import React, { useState } from 'react';
import { Container, RiskLevel } from '../types/coldchain';
import { Search, Filter, Lock, Unlock, ExternalLink, ArrowRight, MapPin } from 'lucide-react';

interface ShipmentTrackingProps {
  containers: Container[];
  onSelectContainer: (container: Container) => void;
  onTriggerExcursion: (containerId: string) => void;
  onTriggerTamper: (containerId: string) => void;
}

export const ShipmentTracking: React.FC<ShipmentTrackingProps> = ({
  containers,
  onSelectContainer,
  onTriggerExcursion,
  onTriggerTamper,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filteredContainers = containers.filter((c) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      c.id.toLowerCase().includes(term) ||
      c.productType.toLowerCase().includes(term) ||
      c.location.name.toLowerCase().includes(term) ||
      c.batchNumber.toLowerCase().includes(term);

    const matchesRisk = riskFilter === 'all' || c.riskLevel === riskFilter;
    const matchesCategory = categoryFilter === 'all' || c.category === categoryFilter;

    return matchesSearch && matchesRisk && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header controls & Filters */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search bar */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search container ID, product, batch, or destination..."
              className="w-full pl-10 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-hidden focus:border-sky-500 transition-colors"
            />
          </div>

          {/* Filter dropdowns */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>Risk:</span>
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="bg-transparent border-none text-white focus:outline-hidden text-xs cursor-pointer"
              >
                <option value="all" className="bg-slate-900">All Levels</option>
                <option value="nominal" className="bg-slate-900">Nominal</option>
                <option value="warning" className="bg-slate-900">Warning</option>
                <option value="critical" className="bg-slate-900">Critical</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300">
              <span>Category:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-transparent border-none text-white focus:outline-hidden text-xs cursor-pointer"
              >
                <option value="all" className="bg-slate-900">All Categories</option>
                <option value="vaccine" className="bg-slate-900">Vaccines</option>
                <option value="biologic" className="bg-slate-900">Biologics</option>
                <option value="blood" className="bg-slate-900">Blood Products</option>
                <option value="perishable" className="bg-slate-900">Super-Frozen Foods</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-white">Active Cargo Manifest Table</h3>
          <span className="text-xs text-slate-400">
            Showing {filteredContainers.length} of {containers.length} shipments
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/80 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Container ID</th>
                <th className="py-3 px-4">Product & Batch</th>
                <th className="py-3 px-4">Current Temp</th>
                <th className="py-3 px-4">Permitted Range</th>
                <th className="py-3 px-4">Humidity</th>
                <th className="py-3 px-4">Location & Route</th>
                <th className="py-3 px-4">Seal Status</th>
                <th className="py-3 px-4">Risk Level</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {filteredContainers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500">
                    No shipments match the selected filters.
                  </td>
                </tr>
              ) : (
                filteredContainers.map((container) => {
                  const isExcursion =
                    container.currentTemp < container.minSafeTemp ||
                    container.currentTemp > container.maxSafeTemp;

                  return (
                    <tr
                      key={container.id}
                      className="hover:bg-slate-800/40 transition-colors cursor-pointer"
                      onClick={() => onSelectContainer(container)}
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-sky-400 whitespace-nowrap">
                        {container.id}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white">{container.productType}</div>
                        <div className="text-[11px] font-mono text-slate-400">{container.batchNumber}</div>
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold whitespace-nowrap">
                        <span
                          className={`text-sm ${
                            isExcursion ? 'text-rose-400' : 'text-emerald-400'
                          }`}
                        >
                          {container.currentTemp > 0 ? `+${container.currentTemp.toFixed(1)}` : container.currentTemp.toFixed(1)}°C
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-slate-300 whitespace-nowrap">
                        {container.minSafeTemp}°C to {container.maxSafeTemp}°C
                      </td>

                      <td className="py-3.5 px-4 font-mono tabular-nums text-slate-300">
                        {container.humidity}%
                      </td>

                      <td className="py-3.5 px-4 min-w-[220px]">
                        <div className="flex items-center gap-1.5 text-white font-medium">
                          <MapPin className="w-3 h-3 text-sky-400 shrink-0" />
                          <span className="truncate">{container.location.name}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="flex-1 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-sky-500 h-full rounded-full"
                              style={{ width: `${container.location.progressPercent}%` }}
                            />
                          </div>
                          <span className="text-[10px] font-mono text-slate-400 shrink-0">
                            {container.location.progressPercent}%
                          </span>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {container.sealStatus === 'intact' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            <Lock className="w-3 h-3" />
                            INTACT
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 animate-pulse">
                            <Unlock className="w-3 h-3" />
                            TAMPERED
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            container.riskLevel === 'nominal'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : container.riskLevel === 'warning'
                              ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {container.riskLevel}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => onSelectContainer(container)}
                            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                            title="Inspect Container"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
