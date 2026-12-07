import React from 'react';
import { Container, RiskLevel } from '../types/coldchain';
import { 
  Package, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldAlert, 
  Thermometer, 
  Zap, 
  RotateCcw, 
  Lock, 
  Unlock, 
  ExternalLink,
  ChevronRight,
  BatteryCharging
} from 'lucide-react';

interface OverviewDashboardProps {
  containers: Container[];
  onTriggerExcursion: (containerId: string, delta?: number) => void;
  onTriggerTamper: (containerId: string) => void;
  onRecoverContainer: (containerId: string) => void;
  onRecoverAll: () => void;
  onAdvanceTick: () => void;
  onSelectContainer: (container: Container) => void;
  onNavigateToTab: (tab: any) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  containers,
  onTriggerExcursion,
  onTriggerTamper,
  onRecoverContainer,
  onRecoverAll,
  onAdvanceTick,
  onSelectContainer,
  onNavigateToTab,
}) => {
  const totalShipments = containers.length;
  const normalShipments = containers.filter(c => c.riskLevel === 'nominal').length;
  const excursionShipments = containers.filter(
    c => c.currentTemp < c.minSafeTemp || c.currentTemp > c.maxSafeTemp
  ).length;
  const highRiskShipments = containers.filter(
    c => c.riskLevel === 'critical' || c.sealStatus === 'tampered'
  ).length;

  return (
    <div className="space-y-6">
      {/* 4 Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Shipments */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Shipments</span>
            <Package className="w-4 h-4 text-sky-400" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-white">
              {totalShipments}
            </span>
            <span className="text-xs text-slate-400">Monitored Reefers</span>
          </div>
          <div className="mt-3 text-xs text-slate-400 border-t border-slate-800/60 pt-2 flex items-center justify-between">
            <span>Vaccines, Blood, Biologics</span>
            <span className="text-sky-400">100% telemetry online</span>
          </div>
        </div>

        {/* Normal Safe Shipments */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Nominal Safe Range</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-emerald-400">
              {normalShipments}
            </span>
            <span className="text-xs text-slate-400">Compliant</span>
          </div>
          <div className="mt-3 text-xs text-slate-400 border-t border-slate-800/60 pt-2 flex items-center justify-between">
            <span>GDP Guidelines Met</span>
            <span className="text-emerald-400 font-medium">Safe Cargo</span>
          </div>
        </div>

        {/* Temperature Excursions */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Excursion Alerts</span>
            <Thermometer className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-amber-400">
              {excursionShipments}
            </span>
            <span className="text-xs text-slate-400">Threshold Breaches</span>
          </div>
          <div className="mt-3 text-xs text-slate-400 border-t border-slate-800/60 pt-2 flex items-center justify-between">
            <span>Refrigeration Alert</span>
            <span className={excursionShipments > 0 ? "text-amber-400 font-medium" : "text-slate-400"}>
              {excursionShipments > 0 ? "Action required" : "Zero active"}
            </span>
          </div>
        </div>

        {/* High-Risk / Tampered */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between shadow-xs">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">High Risk / Tampered</span>
            <ShieldAlert className="w-4 h-4 text-rose-400" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono tabular-nums text-rose-400">
              {highRiskShipments}
            </span>
            <span className="text-xs text-slate-400">Critical Status</span>
          </div>
          <div className="mt-3 text-xs text-slate-400 border-t border-slate-800/60 pt-2 flex items-center justify-between">
            <span>Seal & Crypto Audit</span>
            <span className={highRiskShipments > 0 ? "text-rose-400 font-medium" : "text-slate-400"}>
              {highRiskShipments > 0 ? "Security breach" : "Nominal integrity"}
            </span>
          </div>
        </div>
      </div>

      {/* Presentation Scenario Trigger Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>Simulation Scenario Controller (College Viva Demonstration)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Trigger realistic failure events to demonstrate automated boundary alerting, cryptographic integrity checks, and refrigeration recovery.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => onTriggerExcursion('CONT-INS-4419', 7.5)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 transition-colors"
            >
              Spike Insulin (2-8°C → 12.3°C)
            </button>
            <button
              onClick={() => onTriggerExcursion('CONT-VAC-8021', 52)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/10 text-rose-300 border border-rose-500/30 hover:bg-rose-500/20 transition-colors"
            >
              Warm Vaccine (-70°C → -16.4°C)
            </button>
            <button
              onClick={() => onTriggerTamper('CONT-VAC-8021')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/30 hover:bg-purple-500/20 transition-colors"
            >
              Break Container Seal
            </button>
            <button
              onClick={onAdvanceTick}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 transition-colors"
            >
              Step Tick
            </button>
            <button
              onClick={onRecoverAll}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20 transition-colors"
            >
              <span className="flex items-center gap-1">
                <RotateCcw className="w-3 h-3" />
                Reset / Recover All
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Live Containers Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">Live Monitored Containers</h3>
            <p className="text-xs text-slate-400">
              Deterministic real-time temperature, humidity, GPS location, and cryptographic status.
            </p>
          </div>
          <button
            onClick={() => onNavigateToTab('tracking')}
            className="text-xs text-sky-400 hover:text-sky-300 flex items-center gap-1 font-medium"
          >
            <span>View Full Table</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {containers.map((container) => {
            const isExcursion = container.currentTemp < container.minSafeTemp || container.currentTemp > container.maxSafeTemp;
            const isCritical = container.riskLevel === 'critical' || container.sealStatus === 'tampered';
            const isWarning = container.riskLevel === 'warning';

            return (
              <div
                key={container.id}
                className={`bg-slate-900 rounded-xl p-5 border transition-all hover:border-slate-700 ${
                  isCritical
                    ? 'border-rose-500/50 bg-rose-950/10'
                    : isWarning
                    ? 'border-amber-500/50 bg-amber-950/10'
                    : 'border-slate-800'
                }`}
              >
                {/* Header Row */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <span className="font-mono text-xs font-bold text-sky-400">
                      {container.id}
                    </span>
                    <h4 className="text-sm font-semibold text-white line-clamp-1 mt-0.5">
                      {container.productType}
                    </h4>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                      container.riskLevel === 'nominal'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : container.riskLevel === 'warning'
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {container.riskLevel}
                  </span>
                </div>

                {/* Temperature Meter Box */}
                <div className="bg-slate-950/70 border border-slate-800/80 rounded-lg p-3.5 mb-4 flex items-center justify-between">
                  <div>
                    <div className="text-[11px] text-slate-400">Current Reading</div>
                    <div
                      className={`text-2xl font-bold font-mono tabular-nums ${
                        isExcursion ? 'text-rose-400' : 'text-emerald-400'
                      }`}
                    >
                      {container.currentTemp > 0 ? `+${container.currentTemp.toFixed(1)}` : container.currentTemp.toFixed(1)}°C
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-slate-400">Permitted Limit</div>
                    <div className="text-xs font-mono text-slate-200 mt-0.5">
                      {container.minSafeTemp}°C to {container.maxSafeTemp}°C
                    </div>
                    <div className="mt-1">
                      <span
                        className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                          isExcursion ? 'bg-rose-900/60 text-rose-300' : 'bg-emerald-900/60 text-emerald-300'
                        }`}
                      >
                        {isExcursion ? 'EXCURSION' : 'SAFE'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Telemetry Attributes */}
                <div className="space-y-2 text-xs text-slate-300">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Container Seal:</span>
                    <span className="flex items-center gap-1 font-medium">
                      {container.sealStatus === 'intact' ? (
                        <>
                          <Lock className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Intact / Verified</span>
                        </>
                      ) : (
                        <>
                          <Unlock className="w-3.5 h-3.5 text-rose-400" />
                          <span className="text-rose-400 font-bold">TAMPERED</span>
                        </>
                      )}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Humidity / Battery:</span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {container.humidity}% · {container.batteryLevel}% bat
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">GPS Waypoint:</span>
                    <span className="truncate max-w-[170px] text-slate-300 text-right">
                      {container.location.name}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Route Progress:</span>
                    <span className="font-mono tabular-nums text-sky-400">
                      {container.location.progressPercent}%
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center gap-2">
                  <button
                    onClick={() => onSelectContainer(container)}
                    className="flex-1 py-1.5 px-3 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors flex items-center justify-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3 text-slate-400" />
                    <span>Inspect</span>
                  </button>
                  <button
                    onClick={() => onTriggerExcursion(container.id)}
                    className="py-1.5 px-2.5 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-semibold transition-colors"
                    title="Simulate Temperature Excursion"
                  >
                    Excursion
                  </button>
                  <button
                    onClick={() => onRecoverContainer(container.id)}
                    className="py-1.5 px-2.5 rounded-md bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 text-xs font-semibold transition-colors"
                    title="Recover to Safe Target Temperature"
                  >
                    Recover
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
