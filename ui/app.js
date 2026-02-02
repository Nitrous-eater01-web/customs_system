// Canvas + rendering state
let gridLeft = null;
let gridMain = null;
let gridRight = null;
let gridContainer = null;

let gridLeftCtx = null;
let gridMainCtx = null;
let gridRightCtx = null;

let gridWidth = 0;
let gridHeight = 0;

// Data + virtualization
let allRows = []; // full dataset
let visibleRows = []; // rows currently visible in viewport
let rowHeight = 32;
let scrollX = 0;
let scrollY = 0;

// Columns
let columns = []; // full column definitions
let columnVisibility = {}; // visibility map


// Sorting
let sortColumn = null;
let sortDirection = 1;

// Grouping
let collapsedGroups = new Set();

// Selection


// Editing
let currentShipmentId = null;

// Mock data fallback
let mockShipments = []; // populate later

// DOM guards
function $(id) {
  return document.getElementById(id);
}

// Backend guard
async function safeFetch(url, options = {}) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.warn(`⚠️ Backend unavailable for ${url}:`, err.message);
    return null;
  }
}

// Grid canvas init
function initGridCanvases() {
  gridContainer = $("grid-container");
  gridLeft = $("grid-left");
  gridMain = $("grid-main");
  gridRight = $("grid-right");

  if (!gridContainer || !gridLeft || !gridMain || !gridRight) {
    console.error("❌ Grid canvases missing from DOM");
    return;
  }

  gridLeftCtx = gridLeft.getContext("2d");
  gridMainCtx = gridMain.getContext("2d");
  gridRightCtx = gridRight.getContext("2d");

  gridWidth = gridContainer.clientWidth;
  gridHeight = gridContainer.clientHeight;

  gridLeft.width = pinnedLeftWidth;
  gridLeft.height = gridHeight;

  gridMain.width = gridWidth;
  gridMain.height = gridHeight;

  gridRight.width = pinnedRightWidth;
  gridRight.height = gridHeight;
}

// --- PINNING LOGIC FOR QUICK ACCESS ---
function getPinnedIds() {
  try {
    return JSON.parse(localStorage.getItem("cc-pinned")) || [];
  } catch {
    return [];
  }
}

function setPinnedIds(ids) {
  localStorage.setItem("cc-pinned", JSON.stringify(ids));
}

function renderQuickAccess() {
  const quickAccess = document.getElementById("quick-access-list");
  if (!quickAccess) return;
  quickAccess.innerHTML = "";
  const pinned = getPinnedIds();
  pinned.forEach((id) => {
    // Support both .cc-nav-item and summary[data-pin-id]
    let navBtn = document.querySelector(`.cc-nav-item[data-pin-id='${id}']`);
    if (!navBtn) {
      navBtn = document.querySelector(`summary[data-pin-id='${id}']`);
    }
    if (navBtn) {
      const clone = navBtn.cloneNode(true);
      clone.classList.add("pinned");
      const pin = clone.querySelector("[data-pin-btn]");
      if (pin) pin.remove();
      quickAccess.appendChild(clone);
    }
  });
}

function updatePinIcons() {
  const pinned = getPinnedIds();
  // Support both .cc-nav-item and summary[data-pin-id]
  document
    .querySelectorAll(".cc-nav-item[data-pin-id], summary[data-pin-id]")
    .forEach((btn) => {
      const pin = btn.querySelector("[data-pin-btn]");
      if (!pin) return;
      const id = btn.getAttribute("data-pin-id");
      if (pinned.includes(id)) {
        pin.textContent = "📍";
        pin.classList.add("pinned");
        pin.title = "Unpin from Quick Access";
      } else {
        pin.textContent = "📌";
        pin.classList.remove("pinned");
        pin.title = "Pin to Quick Access";
      }
    });
}

function initPinning() {
  // Support both .cc-nav-item and summary[data-pin-id]
  document
    .querySelectorAll(
      ".cc-nav-item[data-pin-id] [data-pin-btn], summary[data-pin-id] [data-pin-btn]",
    )
    .forEach((pinBtn) => {
      pinBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const btn = pinBtn.closest(".cc-nav-item, summary");
        const id = btn.getAttribute("data-pin-id");
        let pinned = getPinnedIds();
        if (pinned.includes(id)) {
          pinned = pinned.filter((pid) => pid !== id);
        } else {
          pinned.push(id);
        }
        setPinnedIds(pinned);
        updatePinIcons();
        renderQuickAccess();
      });
    });
  updatePinIcons();
  renderQuickAccess();
}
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

// ADVANCED FILTER STATE
let advFilters = {
  origin: [],
  destination: [],
  mode: [],
  etdStart: null,
  etdEnd: null,
  etaStart: null,
  etaEnd: null,
  status: [],
};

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
  // Select both cc-nav-item and cc-nav-subitem for robust navigation
  const navItems = document.querySelectorAll(".cc-nav-item, .cc-nav-subitem");
  const panels = document.querySelectorAll(".cc-panel");

  navItems.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Debug: log which nav is clicked
      // console.log("Nav clicked:", btn.getAttribute("data-target"));
      navItems.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const targetId = btn.getAttribute("data-target");
      let found = false;
      panels.forEach((p) => {
        if (p.id === targetId) {
          p.classList.add("active");
          found = true;
        } else {
          p.classList.remove("active");
        }
      });
      // Debug: log if panel was found
      // if (!found) console.warn("No panel found for:", targetId);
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
      openShipmentDetail(s.id);
      addRecentItem(s.id);
      openTimelineDrawer(s.id);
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


// ------------------------------------------------------
// SHIPMENT SEARCH PANEL (FULL UPGRADED VERSION)
// ------------------------------------------------------
async function initShipmentSearchPanel() {
  const tableBody = document
    .getElementById("shipment-search-table")
    ?.querySelector("tbody");

  const searchInput = document.getElementById("shipment-search-input");
  const clearBtn = document.getElementById("shipment-search-clear");

  const filterBranch = document.getElementById("filter-branch");
  const filterDept = document.getElementById("filter-department");
  const filterInvoice = document.getElementById("filter-invoice");

  if (!tableBody) return;

  // -----------------------------
  // Helper: Fetch from backend
  // -----------------------------
  async function fetchFilteredShipments() {
    const query = searchInput.value.trim();
    const branch = filterBranch.value;
    const dept = filterDept.value;
    const invoice = filterInvoice.value;

    const params = new URLSearchParams({
      query,
      branch,
      dept,
      invoice,
      origin: advFilters.origin.join(","),
      destination: advFilters.destination.join(","),
      mode: advFilters.mode.join(","),
      etdStart: advFilters.etdStart || "",
      etdEnd: advFilters.etdEnd || "",
      etaStart: advFilters.etaStart || "",
      etaEnd: advFilters.etaEnd || "",
      status: advFilters.status.join(","),
    });

    try {
      const res = await fetch(`/api/shipments/search?${params.toString()}`);

      if (!res.ok) throw new Error("Backend search failed");

      const data = await res.json();
      // Apply saved view
      rows = applySavedView(
        rows,
        document.getElementById("shipment-saved-views").value,
      );

      // Sort rows
      rows = sortRows(rows, sortColumn);

      // Apply grouping
      rows = applyGrouping(
        rows,
        document.getElementById("shipment-groupby").value,
      );

      // Render grouped rows
      renderGroupedRows(rows, tableBody);
    } catch (e) {
      console.warn("Using fallback mock shipments:", e.message);

      // Fallback: filter mockShipments locally
      let filtered = [...mockShipments];

      if (branch) filtered = filtered.filter((s) => s.branch === branch);
      if (dept) filtered = filtered.filter((s) => s.department === dept);
      if (invoice)
        filtered = filtered.filter((s) => s.invoiceStatus === invoice);

      // ADVANCED FILTERS
      // ORIGIN
      if (advFilters.origin.length > 0) {
        filtered = filtered.filter((r) => advFilters.origin.includes(r.origin));
      }
      // DESTINATION
      if (advFilters.destination.length > 0) {
        filtered = filtered.filter((r) =>
          advFilters.destination.includes(r.dest),
        );
      }
      // MODE
      if (advFilters.mode.length > 0) {
        filtered = filtered.filter((r) => advFilters.mode.includes(r.trans));
      }
      // ETD RANGE
      if (advFilters.etdStart) {
        filtered = filtered.filter((r) => r.etd >= advFilters.etdStart);
      }
      if (advFilters.etdEnd) {
        filtered = filtered.filter((r) => r.etd <= advFilters.etdEnd);
      }
      // ETA RANGE
      if (advFilters.etaStart) {
        filtered = filtered.filter((r) => r.eta >= advFilters.etaStart);
      }
      if (advFilters.etaEnd) {
        filtered = filtered.filter((r) => r.eta <= advFilters.etaEnd);
      }
      // STATUS
      if (advFilters.status.length > 0) {
        filtered = filtered.filter((r) => advFilters.status.includes(r.status));
      }

      if (query) {
        const q = query.toLowerCase();
        filtered = filtered.filter((s) =>
          Object.values(s).some((v) => String(v).toLowerCase().includes(q)),
        );
      }

      renderRows(filtered);
    }
  }

  // -----------------------------
  // Grouping + Saved Views
  // -----------------------------
  function applyGrouping(rows, groupBy) {
    if (!groupBy) return rows;

    const grouped = {};
    rows.forEach((r) => {
      const key = r[groupBy] || "Unknown";
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(r);
    });

    // Flatten into grouped sections
    const output = [];
    Object.keys(grouped).forEach((key) => {
      output.push({ __group: key }); // group header
      if (collapsedGroups.has(key)) return; // skip rows if group is collapsed
      output.push(...grouped[key]);
    });

    return output;
  }

  function applySavedView(rows, view) {
    if (!view) return rows;

    switch (view) {
      case "high-risk":
        return rows.filter((r) => r.risk === "High");
      case "deferred":
        return rows.filter((r) => r.invoiceStatus === "deferred");
      case "ocean-only":
        return rows.filter((r) => r.trans === "Ocean");
      case "air-only":
        return rows.filter((r) => r.trans === "Air");
      default:
        return rows;
    }
  }

  function renderGroupedRows(rows, tableBody) {
    tableBody.innerHTML = "";

    rows.forEach((r) => {
      if (r.__group) {
        const tr = document.createElement("tr");
        tr.classList.add("cc-group-row");
        tr.innerHTML = `<td colspan="16">▶ ${r.__group}</td>`;
        tr.dataset.group = r.__group;
        tableBody.appendChild(tr);
        return;
      }

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${r.id || ""}</td>
        <td>${r.consol || ""}</td>
        <td>${r.trans || ""}</td>
        <td>${r.cont || ""}</td>
        <td>${r.origin || ""}</td>
        <td>${r.dest || ""}</td>
        <td>${r.shipper || ""}</td>
        <td>${r.consignee || ""}</td>
        <td>${r.house || ""}</td>
        <td>${r.master || ""}</td>
        <td>${r.etd || ""}</td>
        <td>${r.eta || ""}</td>
        <td>${r.vessel || ""}</td>
        <td>${r.voyage || ""}</td>
        <td>${r.goods || ""}</td>
        <td>${r.weight || ""}</td>
      `;
      tableBody.appendChild(tr);
    });
  }

  // -----------------------------
  // Event Listeners
  // -----------------------------
  searchInput.addEventListener("input", () => {
    fetchFilteredShipments();
  });

  filterBranch.addEventListener("change", fetchFilteredShipments);
  filterDept.addEventListener("change", fetchFilteredShipments);
  filterInvoice.addEventListener("change", fetchFilteredShipments);

  clearBtn.addEventListener("click", () => {
    searchInput.value = "";
    filterBranch.value = "";
    filterDept.value = "";
    filterInvoice.value = "";
    fetchFilteredShipments();
  });

  document
    .getElementById("shipment-groupby")
    .addEventListener("change", fetchFilteredShipments);

  document
    .getElementById("shipment-saved-views")
    .addEventListener("change", fetchFilteredShipments);

  document
    .getElementById("shipment-save-view")
    .addEventListener("click", () => {
      const name = prompt("Name this view:");
      if (name) saveCurrentView(name);
    });

  // -----------------------------
  // Initial load
  // -----------------------------
  fetchFilteredShipments();
}

function addRecentItem(shipmentId) {
  let items = JSON.parse(localStorage.getItem("recent-shipments") || "[]");

  // Remove if exists
  items = items.filter((i) => i !== shipmentId);

  // Add to top
  items.unshift(shipmentId);

  // Limit to 20
  items = items.slice(0, 20);

  localStorage.setItem("recent-shipments", JSON.stringify(items));
  renderRecentItems();
}

function renderRecentItems() {
  const list = document.getElementById("recent-items-list");
  if (!list) return;

  const items = JSON.parse(localStorage.getItem("recent-shipments") || "[]");

  list.innerHTML = items.map((id) => `<li data-id="${id}">${id}</li>`).join("");

  list.querySelectorAll("li").forEach((li) => {
    li.addEventListener("click", () => {
      openShipmentDetail(li.dataset.id);
    });
  });
}

function saveCurrentView(name) {
  const view = {
    groupBy: document.getElementById("shipment-groupby").value,
    savedView: document.getElementById("shipment-saved-views").value,
    filters: {
      branch: document.getElementById("filter-branch").value,
      dept: document.getElementById("filter-department").value,
      invoice: document.getElementById("filter-invoice").value,
      query: document.getElementById("shipment-search-input").value,
    },
  };

  let saved = JSON.parse(localStorage.getItem("shipment-views") || "{}");
  saved[name] = view;

  localStorage.setItem("shipment-views", JSON.stringify(saved));
}

function loadSavedView(name) {
  const saved = JSON.parse(localStorage.getItem("shipment-views") || "{}")[
    name
  ];
  if (!saved) return;

  document.getElementById("shipment-groupby").value = saved.groupBy;
  document.getElementById("shipment-saved-views").value = saved.savedView;

  document.getElementById("filter-branch").value = saved.filters.branch;
  document.getElementById("filter-department").value = saved.filters.dept;
  document.getElementById("filter-invoice").value = saved.filters.invoice;
  document.getElementById("shipment-search-input").value = saved.filters.query;

  fetchFilteredShipments();
}

function openShipmentDetail(id) {
  currentShipmentId = id;
  const drawer = document.getElementById("shipment-detail-drawer");
  const title = document.getElementById("drawer-title");
  const content = document.getElementById("drawer-content");

  title.textContent = `Shipment ${id}`;

  // Fetch detail
  fetch(`/api/shipments/detail?id=${id}`)
    .then((res) => res.json())
    .then((data) => {
      content.innerHTML = `
        <p><strong>Origin:</strong> ${data.origin}</p>
        <p><strong>Destination:</strong> ${data.dest}</p>
        <p><strong>Shipper:</strong> ${data.shipper}</p>
        <p><strong>Consignee:</strong> ${data.consignee}</p>
        <p><strong>ETD:</strong> ${data.etd}</p>
        <p><strong>ETA:</strong> ${data.eta}</p>
        <p><strong>Goods:</strong> ${data.goods}</p>
        <p><strong>Weight:</strong> ${data.weight}</p>
      `;
    });
  drawer.classList.remove("hidden");
}

// Timeline button event
const timelineBtn = document.getElementById("open-timeline-btn");
if (timelineBtn) {
  timelineBtn.addEventListener("click", () => {
    if (currentShipmentId) openTimelineDrawer(currentShipmentId);
  });
}

function openTimelineDrawer(id) {
  const drawer = document.getElementById("timeline-drawer");
  const title = document.getElementById("drawer-title");
  const content = document.getElementById("drawer-content");

  title.textContent = `Shipment ${id}`;

  // Fetch detail
  fetch(`/api/shipments/detail?id=${id}`)
    .then((res) => res.json())
    .then((data) => {
      content.innerHTML = `
        <p><strong>Origin:</strong> ${data.origin}</p>
        <p><strong>Destination:</strong> ${data.dest}</p>
        <p><strong>Shipper:</strong> ${data.shipper}</p>
        <p><strong>Consignee:</strong> ${data.consignee}</p>
        <p><strong>ETD:</strong> ${data.etd}</p>
        <p><strong>ETA:</strong> ${data.eta}</p>
        <p><strong>Goods:</strong> ${data.goods}</p>
        <p><strong>Weight:</strong> ${data.weight}</p>
      `;
    });

  drawer.classList.remove("hidden");
}

// Shipment Detail Drawer Close
document.getElementById("drawer-close")?.addEventListener("click", () => {
  document.getElementById("shipment-detail-drawer")?.classList.add("hidden");
});

// Grouping + Saved Views
document
  .getElementById("shipment-groupby")
  ?.addEventListener("change", fetchFilteredShipments);
document
  .getElementById("shipment-saved-views")
  ?.addEventListener("change", fetchFilteredShipments);
document.getElementById("shipment-save-view")?.addEventListener("click", () => {
  const name = prompt("Name this view:");
  if (name) saveCurrentView(name);
});

// Shipment Search Input
document
  .getElementById("shipment-search-input")
  ?.addEventListener("input", () => {
    fetchFilteredShipments();
  });

// Timeline Drawer Close
document.getElementById("timeline-close")?.addEventListener("click", () => {
  document.getElementById("timeline-drawer")?.classList.add("hidden");
});

// Column Chooser
document.getElementById("column-chooser-btn")?.addEventListener("click", () => {
  renderColumnChooserList();
  document.getElementById("column-chooser-modal")?.classList.remove("hidden");
});
document
  .getElementById("column-chooser-close")
  ?.addEventListener("click", () => {
    document.getElementById("column-chooser-modal")?.classList.add("hidden");
  });
document
  .getElementById("column-chooser-reset")
  ?.addEventListener("click", () => {
    columns.forEach((col) => {
      columnVisibility[col.key] = true;
    });
    saveColumnVisibility();
    computePinnedWidths();
    renderGrid();
    renderColumnChooserList();
  });

// Advanced Filter Clear
document
  .getElementById("advanced-filter-clear")
  ?.addEventListener("click", () => {
    advFilters = {
      origin: [],
      destination: [],
      mode: [],
      etdStart: null,
      etdEnd: null,
      etaStart: null,
      etaEnd: null,
      status: [],
    };
    document
      .querySelectorAll(".multi-select")
      .forEach((sel) => (sel.value = []));
    document
      .querySelectorAll(".status-chip")
      .forEach((c) => c.classList.remove("active"));
    document
      .querySelectorAll("input[type=date]")
      .forEach((d) => (d.value = ""));
    fetchFilteredShipments();
  });

// Detail Drawer Tabs
document.querySelectorAll(".detail-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document
      .querySelectorAll(".detail-tab")
      .forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const tabName = tab.dataset.tab;
    loadDetailTab(tabName);
  });
});

// BOOTSTRAP
function initCreateShipmentModal() {
  const modal = document.getElementById("create-shipment-modal");
  const openBtn = document.querySelector(
    ".cc-shipment-actions button:nth-child(3)",
  );
  const cancelBtn = document.getElementById("create-shipment-cancel");
  const submitBtn = document.getElementById("create-shipment-submit");

  if (!modal || !openBtn || !cancelBtn || !submitBtn) return;

  openBtn.addEventListener("click", () => modal.classList.remove("hidden"));
  cancelBtn.addEventListener("click", () => modal.classList.add("hidden"));

  submitBtn.addEventListener("click", async () => {
    const id = document.getElementById("new-shipment-id").value.trim();
    const origin = document.getElementById("new-origin").value.trim();
    const dest = document.getElementById("new-destination").value.trim();
    const shipper = document.getElementById("new-shipper").value.trim();
    const consignee = document.getElementById("new-consignee").value.trim();

    const payload = { id, origin, dest, shipper, consignee };

    try {
      const res = await fetch("/api/shipments/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        console.log("Shipment created:", payload);
        modal.classList.add("hidden");
        // Refresh table
        initShipmentSearchPanel();
      } else {
        console.error("Failed to create shipment");
      }
    } catch (e) {
      console.error("Error creating shipment:", e.message);
    }
  });
}

// ------------------------------------------------------
// INLINE EDITING MODULE (Hybrid Canvas Grid)
// ------------------------------------------------------

let editOverlay = null;
let editActive = false;
let editRow = null;
let editCol = null;
let editOriginalValue = "";

function initInlineEditing() {
  editOverlay = document.getElementById("grid-edit-overlay");

  editOverlay.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      commitEdit();
    } else if (e.key === "Escape") {
      cancelEdit();
    }
  });

  editOverlay.addEventListener("blur", () => {
    if (editActive) commitEdit();
  });
}

function startEdit(rowIndex, colIndex, cellRect, currentValue) {
  editActive = true;
  editRow = rowIndex;
  editCol = colIndex;
  editOriginalValue = currentValue;

  editOverlay.value = currentValue;
  editOverlay.classList.remove("hidden");

  editOverlay.style.left = cellRect.x + "px";
  editOverlay.style.top = cellRect.y + "px";
  editOverlay.style.width = cellRect.width + "px";
  editOverlay.style.height = cellRect.height + "px";

  editOverlay.focus();
  editOverlay.select();
}

async function commitEdit() {
  const newValue = editOverlay.value.trim();

  editOverlay.classList.add("hidden");
  editActive = false;

  if (newValue === editOriginalValue) {
    redrawGrid();
    return;
  }

  // Update local data
  const row = visibleRows[editRow];
  const colKey = columns[editCol].key;
  row[colKey] = newValue;

  // Highlight edited row
  row.__edited = true;

  // Sync with backend
  try {
    await fetch("/api/shipments/update-field", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: row.id,
        field: colKey,
        value: newValue,
      }),
    });
  } catch (e) {
    console.error("Failed to update backend:", e.message);
  }

  redrawGrid();
}

function cancelEdit() {
  editOverlay.classList.add("hidden");
  editActive = false;
  redrawGrid();
}

// Canvas grid double-click handler for inline editing
const canvas = document.getElementById("your-canvas-id"); // Replace with actual canvas ID
if (canvas) {
  canvas.addEventListener("click", (e) => {
    const hit = gridHitTest(e.offsetX, e.offsetY);
    if (!hit) return;

    const { rowIndex, colIndex } = hit;
    const col = columns[colIndex];
    const row = visibleRows[rowIndex];

    // Header row (rowIndex === -1 or your header logic)
    if (rowIndex === -1 && col.key === "__select") {
      toggleSelectAll();
      return;
    }

    if (col.key === "__select") {
      if (selectedRows.has(row.id)) {
        selectedRows.delete(row.id);
      } else {
        selectedRows.add(row.id);
      }

      updateBulkToolbar();
      redrawGrid();
      return;
    }
  });

  canvas.addEventListener("dblclick", (e) => {
    const hit = gridHitTest(e.offsetX, e.offsetY);
    if (!hit) return;

    const { rowIndex, colIndex, cellRect } = hit;

    const row = visibleRows[rowIndex];
    const col = columns[colIndex];
    const value = row[col.key] || "";

    startEdit(rowIndex, colIndex, cellRect, value);
  });
}

function gridHitTest(x, y) {
  const { left, main, right } = splitColumns();

  // Determine row
  const rowIndex = Math.floor((y + scrollY) / rowHeight);
  if (rowIndex < 0 || rowIndex >= visibleRows.length) return null;

  // LEFT PINNED
  let offset = 0;
  for (let i = 0; i < left.length; i++) {
    const w = left[i].width;
    if (x >= offset && x <= offset + w) {
      return {
        rowIndex,
        colIndex: i,
        colGroup: "left",
        cellRect: {
          x: offset,
          y: rowIndex * rowHeight - scrollY,
          width: w,
          height: rowHeight,
        },
      };
    }
    offset += w;
  }

  // MAIN
  offset = pinnedLeftWidth - scrollX;
  for (let i = 0; i < main.length; i++) {
    const w = main[i].width;
    if (x >= offset && x <= offset + w) {
      return {
        rowIndex,
        colIndex: i,
        colGroup: "main",
        cellRect: {
          x: offset,
          y: rowIndex * rowHeight - scrollY,
          width: w,
          height: rowHeight,
        },
      };
    }
    offset += w;
  }

  // RIGHT PINNED
  offset = gridWidth - pinnedRightWidth;
  for (let i = 0; i < right.length; i++) {
    const w = right[i].width;
    if (x >= offset && x <= offset + w) {
      return {
        rowIndex,
        colIndex: i,
        colGroup: "right",
        cellRect: {
          x: offset,
          y: rowIndex * rowHeight - scrollY,
          width: w,
          height: rowHeight,
        },
      };
    }
    offset += w;
  }

  return null;
}

// ------------------------------------------------------
// BULK SELECTION STATE
// ------------------------------------------------------
let selectedRows = new Set();
let selectAllActive = false;

function splitColumns() {
  const left = [];
  const main = [];
  const right = [];

  columns.forEach((col) => {
    if (!columnVisibility[col.key]) return;

    if (col.pinned === "left") left.push(col);
    else if (col.pinned === "right") right.push(col);
    else main.push(col);
  });

  return { left, main, right };
}


// These are initialized in initGridCanvases()
// let gridLeft, gridMain, gridRight, gridLeftCtx, gridMainCtx, gridRightCtx;

function renderGrid() {
  const { left, main, right } = splitColumns();

  renderLayer(gridLeftCtx, left, 0);
  renderLayer(gridMainCtx, main, pinnedLeftWidth - scrollX);
  renderLayer(gridRightCtx, right, gridWidth - pinnedRightWidth);
}



function computePinnedWidths() {
  pinnedLeftWidth = columns
    .filter((c) => c.pinned === "left")
    .reduce((sum, c) => sum + c.width, 0);

  pinnedRightWidth = columns
    .filter((c) => c.pinned === "right")
    .reduce((sum, c) => sum + c.width, 0);
}

// Call during initialization
computePinnedWidths();

gridContainer.addEventListener("wheel", (e) => {

let scrollY = 0;
const gridContainer = document.getElementById("grid-container");
if (gridContainer) {
  gridContainer.addEventListener("wheel", (e) => {
    if (e.shiftKey) {
      scrollX += e.deltaY;
      if (scrollX < 0) scrollX = 0;
      renderGrid();
    } else {
      scrollY += e.deltaY;
      if (scrollY < 0) scrollY = 0;
      renderGrid();
    }
  });
}

// ------------------------------------------------------
// COLUMN CHOOSER MODULE
// ------------------------------------------------------

function initColumnChooser() {
  const modal = document.getElementById("column-chooser-modal");
  const list = document.getElementById("column-chooser-list");

  // Open modal
  document
    .getElementById("column-chooser-btn")
    .addEventListener("click", () => {
      renderColumnChooserList();
      modal.classList.remove("hidden");
    });

  // Close modal
  document
    .getElementById("column-chooser-close")
    .addEventListener("click", () => {
      modal.classList.add("hidden");
    });

  // Reset to defaults
  document
    .getElementById("column-chooser-reset")
    .addEventListener("click", () => {
      columns.forEach((col) => {
        columnVisibility[col.key] = true;
      });
      saveColumnVisibility();
      computePinnedWidths();
      renderGrid();
      renderColumnChooserList();
    });

  // Load saved visibility
  loadColumnVisibility();
}

function renderColumnChooserList() {
  const list = document.getElementById("column-chooser-list");
  list.innerHTML = "";

  columns.forEach((col) => {
    const row = document.createElement("label");

    row.innerHTML = `
      <input type="checkbox" data-key="${col.key}" ${columnVisibility[col.key] ? "checked" : ""}>
      ${col.name}
    `;

    row.querySelector("input").addEventListener("change", (e) => {
      const key = e.target.dataset.key;
      columnVisibility[key] = e.target.checked;

      saveColumnVisibility();
      computePinnedWidths();
      renderGrid();
    });

    list.appendChild(row);
  });
}

function saveColumnVisibility() {
  localStorage.setItem("column-visibility", JSON.stringify(columnVisibility));
}

function loadColumnVisibility() {
  const saved = localStorage.getItem("column-visibility");
  if (!saved) return;

  columnVisibility = JSON.parse(saved);
  computePinnedWidths();
  renderGrid();
}

function populateOriginDestinationFilters(rows) {
  const origins = new Set();
  const destinations = new Set();

  rows.forEach((r) => {
    if (r.origin) origins.add(r.origin);
    if (r.dest) destinations.add(r.dest);
  });

  const originSelect = document.getElementById("filter-origin");
  const destSelect = document.getElementById("filter-destination");

  originSelect.innerHTML = [...origins]
    .map((o) => `<option value="${o}">${o}</option>`)
    .join("");
  destSelect.innerHTML = [...destinations]
    .map((d) => `<option value="${d}">${d}</option>`)
    .join("");
}


