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

  out.innerHTML = milestones;
}
