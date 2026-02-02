import { fetchShipmentRisk } from "./backend_ops.js";

export async function refreshShipmentRisk(shipmentId) {
  const out = document.getElementById("shipment-risk-output");
  const bar = document.getElementById("shipment-risk-bar");
  if (!out || !bar) return;

  out.textContent = "Calculating risk...";

  const res = await fetchShipmentRisk(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to calculate risk.";
    bar.style.width = "0%";
    bar.style.background = "#444";
    return;
  }

  const risk = res.data;

  const riskScore = risk.score || 0;
  const delayProb = risk.delay_probability || 0;
  const etaVariance = risk.eta_variance || "n/a";
  const milestoneSlip = risk.milestone_slippage || "n/a";

  out.innerHTML = `
    <div><strong>Risk Score:</strong> ${riskScore}%</div>
    <div><strong>Delay Probability:</strong> ${delayProb}%</div>
    <div><strong>Predicted ETA Variance:</strong> ${etaVariance}</div>
    <div><strong>Milestone Slippage:</strong> ${milestoneSlip}</div>
  `;

  bar.style.width = riskScore + "%";

  if (riskScore < 30) bar.style.background = "#00cc66";
  else if (riskScore < 70) bar.style.background = "#ffcc00";
  else bar.style.background = "#ff4444";
}
