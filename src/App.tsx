import React, { useState, useEffect, useRef } from 'react';
import { Container, AlertEvent, TelemetryPoint } from './types/coldchain';
import { INITIAL_CONTAINERS, INITIAL_ALERTS, initializeContainerCrypto } from './services/simulationData';
import { computeHmacSha256 } from './services/cryptoService';
import { Navbar, NavTab } from './components/Navbar';
import { OverviewDashboard } from './components/OverviewDashboard';
import { ShipmentTracking } from './components/ShipmentTracking';
import { TemperatureChart } from './components/TemperatureChart';
import { AlertsIncidentLog } from './components/AlertsIncidentLog';
import { SecurityLab } from './components/SecurityLab';
import { CustomsPortal } from './components/CustomsPortal';
import { ProjectDocumentation } from './components/ProjectDocumentation';
import { ContainerModal } from './components/ContainerModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [containers, setContainers] = useState<Container[]>(INITIAL_CONTAINERS);
  const [alerts, setAlerts] = useState<AlertEvent[]>(INITIAL_ALERTS);
  const [selectedModalContainer, setSelectedModalContainer] = useState<Container | null>(null);
  const [chartContainerId, setChartContainerId] = useState<string>('CONT-INS-4419');
  const [isSimulating, setIsSimulating] = useState<boolean>(true);

  // Initialize genuine Web Crypto signatures on initial load
  useEffect(() => {
    initializeContainerCrypto(INITIAL_CONTAINERS).then((cryptoContainers) => {
      setContainers(cryptoContainers);
    });
  }, []);

  // Real-time Simulation Engine Tick (every 3.5s)
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      advanceSimulationTick();
    }, 3500);

    return () => clearInterval(interval);
  }, [isSimulating, containers]);

  const advanceSimulationTick = () => {
    const nowTimeStr = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    setContainers((prev) =>
      prev.map((c) => {
        // If not in critical excursion/tamper mode, simulate subtle drift
        let newTemp = c.currentTemp;
        if (c.riskLevel !== 'critical') {
          const jitter = (Math.random() - 0.48) * 0.15;
          newTemp = Number((c.currentTemp + jitter).toFixed(1));
        }

        const isExcursion = newTemp < c.minSafeTemp || newTemp > c.maxSafeTemp;
        let risk = c.riskLevel;
        if (c.sealStatus === 'tampered' || isExcursion) {
          risk = 'critical';
        } else {
          risk = 'nominal';
        }

        // Slight progress along route
        const progress = Math.min(100, c.location.progressPercent + 0.2);

        const newPoint: TelemetryPoint = {
          timestamp: nowTimeStr,
          temp: newTemp,
          humidity: c.humidity,
          battery: c.batteryLevel,
          isExcursion,
          sealIntact: c.sealStatus === 'intact',
          locationName: c.location.name,
        };

        const updatedHistory = [...c.history.slice(-24), newPoint];

        return {
          ...c,
          currentTemp: newTemp,
          riskLevel: risk,
          lastUpdated: nowTimeStr,
          location: {
            ...c.location,
            progressPercent: Number(progress.toFixed(1)),
          },
          history: updatedHistory,
        };
      })
    );
  };

  // Trigger Temperature Excursion Scenario
  const handleTriggerExcursion = (containerId: string, customDelta: number = 7.5) => {
    const nowStr = new Date().toLocaleTimeString();

    setContainers((prev) =>
      prev.map((c) => {
        if (c.id !== containerId) return c;

        const newTemp = Number((c.maxSafeTemp + customDelta).toFixed(1));
        const newPoint: TelemetryPoint = {
          timestamp: nowStr,
          temp: newTemp,
          humidity: c.humidity,
          battery: c.batteryLevel,
          isExcursion: true,
          sealIntact: c.sealStatus === 'intact',
          locationName: c.location.name,
        };

        return {
          ...c,
          currentTemp: newTemp,
          riskLevel: 'critical',
          lastUpdated: nowStr,
          history: [...c.history.slice(-24), newPoint],
        };
      })
    );

    const targetContainer = containers.find((c) => c.id === containerId);
    if (targetContainer) {
      const newAlert: AlertEvent = {
        id: `ALT-${Date.now().toString().slice(-5)}`,
        timestamp: nowStr,
        containerId: targetContainer.id,
        productType: targetContainer.productType,
        type: 'temp_high',
        severity: 'critical',
        reading: `${(targetContainer.maxSafeTemp + customDelta).toFixed(1)}°C`,
        threshold: `${targetContainer.minSafeTemp}°C to ${targetContainer.maxSafeTemp}°C`,
        message: `CRITICAL EXCURSION: Refrigeration compressor anomaly on ${targetContainer.id}. Temperature breached safe ceiling of ${targetContainer.maxSafeTemp}°C.`,
        recommendedAction: 'Inspect reefer compressor unit #2; activate dry-ice secondary cooling pack immediately.',
        acknowledged: false,
      };

      setAlerts((prev) => [newAlert, ...prev]);
    }
  };

  // Trigger Physical Seal Tampering Scenario
  const handleTriggerTamper = (containerId: string) => {
    const nowStr = new Date().toLocaleTimeString();

    setContainers((prev) =>
      prev.map((c) => {
        if (c.id !== containerId) return c;
        return {
          ...c,
          sealStatus: 'tampered',
          riskLevel: 'critical',
          lastUpdated: nowStr,
        };
      })
    );

    const targetContainer = containers.find((c) => c.id === containerId);
    if (targetContainer) {
      const newAlert: AlertEvent = {
        id: `ALT-${Date.now().toString().slice(-5)}`,
        timestamp: nowStr,
        containerId: targetContainer.id,
        productType: targetContainer.productType,
        type: 'seal_breach',
        severity: 'critical',
        reading: 'SMART SEAL BROKEN',
        threshold: 'PHYSICAL INTEGRITY REQUIRED',
        message: `SECURITY BREACH DETECTED: Container smart-seal latches severed on container ${targetContainer.id} while in transit.`,
        recommendedAction: 'Notify port customs enforcement; hold cargo in secure quarantine bay for physical chain-of-custody inspection.',
        acknowledged: false,
      };

      setAlerts((prev) => [newAlert, ...prev]);
    }
  };

  // Recover Container to Nominal State
  const handleRecoverContainer = (containerId: string) => {
    const nowStr = new Date().toLocaleTimeString();

    setContainers((prev) =>
      prev.map((c) => {
        if (c.id !== containerId) return c;

        const newPoint: TelemetryPoint = {
          timestamp: nowStr,
          temp: c.targetTemp,
          humidity: c.humidity,
          battery: c.batteryLevel,
          isExcursion: false,
          sealIntact: true,
          locationName: c.location.name,
        };

        return {
          ...c,
          currentTemp: c.targetTemp,
          sealStatus: 'intact',
          riskLevel: 'nominal',
          lastUpdated: nowStr,
          history: [...c.history.slice(-24), newPoint],
        };
      })
    );
  };

  // Recover All Containers
  const handleRecoverAll = () => {
    const nowStr = new Date().toLocaleTimeString();
    setContainers((prev) =>
      prev.map((c) => ({
        ...c,
        currentTemp: c.targetTemp,
        sealStatus: 'intact',
        riskLevel: 'nominal',
        lastUpdated: nowStr,
      }))
    );
  };

  const handleAcknowledgeAlert = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, acknowledged: !a.acknowledged } : a))
    );
  };

  const handleClearAcknowledged = () => {
    setAlerts((prev) => prev.filter((a) => !a.acknowledged));
  };

  const handleUpdateContainerSecurity = (containerId: string, updatedSecurity: any) => {
    setContainers((prev) =>
      prev.map((c) =>
        c.id === containerId ? { ...c, security: { ...c.security, ...updatedSecurity } } : c
      )
    );
  };

  const unacknowledgedAlertsCount = alerts.filter((a) => !a.acknowledged).length;

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-100 flex flex-col selection:bg-sky-500/30">
      {/* 3-Zone Top Bar Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        alertCount={unacknowledgedAlertsCount}
        isSimulating={isSimulating}
        onToggleSimulation={() => setIsSimulating(!isSimulating)}
      />

      {/* Main Viewport Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'overview' && (
          <OverviewDashboard
            containers={containers}
            onTriggerExcursion={handleTriggerExcursion}
            onTriggerTamper={handleTriggerTamper}
            onRecoverContainer={handleRecoverContainer}
            onRecoverAll={handleRecoverAll}
            onAdvanceTick={advanceSimulationTick}
            onSelectContainer={(c) => setSelectedModalContainer(c)}
            onNavigateToTab={(tab) => setActiveTab(tab)}
          />
        )}

        {activeTab === 'tracking' && (
          <ShipmentTracking
            containers={containers}
            onSelectContainer={(c) => setSelectedModalContainer(c)}
            onTriggerExcursion={handleTriggerExcursion}
            onTriggerTamper={handleTriggerTamper}
          />
        )}

        {activeTab === 'charts' && (
          <TemperatureChart
            containers={containers}
            selectedContainerId={chartContainerId}
            onSelectContainerId={setChartContainerId}
          />
        )}

        {activeTab === 'alerts' && (
          <AlertsIncidentLog
            alerts={alerts}
            onAcknowledgeAlert={handleAcknowledgeAlert}
            onClearAcknowledged={handleClearAcknowledged}
          />
        )}

        {activeTab === 'security' && (
          <SecurityLab
            containers={containers}
            onUpdateContainerSecurity={handleUpdateContainerSecurity}
          />
        )}

        {activeTab === 'customs' && <CustomsPortal containers={containers} />}

        {activeTab === 'project' && <ProjectDocumentation />}
      </main>

      {/* Detail Inspection Modal */}
      <ContainerModal
        container={selectedModalContainer}
        onClose={() => setSelectedModalContainer(null)}
        onTriggerExcursion={handleTriggerExcursion}
        onTriggerTamper={handleTriggerTamper}
        onRecoverContainer={handleRecoverContainer}
      />

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/60 py-6 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-300">CryoTrace Logistics Tracker</span>
            <span>·</span>
            <span>College Project Simulation</span>
            <span>·</span>
            <span className="text-sky-400 font-mono">Python 3.10+ & React</span>
          </div>

          <div className="flex items-center gap-4 text-slate-400">
            <span>Compliant with Good Distribution Practice (GDP)</span>
            <span>·</span>
            <a
              href="/cold_chain_logistics_tracker.zip"
              download="cold_chain_logistics_tracker.zip"
              className="text-sky-400 hover:text-sky-300 font-medium"
            >
              Download Python Source (.zip)
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
