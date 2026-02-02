// SLA Panel Logic (modularized from app.js)
export async function loadSlaPanel() {
  const panel = document.getElementById("sla-panel");
  if (!panel) {
    console.warn("SLA panel element #sla-panel not found");
    return;
  }

  try {
    const res = await authFetch(`${API}/stats/sla`);
    if (!res.ok) {
      panel.innerHTML = "<p>Failed to load SLA stats.</p>";
      return;
    }

    const data = await res.json();
    renderSlaPanel(data);
  } catch (e) {
    console.error("Error loading SLA panel:", e);
    panel.innerHTML = "<p>Error loading SLA stats.</p>";
  }
}

export function renderSlaPanel(data) {
  const panel = document.getElementById("sla-panel");
  if (!panel) return;

  const warnings = data.warnings ?? 0;
  const breaches = data.breaches ?? 0;

  panel.innerHTML = `
		<h3>SLA Summary</h3>
		<div class="sla-summary">
			<div class="sla-item warning">Warnings: ${warnings}</div>
			<div class="sla-item breach">Breaches: ${breaches}</div>
		</div>
	`;
}

export function filterShipmentsBySla(mode) {
  const tbody = document.querySelector("#shipments-table tbody");
  if (!tbody) return;

  const rows = Array.from(tbody.querySelectorAll("tr"));
  rows.forEach((row) => {
    const badge = row.querySelector(".sla-badge");
    if (!badge) {
      row.style.display = "";
      return;
    }

    const text = (badge.textContent || "").toLowerCase();

    if (mode === "warning") {
      row.style.display = text.includes("warning") ? "" : "none";
    } else if (mode === "breach") {
      row.style.display = text.includes("breach") ? "" : "none";
    } else {
      row.style.display = "";
    }
  });
}
