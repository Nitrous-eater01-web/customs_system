console.log("🔥 app.js is executing");
import {
    clearAgentStatusLog,
    startAgentStatusStream,
    stopAgentStatusStream,
} from "./modules/agents.js";
import { saveAIRules } from "./modules/ai_rules.js";
import * as backendOps from "./modules/backend_ops.js";
import { showToast } from "./modules/notifications.js";
import { initShipmentsTableClicks } from "./modules/shipments_table.js";

/* Temporary ES module to mount the Command Center shell for testing */
export function mountShell() {
  const main = document.querySelector("main.cc-main") || document.body;
  if (!document.querySelector(".cc-shell")) {
    const shell = document.createElement("div");
    shell.className = "cc-shell";
    shell.innerHTML = `
      <aside class="cc-sidebar">
        <nav>
          <ul class="cc-nav">
            <li class="cc-nav-item" data-panel="home-panel">Home</li>
            <li class="cc-nav-item" data-panel="shipments-panel">Shipments</li>
            <li class="cc-nav-item" data-panel="briefing-panel">Executive Briefing</li>
            <li class="cc-nav-item" data-panel="automation-panel">Automation</li>
          </ul>
        </nav>
      </aside>
      <section class="cc-content">
        <header class="cc-header"><h2>Command Center Shell (Temporary)</h2></header>
        <div class="cc-body">
          <p>This is a temporary test shell. Replace ui/app.js with the real bundle to restore full functionality.</p>
        </div>
      </section>
    `;
    main.insertBefore(shell, main.firstChild);
    // Basic click wiring for cc-card and nav items
    document.querySelectorAll(".cc-card, .cc-nav-item").forEach((el) => {
      el.addEventListener("click", (e) => {
        const panel = el.dataset.panel || el.getAttribute("data-panel");
        document
          .querySelectorAll(".cc-panel")
          .forEach((p) => p.classList.add("cc-panel--hidden"));
        const target = document.getElementById(panel);
        if (target) target.classList.remove("cc-panel--hidden");
      });
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  mountShell();
});

// ...existing code...
console.log("🔥 app.js is executing");
window.openShipmentDetails = function (shipmentId) {
  console.log("Loading shipment:", shipmentId);

  // Hide all panels
  document.querySelectorAll(".panel").forEach((p) => {
    p.style.display = "none";
  });

  // Show the shipment detail panel
  const detailPanel = document.getElementById("shipment-detail-panel");
  if (detailPanel) {
    detailPanel.style.display = "block";
  }

  // Load shipment data (stub for now)
  loadShipmentById(shipmentId);
};

function loadShipmentById(shipmentId) {
  console.log("Stub: loadShipmentById called for", shipmentId);

  const container = document.getElementById("shipment-detail-content");
  if (!container) return;

  // For now, just render mock content
  container.innerHTML = `
    <p><strong>Shipment ID:</strong> ${shipmentId}</p>
    <p><strong>Status:</strong> In Transit</p>
    <p><strong>Origin:</strong> Los Angeles</p>
    <p><strong>Destination:</strong> Chicago</p>
    <p><strong>ETA:</strong> 2026-02-01</p>
  `;
}
console.log("app.js loaded");
window.backendOps = backendOps;

import { submitAutomationRule } from "./modules/automation.js";
import { loadBriefingFromUI } from "./modules/briefing.js";
window.startAgentStatusStream = startAgentStatusStream;
window.testScheduleRule = testScheduleRule;
window.testLoadBriefing = testLoadBriefing;

window.currentShipmentId = null;

window.loadShipmentDetails = function (shipmentId) {
  window.currentShipmentId = shipmentId;

  const headerContainer = document.getElementById("shipment-header");
  if (headerContainer && typeof fetchShipmentHeader === "function") {
    fetchShipmentHeader(shipmentId).then((res) => {
      const headerData = res && res.data ? res.data : {};
      const status = (headerData.status || "").toLowerCase();
      if (status === "on time") {
        headerData.statusClass = "status-on-time";
        headerData.statusLabel = "On Time";
      } else if (status === "at risk") {
        headerData.statusClass = "status-at-risk";
        headerData.statusLabel = "At Risk";
      } else if (status === "delayed") {
        headerData.statusClass = "status-delayed";
        headerData.statusLabel = "Delayed";
      } else if (status === "in transit") {
        headerData.statusClass = "status-in-transit";
        headerData.statusLabel = "In Transit";
      } else {
        headerData.statusClass = "status-unknown";
        headerData.statusLabel = "Unknown";
      }
      renderUnifiedShipmentHeader(headerContainer, headerData);
      const actionsContainer = document.getElementById("shipment-actions");
      if (actionsContainer && typeof renderShipmentActions === "function") {
        renderShipmentActions(actionsContainer);
      }
    });
  }

  // Core panels
  if (typeof refreshDeepVisuals === "function") {
    refreshDeepVisuals();
  }
  if (typeof refreshShipmentMilestones === "function") {
    refreshShipmentMilestones(shipmentId);
  }
  if (typeof refreshShipmentDocuments === "function") {
    refreshShipmentDocuments(shipmentId);
  }
  if (typeof refreshShipmentExceptions === "function") {
    refreshShipmentExceptions(shipmentId);
  }
  if (typeof refreshShipmentFinancials === "function") {
    refreshShipmentFinancials(shipmentId);
  }
  if (typeof refreshShipmentNotes === "function") {
    refreshShipmentNotes(shipmentId);
  }

  // AI + Timeline
  if (typeof refreshShipmentAISummary === "function") {
    refreshShipmentAISummary(shipmentId);
  }
  if (typeof refreshShipmentEventTimeline === "function") {
    refreshShipmentEventTimeline(shipmentId);
  }

  // Predictive Risk
  if (typeof refreshShipmentRisk === "function") {
    refreshShipmentRisk(shipmentId);
  }
  if (typeof refreshShipmentAudit === "function") {
    refreshShipmentAudit(shipmentId);
  }
  if (typeof refreshShipmentActivity === "function") {
    refreshShipmentActivity(shipmentId);
  }
  if (typeof refreshShipmentHealth === "function") {
    refreshShipmentHealth(shipmentId);
  }
  if (typeof refreshShipmentSLA === "function") {
    refreshShipmentSLA(shipmentId);
  }

  window.refreshShipmentSLA = refreshShipmentSLA;
};

async function testScheduleRule() {
  const log = document.getElementById("automation-rule-log");
  log.textContent = "Scheduling test rule...\n";

  const rule = {
    name: "Auto-escalate SLA breaches",
    trigger: { type: "sla_breach", threshold_minutes: 30 },
    action: { type: "notify", channel: "email", to: "ops@example.com" },
  };

  const result = await scheduleAutomationRule(rule);
  log.textContent += JSON.stringify(result, null, 2);
}

async function testLoadBriefing() {
  const log = document.getElementById("executive-briefing-log");
  log.textContent = "Loading executive briefing...\n";

  const result = await loadExecutiveAIBriefing({
    horizon: "24h",
    focus: ["sla", "agents", "exceptions"],
  });

  log.textContent += JSON.stringify(result, null, 2);
}

import {
    authFetch,
    connectStream,
    formatShipmentId,
    handleGlobalSearch,
    loadReplay,
    loadStats,
    logout,
    openDashboard,
    renderGlobalSearchResults,
    runGlobalSearch,
    showPanel,
    toggleTheme,
} from "./modules/core.js";

import {
    loadShipmentWarehouse,
    renderWarehouseAI,
    renderWarehouseAudit,
    renderWarehouseDocuments,
    renderWarehouseInventory,
    renderWarehousePutaway,
    showWarehouseTab,
} from "./modules/warehouse/index.js";

import {
    loadShipmentDomestic,
    renderDomesticAI,
    renderDomesticAudit,
    renderDomesticDelivery,
    renderDomesticDetails,
    renderDomesticDocuments,
    renderDomesticPickup,
    renderDomesticRouting,
    showDomesticTab,
} from "./modules/domestic.js";

import {
    loadShipmentBrokerage,
    renderBrokerageAI,
    renderBrokerageAudit,
    renderBrokerageDetails,
    renderBrokerageDocuments,
    renderBrokerageDuties,
    renderBrokerageEntry,
    showBrokerageTab,
} from "./modules/brokerage.js";

import {
    loadShipmentOps,
    renderOpsAI,
    renderOpsAudit,
    renderOpsDocuments,
    renderOpsMetrics,
    renderOpsParties,
    renderOpsRouting,
} from "./modules/ops.js";

import {
    filterShipmentsBySla,
    loadSlaPanel,
    renderSlaPanel,
} from "./modules/sla.js";

import {
    createApiKey,
    downloadCsvReport,
    downloadJsonReport,
    initDashboard,
    loadAgentStatus,
    loadApiKeys,
    loadExecutiveBriefing,
    loadOpsSummary,
    loadPendingActions,
    loadShipments,
    processAction,
    runAgent,
    runAgentCommand,
    runAutomation,
    setupPanelInteractivity,
} from "./modules/dashboard.js";

import { replayShipment } from "./modules/agents.js";
import { revokeApiKey } from "./modules/api.js";

// Re-export globals for HTML event handlers
window.loadReplay = loadReplay;
window.loadStats = loadStats;
window.openDashboard = openDashboard;
window.formatShipmentId = formatShipmentId;
window.toggleTheme = toggleTheme;
window.logout = logout;
window.authFetch = authFetch;
window.connectStream = connectStream;
window.showPanel = showPanel;
window.handleGlobalSearch = handleGlobalSearch;
window.runGlobalSearch = runGlobalSearch;
window.renderGlobalSearchResults = renderGlobalSearchResults;
window.showWarehouseTab = showWarehouseTab;
window.loadShipmentWarehouse = loadShipmentWarehouse;
window.renderWarehousePutaway = renderWarehousePutaway;
window.renderWarehouseInventory = renderWarehouseInventory;
window.renderWarehouseDocuments = renderWarehouseDocuments;
window.renderWarehouseAudit = renderWarehouseAudit;
window.renderWarehouseAI = renderWarehouseAI;
window.showDomesticTab = showDomesticTab;
window.loadShipmentDomestic = loadShipmentDomestic;
window.renderDomesticDetails = renderDomesticDetails;
window.renderDomesticPickup = renderDomesticPickup;
window.renderDomesticDelivery = renderDomesticDelivery;
window.renderDomesticRouting = renderDomesticRouting;
window.renderDomesticDocuments = renderDomesticDocuments;
window.renderDomesticAudit = renderDomesticAudit;
window.renderDomesticAI = renderDomesticAI;
window.showBrokerageTab = showBrokerageTab;
window.loadShipmentBrokerage = loadShipmentBrokerage;
window.renderBrokerageDetails = renderBrokerageDetails;
window.renderBrokerageDocuments = renderBrokerageDocuments;
window.renderBrokerageEntry = renderBrokerageEntry;
window.renderBrokerageDuties = renderBrokerageDuties;
window.renderBrokerageAudit = renderBrokerageAudit;
window.renderBrokerageAI = renderBrokerageAI;
window.loadShipmentOps = loadShipmentOps;
window.renderOpsParties = renderOpsParties;
window.renderOpsAI = renderOpsAI;
window.renderOpsAudit = renderOpsAudit;
window.renderOpsDocuments = renderOpsDocuments;
window.renderOpsMetrics = renderOpsMetrics;
window.renderOpsRouting = renderOpsRouting;
window.loadSlaPanel = loadSlaPanel;
window.renderSlaPanel = renderSlaPanel;
window.filterShipmentsBySla = filterShipmentsBySla;
window.loadShipments = loadShipments;
window.loadOpsSummary = loadOpsSummary;
window.runAutomation = runAutomation;
window.runAgentCommand = runAgentCommand;
window.loadApiKeys = loadApiKeys;
window.createApiKey = createApiKey;
window.downloadJsonReport = downloadJsonReport;
window.downloadCsvReport = downloadCsvReport;
window.loadAgentStatus = loadAgentStatus;
window.runAgent = runAgent;
window.loadPendingActions = loadPendingActions;
window.processAction = processAction;
window.loadExecutiveBriefing = loadExecutiveBriefing;
window.setupPanelInteractivity = setupPanelInteractivity;
window.initDashboard = initDashboard;
window.revokeApiKey = revokeApiKey;

window.startAgentStatusStream = startAgentStatusStream;
window.stopAgentStatusStream = stopAgentStatusStream;
window.clearAgentStatusLog = clearAgentStatusLog;

window.submitAutomationRule = submitAutomationRule;

window.loadBriefingFromUI = loadBriefingFromUI;
window.saveAIRules = saveAIRules;
window.showToast = showToast;
window.replayShipment = replayShipment;

import { renderBarChart } from "./modules/charts.js";

import {
    generateCaseSummaryAI,
    generateClockwiseShiftingAI,
    generateShipwormScoreAI,
} from "./modules/ai_summaries.js";

window.generateCaseSummaryAI = generateCaseSummaryAI;
window.generateShipwormScoreAI = generateShipwormScoreAI;
window.generateClockwiseShiftingAI = generateClockwiseShiftingAI;

import {
    runMultiAgentOrchestration,
    runTimelineAutomation,
} from "./modules/orchestration.js";

window.runTimelineAutomation = runTimelineAutomation;
window.runMultiAgentOrchestration = runMultiAgentOrchestration;

import { previewClockwiseShift } from "./modules/clockwise_shifting.js";
window.previewClockwiseShift = previewClockwiseShift;

async function refreshSLAChart() {
  const res = await window.backendOps.fetchSLAStats();
  if (!res.ok || !res.data) return;
  const items = (res.data.buckets || []).map((b) => ({
    label: b.label,
    value: b.count,
  }));
  renderBarChart("sla-analysis-chart", "SLA Breach Distribution", items);
}

async function refreshTimelineChart() {
  const res = await window.backendOps.fetchShipwormTimeline();
  if (!res.ok || !res.data) return;
  const items = (res.data.events || []).map((e, idx) => ({
    label: e.label || `T${idx + 1}`,
    value: e.weight || 1,
  }));
  renderBarChart("shipworm-timeline-chart", "Timeline Density", items);
}

async function refreshScoreChart() {
  const res = await window.backendOps.fetchShipwormScore();
  if (!res.ok || !res.data) return;
  const items = [
    { label: "Score", value: res.data.score || 0 },
    { label: "Target", value: res.data.target || 100 },
  ];
  renderBarChart("shipworm-score-chart", "Score vs Target", items);
}

window.refreshSLAChart = refreshSLAChart;
window.refreshTimelineChart = refreshTimelineChart;
window.refreshScoreChart = refreshScoreChart;

// ...existing code...
// ===============================
// MISSING AGENT RENDER FUNCTIONS
// ===============================

// ===============================
// INITIALIZATION
// ===============================
console.log("app.js loaded and running");

// ===============================
// AUTH FETCH — COOKIE-BASED AUTH
// ===============================
// ===============================
// AUTH FETCH — COOKIE-BASED AUTH
// ===============================
// --- SLA FUNCTIONS ---
// GLOBAL SEARCH HANDLER
// ...existing code...

// ...existing code...

// ...existing code...
// DOMESTIC TAB SWITCHER
// ...existing code...

// ...existing code...

// ...existing code...

// ...existing code...

// ...existing code...
// BROKERAGE TAB RENDERERS
// ...existing code...

// ...existing code...

// ...existing code...

// ...existing code...

// ...existing code...

// ...existing code...
// BROKERAGE TAB SWITCHER
// ...existing code...

// ...existing code...

// OPS SHIPMENT STUB
// ...existing code...

// --- DOMCONTENTLOADED BLOCK ---
document.addEventListener("DOMContentLoaded", function () {
  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
  }

  if (typeof initDashboard === "function") initDashboard();
  if (typeof setupPanelInteractivity === "function") setupPanelInteractivity();
});
const agent = document.getElementById("agent-select").value;

function initCaseFilters() {
  const typeEl = document.getElementById("case-filter-type");
  const statusEl = document.getElementById("case-filter-status");
  const saved = loadFiltersState();

  if (typeEl && saved.caseType) typeEl.value = saved.caseType;
  if (statusEl && saved.caseStatus) statusEl.value = saved.caseStatus;

  function persist() {
    saveFiltersState({
      caseType: typeEl ? typeEl.value : "",
      caseStatus: statusEl ? statusEl.value : "",
    });
  }

  typeEl && typeEl.addEventListener("change", persist);
  statusEl && statusEl.addEventListener("change", persist);
}

window.initCaseFilters = initCaseFilters;

import * as eventBus from "./modules/event_bus.js";
window.eventBus = eventBus;

window.addEventListener("load", () => {
  window.eventBus.startEventBus();
});

function renderEventInspector() {
  const log = document.getElementById("event-inspector-log");
  if (!log) return;
  const events = window.eventBus.getBufferedEvents().slice(0, 50);
  log.textContent = events
    .map(
      (e) =>
        `[${e.time || e.timestamp}] ${e.type} :: ${JSON.stringify(e.payload || {})}`,
    )
    .join("\n");
}

async function runEventReplay() {
  const log = document.getElementById("event-inspector-log");
  if (log) log.textContent = "Requesting replay...";
  const res = await window.eventBus.replayEvents({ minutes: 10 });
  if (!res.ok || !res.data || !Array.isArray(res.data.events)) {
    if (log) log.textContent = "Replay failed.";
    return;
  }
  log.textContent = res.data.events
    .map((e) => `[REPLAY ${e.time}] ${e.type}`)
    .join("\n");
}

window.renderEventInspector = renderEventInspector;
window.runEventReplay = runEventReplay;

import {
    refreshPredictivePanels,
    runWhatIfScenario,
} from "./modules/predictive.js";
window.refreshPredictivePanels = refreshPredictivePanels;
window.runWhatIfScenario = runWhatIfScenario;

import { refreshOpsCopilot } from "./modules/ops_copilot.js";
window.refreshOpsCopilot = refreshOpsCopilot;

import { refreshOrchestrationState } from "./modules/orchestration_state.js";
window.refreshOrchestrationState = refreshOrchestrationState;

import { refreshDeepVisuals } from "./modules/deep_visuals.js";
window.refreshDeepVisuals = refreshDeepVisuals;

import { runDocIntelForCase } from "./modules/doc_intel/index.js";
window.runDocIntelForCase = runDocIntelForCase;

import {
    refreshEventCorrelations,
    refreshEventGraph,
} from "./modules/event_graph.js";

window.refreshEventGraph = refreshEventGraph;
window.refreshEventCorrelations = refreshEventCorrelations;

function openCommandPalette() {
  const cp = document.getElementById("command-palette");
  const input = document.getElementById("command-input");
  if (!cp || !input) return;
  cp.style.display = "block";
  input.value = "";
  input.focus();
  renderCommandList();
}

function closeCommandPalette() {
  const cp = document.getElementById("command-palette");
  if (cp) cp.style.display = "none";
}

function renderCommandList() {
  const list = document.getElementById("command-list");
  const input = document.getElementById("command-input");
  if (!list || !input) return;
  const q = input.value.toLowerCase();
  const commands = [
    {
      label: "Refresh Predictive Analytics",
      action: () =>
        window.refreshPredictivePanels && window.refreshPredictivePanels(),
    },
    {
      label: "Refresh Ops Copilot",
      action: () =>
        window.refreshOpsCopilot && window.refreshOpsCopilot("live"),
    },
    {
      label: "Refresh API Map",
      action: () => window.loadAPIMap && window.loadAPIMap(),
    },
  ];
  list.innerHTML = "";
  commands
    .filter((c) => c.label.toLowerCase().includes(q))
    .forEach((c) => {
      const li = document.createElement("li");
      li.textContent = c.label;
      li.onclick = () => {
        c.action();
        closeCommandPalette();
      };
      list.appendChild(li);
    });
}

window.toggleTheme = toggleTheme;
window.openCommandPalette = openCommandPalette;

window.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    openCommandPalette();
  } else if (e.key === "Escape") {
    closeCommandPalette();
  }
});

window.addEventListener("load", () => {
  const cmdInput = document.getElementById("command-input");
  if (cmdInput) {
    cmdInput.addEventListener("input", renderCommandList);
  }
});

import {
    disableAutoCopilot,
    enableAutoCopilot,
    getLastAutoSummary,
} from "./modules/ops_copilot_agent.js";

window.enableAutoCopilot = enableAutoCopilot;
window.disableAutoCopilot = disableAutoCopilot;
window.getLastAutoSummary = getLastAutoSummary;

function showLastAutoSummary() {
  const out = document.getElementById("ops-copilot-output");
  if (!out) return;
  const summary = window.getLastAutoSummary && window.getLastAutoSummary();
  out.textContent = summary || "No auto summary yet.";
}

window.showLastAutoSummary = showLastAutoSummary;

// --- Orchestration Rules Editor UI Wiring ---
document.addEventListener("DOMContentLoaded", () => {
  const loadBtn = document.getElementById("load-orchestration-rules-btn");
  const saveBtn = document.getElementById("save-orchestration-rules-btn");
  const editor = document.getElementById("orchestration-rules-editor");
  const status = document.getElementById("orchestration-rules-status");
  if (loadBtn && saveBtn && editor && status) {
    loadBtn.addEventListener("click", async () => {
      status.textContent = "Loading...";
      try {
        const rules = await window.loadOrchestrationRules();
        editor.value = rules || "";
        status.textContent = "Loaded.";
        setTimeout(() => (status.textContent = ""), 1200);
      } catch (e) {
        status.textContent = "Error loading rules.";
      }
    });
    saveBtn.addEventListener("click", async () => {
      status.textContent = "Saving...";
      try {
        await window.saveOrchestrationRulesFromUI(editor.value);
        status.textContent = "Saved.";
        setTimeout(() => (status.textContent = ""), 1200);
      } catch (e) {
        status.textContent = "Error saving rules.";
      }
    });
  }
});

import { runAdvancedPrediction } from "./modules/predictive_advanced.js";
window.runAdvancedPrediction = runAdvancedPrediction;

import {
    loadOrchestrationRules,
    saveOrchestrationRulesFromUI,
} from "./modules/orchestration_rules.js";

window.loadOrchestrationRules = loadOrchestrationRules;
window.saveOrchestrationRulesFromUI = saveOrchestrationRulesFromUI;

import { initLayoutSystem } from "./modules/layout.js";

window.addEventListener("load", () => {
  if (window.initLayoutSystem) initLayoutSystem();
});

  renderBrokerageShipment,
  renderDomesticShipment,
  renderOpsShipment,
  renderWarehouseShipment,
} from "./modules/shipment/renderers.js";

function switchShipmentTab(prefix) {
  const panel = document.getElementById("shipment-panel");
  if (!panel) return;
  panel.innerHTML = "";

  if (prefix === "S") {
    renderOpsShipment(panel);
    renderOpsSpecific(panel);
  } else if (prefix === "B") {
    renderBrokerageShipment(panel);
    renderBrokerageSpecific(panel);
  } else if (prefix === "D") {
    renderDomesticShipment(panel);
    renderDomesticSpecific(panel);
  } else if (prefix === "W") {
    renderWarehouseShipment(panel);
    renderWarehouseSpecific(panel);
  }

  if (window.currentShipmentId) {
    loadShipmentDetails(window.currentShipmentId);
  }
}

window.switchShipmentTab = switchShipmentTab;

import { refreshShipmentMilestones } from "./modules/shipment/milestones.js";
window.refreshShipmentMilestones = refreshShipmentMilestones;

import { refreshShipmentDocuments } from "./modules/shipment/documents.js";
window.refreshShipmentDocuments = refreshShipmentDocuments;

import { refreshShipmentExceptions } from "./modules/shipment/exceptions.js";
window.refreshShipmentExceptions = refreshShipmentExceptions;

import { refreshShipmentFinancials } from "./modules/shipment/financials.js";
window.refreshShipmentFinancials = refreshShipmentFinancials;

  refreshShipmentAISummary,
  refreshShipmentEventTimeline,
} from "./modules/shipment/ai.js";

window.refreshShipmentAISummary = refreshShipmentAISummary;
window.refreshShipmentEventTimeline = refreshShipmentEventTimeline;

import { refreshShipmentRisk } from "./modules/shipment/risk.js";
window.refreshShipmentRisk = refreshShipmentRisk;

window.addShipmentNote = function (shipmentId) {
  const note = prompt("Enter note for shipment " + shipmentId);
  if (note) alert("Note saved: " + note);
};
window.trackShipment = function (shipmentId) {
  alert("Tracking shipment: " + shipmentId);
};
window.updateShipmentStatus = function (shipmentId) {
  alert("Update status for: " + shipmentId);
};

  refreshShipmentNotes,
  submitShipmentNote,
} from "./modules/shipment/notes.js";

window.refreshShipmentNotes = refreshShipmentNotes;
window.submitShipmentNote = submitShipmentNote;

import { refreshShipmentAudit } from "./modules/shipment/audit.js";
window.refreshShipmentAudit = refreshShipmentAudit;

import { refreshShipmentActivity } from "./modules/shipment/activity.js";
window.refreshShipmentActivity = refreshShipmentActivity;

import { refreshShipmentHealth } from "./modules/shipment/health.js";
window.refreshShipmentHealth = refreshShipmentHealth;

// Sidebar navigation wiring (ensure only one instance at the bottom)
document.querySelectorAll(".sidebar button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetId = btn.getAttribute("data-target");
    if (!targetId) return;

    console.log("Switching to panel:", targetId);

    document.querySelectorAll(".panel").forEach((p) => {
      p.style.display = "none";
    });

    const targetPanel = document.getElementById(targetId);
    if (targetPanel) {
      targetPanel.style.display = "block";
    }
  });
});

// Ensure the initial panel loads on page load (only one instance)
window.addEventListener("DOMContentLoaded", () => {
  console.log("✅ DOMContentLoaded fired from app.js");

  const first = document.querySelector(".sidebar button[data-target]");
  if (first) first.click();

  const sidebarButtons = document.querySelectorAll(
    ".sidebar button[data-target]",
  );
  console.log("Sidebar buttons found:", sidebarButtons.length);

  sidebarButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      console.log(
        "Sidebar click:",
        btn.textContent.trim(),
        "→",
        btn.getAttribute("data-target"),
      );
    });
  });

  // initialize shipments table click handling
  initShipmentsTableClicks();
});
