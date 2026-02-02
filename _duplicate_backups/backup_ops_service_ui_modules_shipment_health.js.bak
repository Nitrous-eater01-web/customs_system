import {
    fetchShipmentExceptions,
    fetchShipmentMilestones,
    fetchShipmentRisk,
} from "./backend_ops.js";

export async function refreshShipmentHealth(shipmentId) {
  const out = document.getElementById("shipment-health");
  if (!out) return;

  out.textContent = "Calculating health score...";

  const [milestonesRes, exceptionsRes, riskRes] = await Promise.all([
    fetchShipmentMilestones(shipmentId),
    fetchShipmentExceptions(shipmentId),
    fetchShipmentRisk(shipmentId),
  ]);

  if (!milestonesRes.ok || !exceptionsRes.ok || !riskRes.ok) {
    out.textContent = "Unable to calculate health score.";
    return;
  }

  const milestones = milestonesRes.data || {};
  const exceptions = exceptionsRes.data || {};
  const risk = riskRes.data || {};

  let score = 100;

  if (exceptions.count > 0) score -= exceptions.count * 10;
  if (risk.score) score -= risk.score * 5;
  if (milestones.delayedCount > 0) score -= milestones.delayedCount * 15;

  score = Math.max(0, Math.min(100, score));

  let statusClass = "health-green";
  let statusLabel = "On Track";

  if (score < 50) {
    statusClass = "health-red";
    statusLabel = "Critical";
  } else if (score < 80) {
    statusClass = "health-yellow";
    statusLabel = "At Risk";
  }

  out.innerHTML = `
    <div class="health-box ${statusClass}">
      <div class="health-score">${score}</div>
      <div class="health-label">${statusLabel}</div>
    </div>
  `;
}
