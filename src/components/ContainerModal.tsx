import React from 'react';
import { Container } from '../types/coldchain';
import { X, Lock, Unlock, Thermometer, Droplets, Battery, MapPin, ShieldCheck, Zap } from 'lucide-react';

interface ContainerModalProps {
  container: Container | null;
  onClose: () => void;
  onTriggerExcursion: (containerId: string) => void;
  onTriggerTamper: (containerId: string) => void;
  onRecoverContainer: (containerId: string) => void;
}

export const ContainerModal: React.FC<ContainerModalProps> = ({
  container,
  onClose,
  onTriggerExcursion,
  onTriggerTamper,
  onRecoverContainer,
}) => {
  if (!container) return null;

  const isExcursion =
    container.currentTemp < container.minSafeTemp ||
    container.currentTemp > container.maxSafeTemp;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-sky-400">
                {container.id}
              </span>
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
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
            <h3 className="text-base font-bold text-white mt-1">
              {container.productType}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Key Sensor Metres */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Thermometer className="w-3.5 h-3.5 text-sky-400" />
                Temperature
              </span>
              <div
                className={`text-xl font-bold font-mono mt-1 ${
                  isExcursion ? 'text-rose-400' : 'text-emerald-400'
                }`}
              >
                {container.currentTemp > 0 ? `+${container.currentTemp.toFixed(1)}` : container.currentTemp.toFixed(1)}°C
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                Safe: {container.minSafeTemp}° to {container.maxSafeTemp}°C
              </span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                Humidity
              </span>
              <div className="text-xl font-bold font-mono text-white mt-1">
                {container.humidity}%
              </div>
              <span className="text-[10px] text-slate-500 font-mono">
                Range: {container.minSafeHumidity}% - {container.maxSafeHumidity}%
              </span>
            </div>

            <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
              <span className="text-[11px] text-slate-400 flex items-center gap-1">
                <Battery className="w-3.5 h-3.5 text-emerald-400" />
                Telemetry Battery
              </span>
              <div className="text-xl font-bold font-mono text-white mt-1">
                {container.batteryLevel}%
              </div>
              <span className="text-[10px] text-emerald-400 font-mono">
                Solar trickle charge
              </span>
            </div>
          </div>

          {/* Logistics & Route Details */}
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-400">Pharmaceutical Batch:</span>
              <span className="font-mono text-white font-semibold">{container.batchNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Total Units Stored:</span>
              <span className="text-white font-mono">{container.unitsStored.toLocaleString()} doses / vials</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Carrier Fleet:</span>
              <span className="text-white">{container.customs.carrier}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Origin Gateway:</span>
              <span className="text-white">{container.location.origin}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Destination Port:</span>
              <span className="text-white">{container.location.destination}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Current GPS Waypoint:</span>
              <span className="text-sky-400 font-mono">{container.location.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Container Smart-Seal:</span>
              <span className={container.sealStatus === 'intact' ? 'text-emerald-400 font-semibold' : 'text-rose-400 font-bold'}>
                {container.sealStatus.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Quick Simulation Trigger Actions */}
          <div>
            <span className="text-xs font-semibold text-slate-300 block mb-2">
              Simulation Scenario Actions (Viva Demonstration):
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={() => onTriggerExcursion(container.id)}
                className="py-2 px-3 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-colors"
              >
                Trigger Excursion
              </button>
              <button
                onClick={() => onTriggerTamper(container.id)}
                className="py-2 px-3 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-colors"
              >
                Break Smart Seal
              </button>
              <button
                onClick={() => onRecoverContainer(container.id)}
                className="py-2 px-3 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold transition-colors"
              >
                Recover / Cool
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/90 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
