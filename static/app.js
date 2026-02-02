function fetchDashboardData() {
  fetch("/api/dashboard")
    .then((response) => response.json())
    .then((data) => {
      renderDashboardKPIs(data.kpis);
      renderDashboardAlerts(data.alerts);
      renderDashboardAIBriefing(data.ai_briefing);
      renderDashboardAgents(data.agents);
      renderDashboardSLA(data.sla);
      function renderDashboardSLA(sla) {
        const container = document.getElementById("dashboard-ai-briefing");
        if (!sla) return;
        let html = '<div class="sla-widget"><h4>SLA Status</h4>';
        ["ops", "brokerage", "domestic", "warehouse"].forEach((key) => {
          if (sla[key]) {
            html +=
              `<div class='sla-row'><strong>${key.charAt(0).toUpperCase() + key.slice(1)}:</strong> ` +
              `<span style='color:${sla[key].overall_status === "breach" ? "red" : "green"}'>${sla[key].overall_status}</span> ` +
              `<span style='font-size:12px;'>(${sla[key].sla_explanation})</span></div>`;
          }
        });
        html += "</div>";
        container.innerHTML += html;
      }
    })
    .catch((err) => {
      document.getElementById("dashboard-panel").innerText =
        "Error loading dashboard data.";
    });
}

function openDashboard() {
  loadDashboard();
}

function openMasterSummary() {
  loadMasterSummary();
}

function openUnifiedTimeline() {
  loadTimeline();
}

function renderDashboardKPIs(data) {
  console.log("Rendering KPIs", data);
}

function renderDashboardAlerts(data) {
  console.log("Rendering Alerts", data);
}

function renderDashboardAIBriefing(data) {
  console.log("Rendering AI Briefing", data);
}

function renderDashboardAgents(data) {
  console.log("Rendering Dashboard Agents", data);
}

function renderUnifiedTimeline(data) {
  console.log("Rendering Timeline", data);
}

function renderMasterSummary(data) {
  console.log("Rendering Master Summary", data);
}

function renderOpsAgents(data) {
  console.log("Rendering Ops Agents", data);
}

function renderBAgents(data) {
  console.log("Rendering Brokerage Agents", data);
}

function renderDAgents(data) {
  console.log("Rendering Domestic Agents", data);
}

function renderWAgents(data) {
  console.log("Rendering Warehouse Agents", data);
}

function renderDashboardSLA(sla) {
  const container = document.getElementById("dashboard-ai-briefing");
  if (!sla) return;
  let html = '<div class="sla-widget"><h4>SLA Status</h4>';
  ["ops", "brokerage", "domestic", "warehouse"].forEach((key) => {
    if (sla[key]) {
      html +=
        `<div class='sla-row'><strong>${key.charAt(0).toUpperCase() + key.slice(1)}:</strong> ` +
        `<span style='color:${sla[key].overall_status === "breach" ? "red" : "green"}'>${sla[key].overall_status}</span> ` +
        `<span style='font-size:12px;'>(${sla[key].sla_explanation})</span></div>`;
    }
  });
  html += "</div>";
  container.innerHTML += html;
}

function loadDashboard() {
  fetch("/api/dashboard")
    .then((response) => response.json())
    .then((data) => {
      renderDashboardKPIs(data.kpis);
      renderDashboardAlerts(data.alerts);
      renderDashboardAIBriefing(data.ai_briefing);
      renderDashboardAgents(data.agents);
      renderDashboardSLA(data.sla);
    })
    .catch((err) => {
      document.getElementById("dashboard-panel").innerText =
        "Error loading dashboard data.";
    });
}

function loadMasterSummary() {
  fetch("/api/master-summary")
    .then((response) => response.json())
    .then((data) => {
      renderMasterSummary(data);
    })
    .catch((err) => {
      console.error("Error loading master summary", err);
    });
}

function loadTimeline() {
  fetch("/api/unified-timeline")
    .then((response) => response.json())
    .then((data) => {
      renderUnifiedTimeline(data);
    })
    .catch((err) => {
      console.error("Error loading unified timeline", err);
    });
}
