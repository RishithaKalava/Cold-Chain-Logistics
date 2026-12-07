import React, { useState } from 'react';
import { Container, TelemetryPoint } from '../types/coldchain';
import { Thermometer, Droplets, AlertTriangle, ShieldCheck, Info } from 'lucide-react';

interface TemperatureChartProps {
  containers: Container[];
  selectedContainerId: string;
  onSelectContainerId: (id: string) => void;
}

export const TemperatureChart: React.FC<TemperatureChartProps> = ({
  containers,
  selectedContainerId,
  onSelectContainerId,
}) => {
  const [showHumidity, setShowHumidity] = useState(false);

  const container =
    containers.find((c) => c.id === selectedContainerId) || containers[0];

  if (!container) return null;

  const history = container.history || [];
  const minSafe = container.minSafeTemp;
  const maxSafe = container.maxSafeTemp;

  // Calculate chart boundaries
  const allTemps = history.map((h) => h.temp);
  const minTempObserved = Math.min(...allTemps, minSafe - 2);
  const maxTempObserved = Math.max(...allTemps, maxSafe + 2);
  const tempRange = Math.max(1, maxTempObserved - minTempObserved);

  // SVG dimensions
  const svgWidth = 850;
  const svgHeight = 280;
  const padding = { top: 25, right: 30, bottom: 40, left: 55 };
  const graphWidth = svgWidth - padding.left - padding.right;
  const graphHeight = svgHeight - padding.top - padding.bottom;

  const getY = (temp: number) => {
    const norm = (temp - minTempObserved) / tempRange;
    return padding.top + graphHeight - norm * graphHeight;
  };

  const getX = (index: number) => {
    if (history.length <= 1) return padding.left;
    return padding.left + (index / (history.length - 1)) * graphWidth;
  };

  // Safe band coordinates
  const safeTopY = Math.max(padding.top, getY(maxSafe));
  const safeBottomY = Math.min(padding.top + graphHeight, getY(minSafe));
  const safeBandHeight = Math.max(2, safeBottomY - safeTopY);

  // Excursion points count
  const excursions = history.filter((h) => h.isExcursion);
  const isCurrentlyViolated =
    container.currentTemp < minSafe || container.currentTemp > maxSafe;

  // Mean Kinetic Temperature (MKT approximation)
  const mkt =
    allTemps.length > 0
      ? (allTemps.reduce((a, b) => a + b, 0) / allTemps.length).toFixed(1)
      : '0.0';

  // Construct points path
  const linePoints = history
    .map((h, i) => `${getX(i).toFixed(1)},${getY(h.temp).toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-6">
      {/* Container Selector Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
            {containers.map((c) => {
              const isViolated = c.currentTemp < c.minSafeTemp || c.currentTemp > c.maxSafeTemp;
              const isSelected = c.id === container.id;

              return (
                <button
                  key={c.id}
                  onClick={() => onSelectContainerId(c.id)}
                  className={`px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-2 border ${
                    isSelected
                      ? 'bg-sky-500/10 border-sky-500/50 text-white shadow-xs'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                  }`}
                >
                  <span className="font-mono">{c.id}</span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isViolated ? 'bg-rose-500' : 'bg-emerald-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setShowHumidity(!showHumidity)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 ${
                showHumidity
                  ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
            >
              <Droplets className="w-3.5 h-3.5" />
              <span>{showHumidity ? 'Hide Humidity' : 'Show Humidity'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metric Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
          <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Product Category</span>
          <span className="text-xs font-semibold text-white mt-0.5 block truncate">
            {container.productType}
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
          <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Permitted Range</span>
          <span className="text-xs font-mono font-bold text-sky-400 mt-0.5 block">
            {minSafe}°C to {maxSafe}°C
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
          <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Current Reading</span>
          <span
            className={`text-xs font-mono font-bold mt-0.5 block ${
              isCurrentlyViolated ? 'text-rose-400' : 'text-emerald-400'
            }`}
          >
            {container.currentTemp > 0 ? `+${container.currentTemp.toFixed(1)}` : container.currentTemp.toFixed(1)}°C ({isCurrentlyViolated ? 'EXCURSION' : 'NOMINAL'})
          </span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-lg p-3">
          <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Mean Kinetic Temp (MKT)</span>
          <span className="text-xs font-mono font-bold text-slate-200 mt-0.5 block">
            {Number(mkt) > 0 ? `+${mkt}` : mkt}°C
          </span>
        </div>
      </div>

      {/* Interactive Chart Canvas Area */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Thermometer className="w-4 h-4 text-sky-400" />
              <span>Real-Time Temperature & GDP Tolerance Corridor</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Green shaded band indicates standard permitted storage boundary for {container.productType}.
            </p>
          </div>

          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-2 rounded-xs bg-emerald-500/20 border border-emerald-500/40" />
              <span className="text-slate-300">Safe Boundary</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 bg-sky-400" />
              <span className="text-slate-300">Measured Temp</span>
            </div>
          </div>
        </div>

        {/* Responsive SVG Chart */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[700px]">
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto">
              {/* Background Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padding.top + ratio * graphHeight;
                const tempVal = (maxTempObserved - ratio * tempRange).toFixed(1);
                return (
                  <g key={ratio}>
                    <line
                      x1={padding.left}
                      y1={y}
                      x2={svgWidth - padding.right}
                      y2={y}
                      stroke="#1E293B"
                      strokeDasharray="4 4"
                    />
                    <text
                      x={padding.left - 10}
                      y={y + 4}
                      fill="#64748B"
                      fontSize="10"
                      fontFamily="JetBrains Mono"
                      textAnchor="end"
                    >
                      {tempVal}°C
                    </text>
                  </g>
                );
              })}

              {/* Green Permitted Safe Corridor */}
              <rect
                x={padding.left}
                y={safeTopY}
                width={graphWidth}
                height={safeBandHeight}
                fill="rgba(16, 185, 129, 0.08)"
                stroke="rgba(16, 185, 129, 0.3)"
                strokeDasharray="3 3"
              />

              {/* Upper threshold line label */}
              <text
                x={svgWidth - padding.right - 5}
                y={safeTopY - 4}
                fill="#10B981"
                fontSize="9"
                fontFamily="JetBrains Mono"
                textAnchor="end"
              >
                Max Safe: {maxSafe}°C
              </text>

              {/* Lower threshold line label */}
              <text
                x={svgWidth - padding.right - 5}
                y={safeBottomY + 12}
                fill="#10B981"
                fontSize="9"
                fontFamily="JetBrains Mono"
                textAnchor="end"
              >
                Min Safe: {minSafe}°C
              </text>

              {/* Polyline: Temperature Readings */}
              {history.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="2.5"
                  points={linePoints}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Data points */}
              {history.map((pt, i) => {
                const cx = getX(i);
                const cy = getY(pt.temp);
                const isViolation = pt.isExcursion;

                return (
                  <g key={i}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isViolation ? 5 : 3.5}
                      fill={isViolation ? '#EF4444' : '#0284C7'}
                      stroke={isViolation ? '#FCA5A5' : '#38BDF8'}
                      strokeWidth={isViolation ? 2 : 1.5}
                    />
                    {/* Timestamp label on every 4th point */}
                    {i % 4 === 0 && (
                      <text
                        x={cx}
                        y={svgHeight - 12}
                        fill="#64748B"
                        fontSize="9"
                        fontFamily="JetBrains Mono"
                        textAnchor="middle"
                      >
                        {pt.timestamp}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Notice banner if excursion exists */}
        {isCurrentlyViolated && (
          <div className="mt-4 p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 flex items-start gap-3">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold text-rose-300">
                ACTIVE TEMPERATURE EXCURSION DETECTED:
              </span>{' '}
              <span className="text-slate-300">
                Container {container.id} current sensor reading is{' '}
                <strong className="text-white font-mono">{container.currentTemp.toFixed(1)}°C</strong>,
                violating permitted ceiling of {maxSafe}°C. Auto-alert dispatched to refrigeration telemetry control.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
