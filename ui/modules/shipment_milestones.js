import { fetchShipmentMilestones } from "../backend_ops.js";

export async function refreshShipmentMilestones(shipmentId) {
  const out = document.getElementById("shipment-milestones-output");
  if (!out) return;

  out.textContent = "Loading milestones...";

  const res = await fetchShipmentMilestones(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load milestones.";
    return;
  }

  const milestones = res.data.milestones || [];

  out.innerHTML = milestones
    .map((m) => {
      const ts = m.timestamp || "n/a";
      const name = m.name || "Unknown";
      const loc = m.location || "";
      return `<div class="milestone-row">
								<span class="milestone-name">${name}</span>
								<span class="milestone-loc">${loc}</span>
								<span class="milestone-ts">${ts}</span>
							</div>`;
    })
    .join("");
}

export async function refreshShipmentMilestones(shipmentId) {
  const out = document.getElementById("shipment-milestones-output");
  if (!out) return;

  out.textContent = "Loading milestones...";

  const res = await fetchShipmentMilestones(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load milestones.";
    return;
  }

  const milestones = res.data.milestones || [];

  out.innerHTML = milestones
    .map((m) => {
      const ts = m.timestamp || "n/a";
      const name = m.name || "Unknown";
      const loc = m.location || "";
      return `<div class="milestone-row">
								<span class="milestone-name">${name}</span>
								<span class="milestone-loc">${loc}</span>
								<span class="milestone-ts">${ts}</span>
							</div>`;
    })
    .join("");
}
