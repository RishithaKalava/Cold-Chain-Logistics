// app.js - Cold-Chain Logistics Tracker Frontend Controller
// Interacts with Flask REST API

let currentShipments = [];
let chartInstance = null;
let activeChartContainerId = "CONT-INS-4419";
let activeCustomsToken = null;
let tokenCountdownInterval = null;

document.addEventListener("DOMContentLoaded", () => {
  initNavigation();
  initEventListeners();
  loadDashboardData();
  initChart();

  // Auto-refresh every 4 seconds
  setInterval(() => {
    loadDashboardData(false);
  }, 4000);
});

// Navigation handling
function initNavigation() {
  const navButtons = document.querySelectorAll(".nav-item");
  navButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      navButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const tabId = btn.getAttribute("data-tab");
      document.querySelectorAll(".tab-pane").forEach(pane => pane.classList.remove("active"));
      const targetPane = document.getElementById(`tab-${tabId}`);
      if (targetPane) targetPane.classList.add("active");

      // Update breadcrumb
      const pageTitle = document.getElementById("page-title");
      if (pageTitle) pageTitle.textContent = btn.textContent.trim();

      // Trigger redraw of chart if entering chart tab
      if (tabId === "history" && chartInstance) {
        updateChartData(activeChartContainerId);
      }
    });
  });
}

function initEventListeners() {
  // Quick topbar buttons
  document.getElementById("btn-quick-tick")?.addEventListener("click", advanceTick);
  document.getElementById("btn-quick-excursion")?.addEventListener("click", () => triggerExcursion("CONT-INS-4419"));
  document.getElementById("btn-quick-tamper")?.addEventListener("click", () => triggerTamper("CONT-VAC-8021"));

  // Chart container select
  document.getElementById("chart-container-select")?.addEventListener("change", (e) => {
    activeChartContainerId = e.target.value;
    updateChartData(activeChartContainerId);
  });

  document.getElementById("btn-refresh-chart")?.addEventListener("click", () => {
    updateChartData(activeChartContainerId);
  });

  // Crypto container select
  document.getElementById("crypto-container-select")?.addEventListener("change", (e) => {
    updateCryptoInspector(e.target.value);
  });

  // Table search & filter
  document.getElementById("shipment-search-input")?.addEventListener("input", renderShipmentsTable);
  document.getElementById("filter-risk")?.addEventListener("change", renderShipmentsTable);
}

// Fetch dashboard state from Flask
async function loadDashboardData(renderFull = true) {
  try {
    const res = await fetch("/api/shipments");
    const data = await res.json();
    if (data.status === "success") {
      currentShipments = data.shipments;
      updateKpis();
      if (renderFull) {
        populateDropdowns();
        renderDashboardCards();
        renderShipmentsTable();
        updateCryptoInspector(document.getElementById("crypto-container-select")?.value || currentShipments[0]?.id);
      } else {
        renderDashboardCards();
        renderShipmentsTable();
      }
      if (chartInstance) {
        updateChartData(activeChartContainerId, false);
      }
    }

    // Also fetch alerts
    loadAlerts();
  } catch (err) {
    console.error("Failed to load shipments:", err);
  }
}

// Load Alerts
async function loadAlerts() {
  try {
    const res = await fetch("/api/alerts");
    const data = await res.json();
    if (data.status === "success") {
      renderAlerts(data.alerts);
    }
  } catch (err) {
    console.error("Failed to load alerts:", err);
  }
}

function updateKpis() {
  const total = currentShipments.length;
  const excursions = currentShipments.filter(c => c.current_temp < c.min_safe_temp || c.current_temp > c.max_safe_temp).length;
  const tampered = currentShipments.filter(c => c.seal_status === "tampered" || c.risk_level === "critical").length;
  const normal = currentShipments.filter(c => c.risk_level === "nominal").length;

  document.getElementById("kpi-total").textContent = total;
  document.getElementById("kpi-normal").textContent = normal;
  document.getElementById("kpi-excursions").textContent = excursions;
  document.getElementById("kpi-tampered").textContent = tampered;
}

function populateDropdowns() {
  const chartSelect = document.getElementById("chart-container-select");
  const cryptoSelect = document.getElementById("crypto-container-select");

  if (!chartSelect || chartSelect.options.length > 0) return;

  chartSelect.innerHTML = "";
  cryptoSelect.innerHTML = "";

  currentShipments.forEach(c => {
    const opt1 = document.createElement("option");
    opt1.value = c.id;
    opt1.textContent = `${c.id} - ${c.product}`;
    chartSelect.appendChild(opt1);

    const opt2 = document.createElement("option");
    opt2.value = c.id;
    opt2.textContent = `${c.id} - ${c.product}`;
    cryptoSelect.appendChild(opt2);
  });

  chartSelect.value = activeChartContainerId;
}

function renderDashboardCards() {
  const container = document.getElementById("dashboard-shipments-container");
  if (!container) return;

  container.innerHTML = currentShipments.map(c => {
    const isExcursion = c.current_temp < c.min_safe_temp || c.current_temp > c.max_safe_temp;
    const tempClass = isExcursion ? "excursion" : "safe";
    const statusClass = c.risk_level === "critical" ? "status-critical" : (c.risk_level === "warning" ? "status-warning" : "");
    const sealClass = c.seal_status === "intact" ? "safe" : "danger";

    return `
      <div class="shipment-card ${statusClass}">
        <div class="card-top">
          <span class="container-badge">${c.id}</span>
          <span class="status-pill ${c.risk_level === 'nominal' ? 'safe' : (c.risk_level === 'warning' ? 'warning' : 'danger')}">
            ${c.risk_level.toUpperCase()}
          </span>
        </div>
        <div class="product-name">${c.product}</div>

        <div class="temp-gauge-row">
          <div>
            <div class="temp-large ${tempClass}">${c.current_temp.toFixed(1)}°C</div>
            <div class="safe-range-label">Safe: ${c.min_safe_temp}°C to ${c.max_safe_temp}°C</div>
          </div>
          <span class="status-pill ${isExcursion ? 'danger' : 'safe'}">
            ${isExcursion ? 'EXCURSION' : 'NOMINAL'}
          </span>
        </div>

        <div class="meta-row">
          <span>Physical Seal:</span>
          <strong class="${c.seal_status === 'intact' ? 'text-emerald' : 'text-amber'}">${c.seal_status.toUpperCase()}</strong>
        </div>
        <div class="meta-row">
          <span>Humidity / Battery:</span>
          <strong>${c.humidity}% / ${c.battery}%</strong>
        </div>
        <div class="meta-row">
          <span>Route:</span>
          <strong class="font-mono">${c.location.origin.split(',')[0]} → ${c.location.destination.split(',')[0]}</strong>
        </div>

        <div class="card-actions">
          <button class="btn btn-sm btn-outline" onclick="openDetails('${c.id}')">Inspect</button>
          <button class="btn btn-sm btn-warning" onclick="triggerExcursion('${c.id}')">Excursion</button>
          <button class="btn btn-sm btn-success" onclick="recoverContainer('${c.id}')">Recover</button>
        </div>
      </div>
    `;
  }).join("");
}

function renderShipmentsTable() {
  const tbody = document.getElementById("shipments-table-body");
  if (!tbody) return;

  const searchQuery = (document.getElementById("shipment-search-input")?.value || "").toLowerCase();
  const riskFilter = document.getElementById("filter-risk")?.value || "all";

  const filtered = currentShipments.filter(c => {
    const matchesSearch = c.id.toLowerCase().includes(searchQuery) ||
                          c.product.toLowerCase().includes(searchQuery) ||
                          c.location.origin.toLowerCase().includes(searchQuery);
    const matchesRisk = riskFilter === "all" || c.risk_level === riskFilter;
    return matchesSearch && matchesRisk;
  });

  tbody.innerHTML = filtered.map(c => {
    const isExcursion = c.current_temp < c.min_safe_temp || c.current_temp > c.max_safe_temp;
    return `
      <tr>
        <td class="font-mono font-bold text-cyan">${c.id}</td>
        <td>
          <div style="font-weight:600;">${c.product}</div>
          <div style="font-size:11px;color:var(--text-dim);">${c.batch}</div>
        </td>
        <td class="font-mono font-bold ${isExcursion ? 'text-amber' : 'text-emerald'}">
          ${c.current_temp.toFixed(1)}°C
        </td>
        <td class="font-mono">${c.min_safe_temp}°C to ${c.max_safe_temp}°C</td>
        <td>${c.humidity}%</td>
        <td>${c.location.name}</td>
        <td>
          <span class="status-pill ${c.seal_status === 'intact' ? 'safe' : 'danger'}">
            ${c.seal_status.toUpperCase()}
          </span>
        </td>
        <td>
          <span class="status-pill ${c.risk_level === 'nominal' ? 'safe' : (c.risk_level === 'warning' ? 'warning' : 'danger')}">
            ${c.risk_level.toUpperCase()}
          </span>
        </td>
        <td>
          <button class="btn btn-sm btn-outline" onclick="openDetails('${c.id}')">Details</button>
        </td>
      </tr>
    `;
  }).join("");
}

function renderAlerts(alerts) {
  const badge = document.getElementById("sidebar-alert-badge");
  if (badge) badge.textContent = alerts.length;

  const container = document.getElementById("alerts-container");
  if (!container) return;

  if (alerts.length === 0) {
    container.innerHTML = `<div class="empty-state">No active incidents recorded. System nominal.</div>`;
    return;
  }

  container.innerHTML = alerts.map(a => `
    <div class="alert-row ${a.severity}">
      <div style="font-size:24px;">${a.severity === 'critical' ? '🚨' : (a.severity === 'warning' ? '⚠️' : 'ℹ️')}</div>
      <div style="flex:1;">
        <div class="alert-meta font-mono">${a.timestamp} · Container: ${a.container_id} (${a.product})</div>
        <div class="alert-msg">${a.message}</div>
        <div class="alert-rec"><strong>Recommended Mitigation:</strong> ${a.recommendation}</div>
      </div>
    </div>
  `).join("");
}

// Chart.js Setup
function initChart() {
  const ctx = document.getElementById("temperatureChart");
  if (!ctx) return;

  chartInstance = new Chart(ctx, {
    type: "line",
    data: {
      labels: [],
      datasets: [
        {
          label: "Current Temperature (°C)",
          data: [],
          borderColor: "#38BDF8",
          backgroundColor: "rgba(56, 189, 248, 0.1)",
          borderWidth: 2,
          fill: true,
          tension: 0.3,
          pointRadius: 4,
          pointBackgroundColor: "#38BDF8"
        },
        {
          label: "Max Permitted Limit",
          data: [],
          borderColor: "#EF4444",
          borderDash: [5, 5],
          borderWidth: 1.5,
          fill: false,
          pointRadius: 0
        },
        {
          label: "Min Permitted Limit",
          data: [],
          borderColor: "#F59E0B",
          borderDash: [5, 5],
          borderWidth: 1.5,
          fill: false,
          pointRadius: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: "#94A3B8" }
        }
      },
      scales: {
        x: {
          ticks: { color: "#64748B" },
          grid: { color: "rgba(51, 65, 85, 0.3)" }
        },
        y: {
          ticks: { color: "#64748B" },
          grid: { color: "rgba(51, 65, 85, 0.3)" }
        }
      }
    }
  });

  updateChartData(activeChartContainerId);
}

async function updateChartData(containerId, fetchRemote = true) {
  if (!chartInstance) return;

  const cont = currentShipments.find(c => c.id === containerId);
  if (!cont) return;

  document.getElementById("chart-product-name").textContent = cont.product;
  document.getElementById("chart-safe-range").textContent = `${cont.min_safe_temp}°C to ${cont.max_safe_temp}°C`;
  document.getElementById("chart-current-temp").textContent = `${cont.current_temp.toFixed(1)}°C`;

  const isExcursion = cont.current_temp < cont.min_safe_temp || cont.current_temp > cont.max_safe_temp;
  const statusEl = document.getElementById("chart-compliance-status");
  statusEl.textContent = isExcursion ? "EXCURSION DETECTED" : "COMPLIANT";
  statusEl.style.color = isExcursion ? "var(--status-danger)" : "var(--status-safe)";

  const labels = cont.history.map(h => h.time);
  const temps = cont.history.map(h => h.temp);
  const maxLimit = cont.history.map(() => cont.max_safe_temp);
  const minLimit = cont.history.map(() => cont.min_safe_temp);

  chartInstance.data.labels = labels;
  chartInstance.data.datasets[0].data = temps;
  chartInstance.data.datasets[1].data = maxLimit;
  chartInstance.data.datasets[2].data = minLimit;
  chartInstance.update();
}

// Cryptography Panel Inspector
function updateCryptoInspector(containerId) {
  const cont = currentShipments.find(c => c.id === containerId);
  if (!cont || !cont.security) return;

  const sec = cont.security;
  document.getElementById("crypto-plaintext").textContent = sec.payload_snapshot;
  document.getElementById("crypto-iv").textContent = sec.iv_hex;
  document.getElementById("crypto-ciphertext").textContent = sec.encrypted_data_hex;
  document.getElementById("crypto-tag").textContent = sec.tag_hex;
  document.getElementById("crypto-hmac").textContent = sec.hmac_signature;
}

async function verifyRecordIntegrity(simulateCorruption) {
  const containerId = document.getElementById("crypto-container-select")?.value || "CONT-VAC-8021";
  const resultBanner = document.getElementById("crypto-verification-result");
  resultBanner.className = "audit-result-banner neutral";
  resultBanner.textContent = "Executing cryptographic verification...";

  try {
    const res = await fetch("/api/security/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ container_id: containerId, simulate_corruption: simulateCorruption })
    });
    const data = await res.json();
    const audit = data.audit;

    if (audit.overall_integrity === "VALID") {
      resultBanner.className = "audit-result-banner valid";
      resultBanner.innerHTML = `
        ✅ VERIFICATION PASSED: HMAC-SHA256 signature authentic! AES-256-GCM authentication tag verified. No tampering detected.
      `;
    } else {
      resultBanner.className = "audit-result-banner corrupt";
      resultBanner.innerHTML = `
        🚨 INTEGRITY BREACH DETECTED! Computed HMAC does not match recorded signature. Details: ${audit.details}
      `;
    }
  } catch (err) {
    resultBanner.textContent = "Error executing cryptographic audit.";
  }
}

// Customs Access Portal
async function generateCustomsToken() {
  try {
    const res = await fetch("/api/customs/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ officer_id: "CUSTOMS-OFFICER-744", ttl_seconds: 60 })
    });
    const data = await res.json();
    if (data.status === "success") {
      activeCustomsToken = data.token_data.token;
      let remaining = data.token_data.expires_in_seconds;

      document.getElementById("token-status-display").textContent = "ACTIVE (Authorized)";
      document.getElementById("token-status-display").style.backgroundColor = "var(--status-safe)";
      document.getElementById("token-status-display").style.color = "white";

      document.getElementById("token-timer-box").style.display = "block";
      document.getElementById("token-string").textContent = activeCustomsToken;

      clearInterval(tokenCountdownInterval);
      tokenCountdownInterval = setInterval(() => {
        remaining--;
        document.getElementById("token-countdown").textContent = `${remaining}s`;
        if (remaining <= 0) {
          clearInterval(tokenCountdownInterval);
          activeCustomsToken = null;
          document.getElementById("token-status-display").textContent = "EXPIRED";
          document.getElementById("token-status-display").style.backgroundColor = "var(--status-danger)";
          fetchCustomsManifest();
        }
      }, 1000);

      fetchCustomsManifest();
    }
  } catch (err) {
    console.error("Token generation failed:", err);
  }
}

async function fetchCustomsManifest() {
  const container = document.getElementById("customs-manifest-container");
  if (!activeCustomsToken) {
    container.innerHTML = `
      <div class="empty-state" style="color:var(--status-danger);">
        ⛔ Customs token expired or unauthorized. Manifest access revoked by security gateway.
      </div>
    `;
    return;
  }

  try {
    const res = await fetch(`/api/customs/summary?token=${activeCustomsToken}`);
    const data = await res.json();

    if (data.status !== "success") {
      container.innerHTML = `<div class="empty-state text-amber">${data.message}</div>`;
      return;
    }

    const items = data.data.summary;
    container.innerHTML = `
      <table class="data-table">
        <thead>
          <tr>
            <th>Container ID</th>
            <th>Category</th>
            <th>Origin Port</th>
            <th>Destination Port</th>
            <th>Temp Check</th>
            <th>Seal Intact</th>
            <th>Clearance Action</th>
          </tr>
        </thead>
        <tbody>
          ${items.map(item => `
            <tr>
              <td class="font-mono font-bold text-cyan">${item.container_id}</td>
              <td>${item.category.toUpperCase()}</td>
              <td>${item.origin}</td>
              <td>${item.destination}</td>
              <td class="${item.temp_safe ? 'text-emerald' : 'text-amber'} font-bold">
                ${item.current_temp}°C (${item.temp_safe ? 'OK' : 'EXCURSION'})
              </td>
              <td>
                <span class="status-pill ${item.seal_intact ? 'safe' : 'danger'}">
                  ${item.seal_intact ? 'INTACT' : 'TAMPERED'}
                </span>
              </td>
              <td>
                <strong style="color: ${item.clearance_recommendation === 'APPROVED' ? 'var(--status-safe)' : 'var(--status-danger)'}">
                  ${item.clearance_recommendation}
                </strong>
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    `;
  } catch (err) {
    container.innerHTML = `<div class="empty-state">Failed to retrieve customs manifest.</div>`;
  }
}

// Simulation Actions
async function advanceTick() {
  await fetch("/api/simulate/tick", { method: "POST" });
  loadDashboardData(false);
}

async function triggerExcursion(containerId, delta = 8.5) {
  await fetch("/api/simulate/excursion", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ container_id: containerId, delta: delta })
  });
  loadDashboardData(false);
}

async function triggerTamper(containerId) {
  await fetch("/api/simulate/tampering", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ container_id: containerId })
  });
  loadDashboardData(false);
}

async function recoverContainer(containerId) {
  await fetch("/api/simulate/recover", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ container_id: containerId })
  });
  loadDashboardData(false);
}

async function recoverAll() {
  for (const c of currentShipments) {
    await recoverContainer(c.id);
  }
}

function clearAlerts() {
  // Visual clear in demo
  renderAlerts([]);
}

function openDetails(containerId) {
  const cont = currentShipments.find(c => c.id === containerId);
  if (!cont) return;

  document.getElementById("modal-container-id").textContent = `${cont.id} - Technical Details`;
  document.getElementById("modal-content").innerHTML = `
    <div style="display:flex;flex-direction:column;gap:16px;">
      <div><strong>Product:</strong> ${cont.product} (${cont.batch})</div>
      <div><strong>Current Sensor Temp:</strong> <span class="font-mono ${cont.current_temp < cont.min_safe_temp || cont.current_temp > cont.max_safe_temp ? 'text-amber' : 'text-emerald'} font-bold">${cont.current_temp}°C</span></div>
      <div><strong>Permitted Operational Range:</strong> ${cont.min_safe_temp}°C to ${cont.max_safe_temp}°C</div>
      <div><strong>Humidity:</strong> ${cont.humidity}% (Range: ${cont.min_humidity}% to ${cont.max_humidity}%)</div>
      <div><strong>Location:</strong> ${cont.location.name} (Progress: ${cont.location.progress}%)</div>
      <div><strong>Physical Seal:</strong> <span class="status-pill ${cont.seal_status === 'intact' ? 'safe' : 'danger'}">${cont.seal_status.toUpperCase()}</span></div>
      <div><strong>Battery Life:</strong> ${cont.battery}%</div>
      <div><strong>Carrier:</strong> TransGlobal LifeLogistics Dedicated Fleet</div>
      <div style="margin-top:12px;display:flex;gap:10px;">
        <button class="btn btn-warning btn-sm" onclick="triggerExcursion('${cont.id}')">Simulate Excursion</button>
        <button class="btn btn-danger btn-sm" onclick="triggerTamper('${cont.id}')">Simulate Seal Breach</button>
        <button class="btn btn-success btn-sm" onclick="recoverContainer('${cont.id}')">Cool / Recover</button>
      </div>
    </div>
  `;
  document.getElementById("shipment-modal").style.display = "flex";
}

function closeModal() {
  document.getElementById("shipment-modal").style.display = "none";
}
