import React, { useState, useEffect } from 'react';
import { Container, CustomsToken, CustomsSummaryItem } from '../types/coldchain';
import { 
  ShieldCheck, 
  Key, 
  Clock, 
  Lock, 
  Unlock, 
  CheckCircle2, 
  AlertTriangle, 
  FileCheck,
  RefreshCw
} from 'lucide-react';

interface CustomsPortalProps {
  containers: Container[];
}

export const CustomsPortal: React.FC<CustomsPortalProps> = ({ containers }) => {
  const [token, setToken] = useState<CustomsToken | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [officerName, setOfficerName] = useState<string>('Inspector K. Vance');
  const [portLocation, setPortLocation] = useState<string>('Port of Rotterdam (Border Inspection Post 04)');
  const [clearanceOverrides, setClearanceOverrides] = useState<Record<string, 'cleared' | 'quarantined'>>({});

  // Countdown timer effect
  useEffect(() => {
    if (!token) return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((token.expiresAt - Date.now()) / 1000));
      setTimeLeft(remaining);

      if (remaining <= 0) {
        setToken((prev) => (prev ? { ...prev, isValid: false } : null));
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [token]);

  const handleGenerateToken = (durationSec: number = 60) => {
    const randomHex = Array.from(window.crypto.getRandomValues(new Uint8Array(12)))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase();

    const now = Date.now();
    const newToken: CustomsToken = {
      token: `CUST-AUTH-${randomHex}`,
      officerName,
      badgeNumber: 'BIP-EU-8842',
      port: portLocation,
      issuedAt: now,
      expiresAt: now + durationSec * 1000,
      durationSeconds: durationSec,
      isValid: true,
    };

    setToken(newToken);
    setTimeLeft(durationSec);
  };

  const handleRevokeToken = () => {
    if (token) {
      setToken({ ...token, isValid: false, expiresAt: Date.now() });
      setTimeLeft(0);
    }
  };

  const handleClearShipment = (id: string, status: 'cleared' | 'quarantined') => {
    setClearanceOverrides((prev) => ({ ...prev, [id]: status }));
  };

  // Build sanitized customs summary items
  const customsItems: CustomsSummaryItem[] = containers.map((c) => {
    const isTempSafe = c.currentTemp >= c.minSafeTemp && c.currentTemp <= c.maxSafeTemp;
    const isSealIntact = c.sealStatus === 'intact';
    const override = clearanceOverrides[c.id];

    let status: 'pending' | 'cleared' | 'quarantined' = 'pending';
    if (override) {
      status = override;
    } else if (isTempSafe && isSealIntact) {
      status = 'cleared';
    } else {
      status = 'quarantined';
    }

    return {
      containerId: c.id,
      productType: c.productType,
      category: c.category,
      originPort: c.customs.originPort,
      destinationPort: c.customs.destinationPort,
      currentTemp: c.currentTemp,
      temperatureSafe: isTempSafe,
      sealIntact: isSealIntact,
      clearanceStatus: status,
      riskLevel: c.riskLevel,
      lastVerifiedTime: c.lastUpdated,
    };
  });

  const isTokenActive = token && token.isValid && timeLeft > 0;
  const progressPercent = token ? Math.max(0, (timeLeft / token.durationSeconds) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Officer Credential & Token Generator */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Key className="w-5 h-5 text-sky-400" />
              <span>Customs Border Inspection Gateway</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Provides regulatory customs officers with sanitized compliance manifests without revealing sensitive pharmaceutical formulas or internal keys.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isTokenActive ? (
              <>
                <button
                  onClick={() => handleGenerateToken(60)}
                  className="px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-xs"
                >
                  <Key className="w-3.5 h-3.5" />
                  <span>Generate Officer Token (60s)</span>
                </button>
                <button
                  onClick={() => handleGenerateToken(120)}
                  className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
                >
                  <span>Extended (120s)</span>
                </button>
              </>
            ) : (
              <button
                onClick={handleRevokeToken}
                className="px-3.5 py-2 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <span>Revoke Access Token</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Token Status Bar */}
        {token && (
          <div className="mt-5 pt-4 border-t border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Bearer Token:</span>
                <span className="text-xs font-mono font-bold text-sky-400 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 select-all">
                  {token.token}
                </span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                    isTokenActive
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                      : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                  }`}
                >
                  {isTokenActive ? 'AUTHORIZED' : 'EXPIRED (HTTP 403)'}
                </span>
              </div>
              <div className="text-[11px] text-slate-400">
                Officer: <strong className="text-slate-200">{token.officerName}</strong> ({token.badgeNumber}) · {token.port}
              </div>
            </div>

            {/* Countdown Badge & Progress Bar */}
            <div className="w-full md:w-64 space-y-1.5">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">Token Expiry:</span>
                <span className={timeLeft <= 10 ? 'text-rose-400 font-bold' : 'text-emerald-400 font-bold'}>
                  {timeLeft}s remaining
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-1000 ${
                    timeLeft <= 10 ? 'bg-rose-500' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Manifest Display Area */}
      {isTokenActive ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-xs">
          <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-emerald-400" />
                <span>Sanitized Customs Manifest Summary</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Authorized under Good Distribution Practice (GDP) Regulation 2026/EU.
              </p>
            </div>
            <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded font-medium">
              Session Encrypted & Authenticated
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/80 text-slate-400 font-semibold border-b border-slate-800 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Container ID</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Origin / Dest Port</th>
                  <th className="py-3 px-4">Temperature Check</th>
                  <th className="py-3 px-4">Physical Seal</th>
                  <th className="py-3 px-4">Clearance Status</th>
                  <th className="py-3 px-4 text-right">Officer Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {customsItems.map((item) => {
                  const isCleared = item.clearanceStatus === 'cleared';
                  const isQuarantined = item.clearanceStatus === 'quarantined';

                  return (
                    <tr key={item.containerId} className="hover:bg-slate-800/30">
                      <td className="py-3 px-4 font-mono font-bold text-sky-400 whitespace-nowrap">
                        {item.containerId}
                      </td>

                      <td className="py-3 px-4 font-medium uppercase text-slate-200">
                        {item.category}
                      </td>

                      <td className="py-3 px-4 text-slate-300">
                        <div>{item.originPort}</div>
                        <div className="text-[10px] text-slate-500">→ {item.destinationPort}</div>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`font-mono font-bold ${
                            item.temperatureSafe ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {item.currentTemp > 0 ? `+${item.currentTemp.toFixed(1)}` : item.currentTemp.toFixed(1)}°C
                        </span>{' '}
                        <span className="text-[10px] text-slate-400">
                          ({item.temperatureSafe ? 'Within Tolerance' : 'EXCURSION'})
                        </span>
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        {item.sealIntact ? (
                          <span className="text-emerald-400 flex items-center gap-1 font-semibold">
                            <Lock className="w-3 h-3" /> Intact
                          </span>
                        ) : (
                          <span className="text-rose-400 flex items-center gap-1 font-bold animate-pulse">
                            <Unlock className="w-3 h-3" /> TAMPERED
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                            isCleared
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                              : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {item.clearanceStatus}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleClearShipment(item.containerId, 'cleared')}
                            className="px-2 py-1 rounded text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 text-white transition-colors"
                          >
                            Pass
                          </button>
                          <button
                            onClick={() => handleClearShipment(item.containerId, 'quarantined')}
                            className="px-2 py-1 rounded text-[11px] font-semibold bg-rose-600 hover:bg-rose-500 text-white transition-colors"
                          >
                            Hold
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-12 text-center text-slate-500">
          <Lock className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <h4 className="text-sm font-bold text-slate-300">Customs Manifest Access Restricted</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
            Access to border inspection summaries requires an active, unexpired Customs Officer token. Click "Generate Officer Token" above to authenticate session.
          </p>
        </div>
      )}
    </div>
  );
};
