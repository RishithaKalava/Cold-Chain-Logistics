import React, { useState } from 'react';
import { AlertEvent } from '../types/coldchain';
import { 
  AlertTriangle, 
  ShieldAlert, 
  Info, 
  CheckCircle2, 
  Download, 
  Filter,
  Check,
  RotateCcw
} from 'lucide-react';

interface AlertsIncidentLogProps {
  alerts: AlertEvent[];
  onAcknowledgeAlert: (id: string) => void;
  onClearAcknowledged: () => void;
}

export const AlertsIncidentLog: React.FC<AlertsIncidentLogProps> = ({
  alerts,
  onAcknowledgeAlert,
  onClearAcknowledged,
}) => {
  const [filterSeverity, setFilterSeverity] = useState<string>('all');

  const filteredAlerts = alerts.filter((a) => {
    if (filterSeverity === 'all') return true;
    return a.severity === filterSeverity;
  });

  const exportAlertsJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(alerts, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `cold_chain_incident_log_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              <span>Incident Response & Anomaly Audit Log</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Deterministic incident ledger recording temperature excursions, seal tampering, and battery telemetry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>Filter:</span>
              <select
                value={filterSeverity}
                onChange={(e) => setFilterSeverity(e.target.value)}
                className="bg-transparent border-none text-white focus:outline-hidden text-xs cursor-pointer"
              >
                <option value="all" className="bg-slate-900">All Events</option>
                <option value="critical" className="bg-slate-900">Critical Only</option>
                <option value="warning" className="bg-slate-900">Warnings Only</option>
                <option value="info" className="bg-slate-900">Info Only</option>
              </select>
            </div>

            <button
              onClick={exportAlertsJson}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Audit Log</span>
            </button>

            <button
              onClick={onClearAcknowledged}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-950 hover:bg-slate-800 text-slate-400 border border-slate-800 transition-colors flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear Resolved</span>
            </button>
          </div>
        </div>
      </div>

      {/* Incidents List */}
      <div className="space-y-3">
        {filteredAlerts.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-500">
            <CheckCircle2 className="w-8 h-8 text-emerald-500/50 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-300">No active incidents matching the filter</p>
            <p className="text-xs text-slate-500 mt-1">All reefer units and tamper sensors are reporting nominal parameters.</p>
          </div>
        ) : (
          filteredAlerts.map((alert) => {
            const isCritical = alert.severity === 'critical';
            const isWarning = alert.severity === 'warning';

            return (
              <div
                key={alert.id}
                className={`bg-slate-900 border rounded-xl p-4 transition-all ${
                  isCritical
                    ? 'border-rose-500/40 bg-rose-950/10'
                    : isWarning
                    ? 'border-amber-500/40 bg-amber-950/10'
                    : 'border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-slate-950 border border-slate-800 shrink-0 mt-0.5">
                      {isCritical ? (
                        <ShieldAlert className="w-4 h-4 text-rose-400" />
                      ) : isWarning ? (
                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                      ) : (
                        <Info className="w-4 h-4 text-sky-400" />
                      )}
                    </div>

                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-sky-400">
                          {alert.containerId}
                        </span>
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-xs font-semibold text-white">
                          {alert.productType}
                        </span>
                        <span className="text-xs text-slate-400">·</span>
                        <span className="text-[11px] font-mono text-slate-500">
                          {alert.timestamp}
                        </span>
                        <span
                          className={`px-1.5 py-0.2 rounded text-[10px] font-bold uppercase ${
                            isCritical
                              ? 'bg-rose-500/20 text-rose-300'
                              : isWarning
                              ? 'bg-amber-500/20 text-amber-300'
                              : 'bg-sky-500/20 text-sky-300'
                          }`}
                        >
                          {alert.severity}
                        </span>
                      </div>

                      <p className="text-xs font-medium text-slate-200 mt-1.5">
                        {alert.message}
                      </p>

                      {/* Measured Reading vs Safe Threshold */}
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-mono bg-slate-950/70 p-2 rounded border border-slate-800/80">
                        <div>
                          <span className="text-slate-500">Reading: </span>
                          <strong className={isCritical ? 'text-rose-400' : 'text-amber-400'}>
                            {alert.reading}
                          </strong>
                        </div>
                        <div>
                          <span className="text-slate-500">Tolerance: </span>
                          <span className="text-slate-300">{alert.threshold}</span>
                        </div>
                      </div>

                      {/* Recommended Corrective Action */}
                      <div className="mt-2.5 text-xs text-slate-300 bg-slate-800/40 p-2.5 rounded-lg border border-slate-800">
                        <span className="font-bold text-sky-400">Action Plan: </span>
                        <span>{alert.recommendedAction}</span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <button
                      onClick={() => onAcknowledgeAlert(alert.id)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-colors ${
                        alert.acknowledged
                          ? 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                          : 'bg-sky-600 hover:bg-sky-500 text-white'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                      <span>{alert.acknowledged ? 'Acknowledged' : 'Acknowledge'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
