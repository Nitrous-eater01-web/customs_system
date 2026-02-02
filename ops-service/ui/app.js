// SIMPLE IN-MEMORY DATA MOCKS
const shipments = [
  {
    id: "AF1234",
    mode: "Air",
    status: "In Transit",
    origin: "LAX",
    destination: "FRA",
    etd: "2026-02-02",
    eta: "2026-02-05",
    weight: 12000,
    teu: 0,
    lcl: 0,
  },
  {
    id: "OC5678",
    mode: "Ocean FCL",
    status: "Departing",
    origin: "SHA",
    destination: "LON",
    etd: "2026-02-03",
    eta: "2026-02-20",
    weight: 0,
    teu: 2,
    lcl: 0,
  },
  {
    id: "LC9012",
    mode: "Ocean LCL",
    status: "Arriving",
    origin: "HKG",
    destination: "NYC",
    etd: "2026-01-25",
    eta: "2026-02-01",
    weight: 0,
    teu: 0,
    lcl: 18,
  },
];

function computeKpis(data) {
  const airfreight = data
    .filter((s) => s.mode === "Air")
    .reduce((sum, s) => sum + s.weight, 0);
  const fcl = data
    .filter((s) => s.mode === "Ocean FCL")
    .reduce((sum, s) => sum + s.teu, 0);
  const lcl = data
    .filter((s) => s.mode === "Ocean LCL")
    .reduce((sum, s) => sum + s.lcl, 0);

  return { airfreight, fcl, lcl };
}

// NAVIGATION BETWEEN PANELS
function initNav() {
  const navItems = document.querySelectorAll(".cc-nav-item");
  const panels = document.querySelectorAll(".cc-panel");

  navItems.forEach((btn) => {
    btn.addEventListener("click", () => {
      navItems.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const targetId = btn.getAttribute("data-target");
      panels.forEach((p) => {
        p.classList.toggle("active", p.id === targetId);
      });
    });
  });
}

// FILTER PILL LOGIC (JUST VISUAL + FUTURE HOOK)
function initFilters() {
  const pills = document.querySelectorAll(".cc-filter-pill");
  pills.forEach((pill) => {
    pill.addEventListener("click", () => {
      pills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      // Future: filter shipments + charts based on pill.dataset.filter
    });
  });
}

// SHIPMENT TABLE + ROW EXPANSION
function renderShipmentTable(data) {
  const tbody = document.querySelector("#shipment-table tbody");
  if (!tbody) return;
  tbody.innerHTML = "";

  data.forEach((s) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${s.id}</td>
      <td>${s.status}</td>
      <td>${s.origin}</td>
      <td>${s.destination}</td>
      <td>${s.etd}</td>
      <td>${s.eta}</td>
    `;
    tr.addEventListener("click", () => {
      document
        .querySelectorAll("#shipment-table tr")
        .forEach((row) => row.classList.remove("selected"));
      tr.classList.add("selected");
      renderShipmentDetail(s);
    });
    tbody.appendChild(tr);
  });
}

function renderShipmentDetail(shipment) {
  const detail = document.getElementById("shipment-detail");
  if (!detail) return;
  detail.innerHTML = `
    <div><strong>ID:</strong> ${shipment.id}</div>
    <div><strong>Mode:</strong> ${shipment.mode}</div>
    <div><strong>Status:</strong> ${shipment.status}</div>
    <div><strong>Origin:</strong> ${shipment.origin}</div>
    <div><strong>Destination:</strong> ${shipment.destination}</div>
    <div><strong>ETD:</strong> ${shipment.etd}</div>
    <div><strong>ETA:</strong> ${shipment.eta}</div>
  `;
}

// KPI + CHARTS
let airfreightChart, fclChart, lclChart;

function initKpisAndCharts(data) {
  const { airfreight, fcl, lcl } = computeKpis(data);

  const kpiAir = document.getElementById("kpi-airfreight");
  const kpiFcl = document.getElementById("kpi-fcl");
  const kpiLcl = document.getElementById("kpi-lcl");

  if (kpiAir) kpiAir.textContent = `${airfreight.toLocaleString()} kg`;
  if (kpiFcl) kpiFcl.textContent = `${fcl} TEU`;
  if (kpiLcl) kpiLcl.textContent = `${lcl} cbm`;

  // Simple placeholder deltas
  const kpiAirDelta = document.getElementById("kpi-airfreight-delta");
  const kpiFclDelta = document.getElementById("kpi-fcl-delta");
  const kpiLclDelta = document.getElementById("kpi-lcl-delta");
  if (kpiAirDelta) kpiAirDelta.textContent = "+4.2% vs last week";
  if (kpiFclDelta) kpiFclDelta.textContent = "+1.1% vs last week";
  if (kpiLclDelta) kpiLclDelta.textContent = "-0.8% vs last week";

  initCharts({ airfreight, fcl, lcl });
}

function initCharts({ airfreight, fcl, lcl }) {
  const barCtx = document.getElementById("airfreight-bar-chart");
  const lineCtx = document.getElementById("fcl-line-chart");
  const pieCtx = document.getElementById("lcl-pie-chart");

  if (barCtx) {
    airfreightChart = new Chart(barCtx, {
      type: "bar",
      data: {
        labels: ["This Week"],
        datasets: [
          {
            label: "Airfreight Weight (kg)",
            data: [airfreight],
            backgroundColor: "rgba(79, 140, 255, 0.7)",
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { grid: { color: "#22263a" } },
        },
      },
    });
  }

  if (lineCtx) {
    fclChart = new Chart(lineCtx, {
      type: "line",
      data: {
        labels: ["Last Week", "This Week"],
        datasets: [
          {
            label: "FCL TEU",
            data: [Math.max(0, fcl - 1), fcl],
            borderColor: "rgba(61, 214, 140, 0.9)",
            backgroundColor: "rgba(61, 214, 140, 0.2)",
            tension: 0.3,
            fill: true,
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { grid: { color: "#22263a" } },
        },
      },
    });
  }

  if (pieCtx) {
    lclChart = new Chart(pieCtx, {
      type: "pie",
      data: {
        labels: ["LCL Volumes"],
        datasets: [
          {
            data: [lcl],
            backgroundColor: ["rgba(255, 179, 71, 0.9)"],
          },
        ],
      },
      options: {
        plugins: { legend: { display: false } },
      },
    });
  }
}

// MAP (LEAFLET STUB)
function initMap() {
  const mapEl = document.getElementById("shipment-map");
  if (!mapEl || typeof L === "undefined") return;

  const map = L.map(mapEl).setView([20, 0], 2);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 6,
  }).addTo(map);

  shipments.forEach((s) => {
    // Simple fake coords by origin code hash
    const lat = (s.origin.charCodeAt(0) % 60) - 30;
    const lng = (s.destination.charCodeAt(0) % 120) - 60;
    const marker = L.marker([lat, lng]).addTo(map);
    marker.bindPopup(
      `<strong>${s.id}</strong><br>${s.origin} → ${s.destination}<br>ETA: ${s.eta}`,
    );
  });
}

// EXECUTIVE BRIEFING + AI RULES (PLACEHOLDER)
function initBriefing() {
  const el = document.getElementById("executive-briefing-content");
  if (!el) return;
  el.innerHTML = `
    <p><strong>Today’s Focus:</strong> Airfreight lanes LAX → FRA and SHA → LON are driving most of the uplift.</p>
    <p>Exceptions are concentrated in In-Transit shipments with ETAs inside the next 72 hours.</p>
  `;
}

function initAiRules() {
  const el = document.getElementById("ai-rules-content");
  if (!el) return;
  el.innerHTML = `
    <ul>
      <li>Flag shipments with ETA &lt; 48h and status ≠ "Arrived".</li>
      <li>Escalate any Airfreight shipment over 10,000 kg with ETA slip &gt; 24h.</li>
      <li>Highlight FCL lanes with 3+ consecutive delays in the last 14 days.</li>
    </ul>
  `;
}

// BOOTSTRAP
document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initFilters();
  renderShipmentTable(shipments);
  initKpisAndCharts(shipments);
  initMap();
  initBriefing();
  initAiRules();
});
