// Dashboard Logic (modularized from app.js)
export async function loadShipments() {
  console.log("loadShipments calling:", `${API}/shipments/`);
  const res = await authFetch(`${API}/shipments/`);
  const data = await res.json();
  console.log("Shipments loaded:", data);

  const tbody = document.querySelector("#shipments-table tbody");
  tbody.innerHTML = "";

  data.forEach((item) => {
    const s = item.shipment;
    const reasoning = item.reasoning;
    console.log("Rendering shipment row:", s, "with reasoning:", reasoning);

    const tr = document.createElement("tr"); // ⭐ REQUIRED

    const slaClass =
      s.sla_status === "breach"
        ? "sla-breach"
        : s.sla_status === "warning"
          ? "sla-warning"
          : "sla-ok";

    const ref = s.external_reference || `${s.origin} → ${s.destination}`;

    tr.innerHTML = `
			<td>${s.id}</td>
			<td>${ref}</td>
			<td>${s.status}</td>
			<td><span class="sla-badge ${slaClass}">${s.sla_status || "ok"}</span></td>
			<td>${reasoning}</td>
		`;

    tbody.appendChild(tr);
  });
}

export async function loadOpsSummary() {
  const summaryEl = document.getElementById("ops-summary");
  if (!summaryEl) return;

  // Events stats
  const statsRes = await authFetch(`${API}/stats`);
  const stats = statsRes.ok ? await statsRes.json() : null;

  // Shipments list
  const shipRes = await authFetch(`${API}/shipments/`);
  const shipments = shipRes.ok ? await shipRes.json() : [];

  const activeCount = shipments.filter(
    (s) => s.status !== "delivered" && s.status !== "cancelled",
  ).length;
  const deliveredCount = shipments.filter(
    (s) => s.status === "delivered",
  ).length;

  // SLA stats
  const slaRes = await authFetch(`${API}/stats/sla`);
  const sla = slaRes.ok ? await slaRes.json() : { warnings: 0, breaches: 0 };

  summaryEl.innerHTML = `
			<div class="summary-card">
				<div class="label">Total Events</div>
				<div class="value">${stats ? stats.total_events : "—"}</div>
			</div>

			<div class="summary-card">
				<div class="label">Active Shipments</div>
				<div class="value">${activeCount}</div>
			</div>

			<div class="summary-card">
				<div class="label">Delivered Shipments</div>
				<div class="value">${deliveredCount}</div>
			</div>

			<div class="summary-card">
				<div class="label">SLA Warnings</div>
				<div class="value">${sla.warnings}</div>
			</div>

			<div class="summary-card">
				<div class="label">SLA Breaches</div>
				<div class="value">${sla.breaches}</div>
			</div>
		`;
}

export async function runAutomation() {
  const rule = document.getElementById("automation-rule").value.trim();
  const payloadRaw = document.getElementById("automation-payload").value.trim();
  const out = document.getElementById("automation-results");

  if (!rule) {
    alert("Enter a rule name.");
    return;
  }

  let payload = {};
  if (payloadRaw) {
    try {
      payload = JSON.parse(payloadRaw);
    } catch {
      alert("Payload must be valid JSON.");
      return;
    }
  }

  const res = await authFetch("http://127.0.0.1:8000/api/automation/run-rule", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ rule, payload }),
  });

  if (!res.ok) {
    out.textContent = `Error: ${res.status}`;
    return;
  }

  const data = await res.json();
  out.textContent = JSON.stringify(data, null, 2);
}

export async function runAgentCommand() {
  const agent = document.getElementById("agent-select").value;
  const command = document.getElementById("agent-command").value.trim();
  const out = document.getElementById("agent-output");

  if (!command) {
    alert("Enter a command.");
    return;
  }

  const res = await authFetch("http://127.0.0.1:8000/api/agents/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ agent, command }),
  });

  if (!res.ok) {
    out.textContent = `Error: ${res.status}`;
    return;
  }

  const data = await res.json();
  out.textContent = JSON.stringify(data, null, 2);
}

export async function loadApiKeys() {
  // ...existing code...
}

export async function createApiKey() {
  // ...existing code...
}

export async function downloadJsonReport() {
  // ...existing code...
}

export async function downloadCsvReport() {
  // ...existing code...
}

export async function loadAgentStatus() {
  // ...existing code...
}

export async function runAgent(agentName) {
  // ...existing code...
}

export async function loadPendingActions() {
  // ...existing code...
}

export async function processAction(actionId, success) {
  // ...existing code...
}

export async function loadExecutiveBriefing() {
  // ...existing code...
}

export function setupPanelInteractivity() {
  // ...existing code...
}

export async function initDashboard() {
  try {
    await loadSlaPanel();
    await loadShipments();
    await loadApiKeys();
    await loadAgentStatus();
    await loadPendingActions();
  } catch (e) {
    console.error("Dashboard initialization error:", e);
  }
}
