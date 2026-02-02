// ...existing code moved to warehouse/index.js...

export function showWarehouseTab(id) {
  document.querySelectorAll(".w-tab").forEach((t) => t.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

export async function loadShipmentWarehouse(numericId) {
  const displayId = formatShipmentId("W", numericId);
  const res = await fetch(`/api/shipments/${displayId}`);
  const data = await res.json();

  renderWarehouseDetails(data);
  renderWarehouseReceiving(data);
  renderWarehousePutaway(data);
  renderWarehouseInventory(data);
  renderWarehouseDocuments(data);
  renderWarehouseAudit(data);
  renderWarehouseAI(data);

  showPanel("shipment-warehouse-panel");
  showWarehouseTab("w-details");
}

export function renderWarehousePutaway(data) {
  if (!data.warehouse || !data.warehouse.putaway) {
    console.warn("No putaway data available for this shipment", data.warehouse);
    return;
  }
  const p = data.warehouse.putaway;
  const el = document.getElementById("w-putaway");
  el.innerHTML = `
				<h3>Putaway</h3>
				<table class="detail-table">
						<tr><th>Status</th><td>${p.putaway_status}</td></tr>
						<tr><th>Location</th><td>${p.putaway_location}</td></tr>
						<tr><th>Date</th><td>${p.putaway_date}</td></tr>
				</table>
		`;
}

export function renderWarehouseInventory(data) {
  if (!data.warehouse || !data.warehouse.inventory) {
    console.warn(
      "No inventory data available for this shipment",
      data.warehouse,
    );
    return;
  }
  const inv = data.warehouse.inventory;
  const el = document.getElementById("w-inventory");
  const movementsHtml =
    inv.movements && inv.movements.length
      ? inv.movements
          .map(
            (m) => `
								<tr>
										<td>${m.timestamp}</td>
										<td>${m.action}</td>
										<td>${m.quantity}</td>
										<td>${m.location}</td>
								</tr>
					`,
          )
          .join("")
      : "<tr><td colspan='4'>No inventory movements</td></tr>";
  const tasksHtml =
    inv.tasks && inv.tasks.length
      ? inv.tasks.map((t) => `<li>${t}</li>`).join("")
      : "<li>No warehouse tasks</li>";
  el.innerHTML = `
				<h3>Inventory</h3>
				<h4>Movements</h4>
				<table class="detail-table">
						<thead>
								<tr><th>Timestamp</th><th>Action</th><th>Qty</th><th>Location</th></tr>
						</thead>
						<tbody>${movementsHtml}</tbody>
				</table>
				<h4>Damage Report</h4>
				<p>${inv.damage_report || "No damage reported"}</p>
				<h4>Warehouse Tasks</h4>
				<ul>${tasksHtml}</ul>
		`;
}

export function renderWarehouseDocuments(data) {
  const docs = (data.documents || []).filter((d) =>
    [
      "Receiving Report",
      "Damage Report",
      "Inventory Sheet",
      "Putaway Sheet",
    ].includes(d.type),
  );
  const el = document.getElementById("w-documents");
  if (!docs.length) {
    el.innerHTML = "<p>No warehouse-relevant documents found.</p>";
    return;
  }
  el.innerHTML = `
				<h3>Warehouse Documents</h3>
				${docs
          .map(
            (d) => `
						<div class="doc-block">
								<h4>${d.type} (${d.status})</h4>
								<ul>
										${
                      d.extractions.length
                        ? d.extractions
                            .map((e) => `<li>${e.key}: ${e.value}</li>`)
                            .join("")
                        : "<li>No extracted fields</li>"
                    }
								</ul>
						</div>
				`,
          )
          .join("")}
		`;
}

export function renderWarehouseAudit(data) {
  renderOpsAudit(data, "w-audit");
}

export function renderWarehouseAI(data) {
  const r = data.warehouse.reasoning;
  const el = document.getElementById("w-ai");
  el.innerHTML = `
			<h3>AI Warehouse Summary</h3>
			<p>${r.summary}</p>
			<h4>Receiving Status</h4>
			<p>${r.receiving_status}</p>
			<h4>Putaway Status</h4>
			<p>${r.putaway_status}</p>
			<h4>Issues</h4>
			<ul>
				${
          r.issues?.length
            ? r.issues.map((i) => `<li>${i}</li>`).join("")
            : "<li>No issues detected</li>"
        }
			</ul>
		`;
}
export function showWarehouseTab(id) {
  document.querySelectorAll(".w-tab").forEach((t) => t.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

export async function loadShipmentWarehouse(numericId) {
  const displayId = formatShipmentId("W", numericId);
  const res = await fetch(`/api/shipments/${displayId}`);
  const data = await res.json();

  renderWarehouseDetails(data);
  renderWarehouseReceiving(data);
  renderWarehousePutaway(data);
  renderWarehouseInventory(data);
  renderWarehouseDocuments(data);
  renderWarehouseAudit(data);
  renderWarehouseAI(data);

  showPanel("shipment-warehouse-panel");
  showWarehouseTab("w-details");
}

export function renderWarehousePutaway(data) {
  if (!data.warehouse || !data.warehouse.putaway) {
    console.warn("No putaway data available for this shipment", data.warehouse);
    return;
  }
  const p = data.warehouse.putaway;
  const el = document.getElementById("w-putaway");
  el.innerHTML = `
				<h3>Putaway</h3>
				<table class="detail-table">
						<tr><th>Status</th><td>${p.putaway_status}</td></tr>
						<tr><th>Location</th><td>${p.putaway_location}</td></tr>
						<tr><th>Date</th><td>${p.putaway_date}</td></tr>
				</table>
		`;
}

export function renderWarehouseInventory(data) {
  if (!data.warehouse || !data.warehouse.inventory) {
    console.warn(
      "No inventory data available for this shipment",
      data.warehouse,
    );
    return;
  }
  const inv = data.warehouse.inventory;
  const el = document.getElementById("w-inventory");
  const movementsHtml =
    inv.movements && inv.movements.length
      ? inv.movements
          .map(
            (m) => `
								<tr>
										<td>${m.timestamp}</td>
										<td>${m.action}</td>
										<td>${m.quantity}</td>
										<td>${m.location}</td>
								</tr>
					`,
          )
          .join("")
      : "<tr><td colspan='4'>No inventory movements</td></tr>";
  const tasksHtml =
    inv.tasks && inv.tasks.length
      ? inv.tasks.map((t) => `<li>${t}</li>`).join("")
      : "<li>No warehouse tasks</li>";
  el.innerHTML = `
				<h3>Inventory</h3>
				<h4>Movements</h4>
				<table class="detail-table">
						<thead>
								<tr><th>Timestamp</th><th>Action</th><th>Qty</th><th>Location</th></tr>
						</thead>
						<tbody>${movementsHtml}</tbody>
				</table>
				<h4>Damage Report</h4>
				<p>${inv.damage_report || "No damage reported"}</p>
				<h4>Warehouse Tasks</h4>
				<ul>${tasksHtml}</ul>
		`;
}

export function renderWarehouseDocuments(data) {
  const docs = (data.documents || []).filter((d) =>
    [
      "Receiving Report",
      "Damage Report",
      "Inventory Sheet",
      "Putaway Sheet",
    ].includes(d.type),
  );
  const el = document.getElementById("w-documents");
  if (!docs.length) {
    el.innerHTML = "<p>No warehouse-relevant documents found.</p>";
    return;
  }
  el.innerHTML = `
				<h3>Warehouse Documents</h3>
				${docs
          .map(
            (d) => `
						<div class="doc-block">
								<h4>${d.type} (${d.status})</h4>
								<ul>
										${
                      d.extractions.length
                        ? d.extractions
                            .map((e) => `<li>${e.key}: ${e.value}</li>`)
                            .join("")
                        : "<li>No extracted fields</li>"
                    }
								</ul>
						</div>
				`,
          )
          .join("")}
		`;
}

export function renderWarehouseAudit(data) {
  renderOpsAudit(data, "w-audit");
}

export function renderWarehouseAI(data) {
  const r = data.warehouse.reasoning;
  const el = document.getElementById("w-ai");
  el.innerHTML = `
			<h3>AI Warehouse Summary</h3>
			<p>${r.summary}</p>
			<h4>Receiving Status</h4>
			<p>${r.receiving_status}</p>
			<h4>Putaway Status</h4>
			<p>${r.putaway_status}</p>
			<h4>Issues</h4>
			<ul>
				${
          r.issues?.length
            ? r.issues.map((i) => `<li>${i}</li>`).join("")
            : "<li>No issues detected</li>"
        }
			</ul>
		`;
}
// ...existing code moved to warehouse/index.js...
