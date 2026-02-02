import { fetchShipmentMilestones } from "./backend_ops.js";

export async function refreshShipmentSLA(shipmentId) {
  const out = document.getElementById("shipment-sla");
  if (!out) return;

  out.textContent = "Loading SLA data...";

  const res = await fetchShipmentMilestones(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load SLA data.";
    return;
  }

  const milestones = res.data.milestones || [];

  const rows = milestones.map((m) => {
    const planned = m.plannedDate || "N/A";
    const actual = m.actualDate || "N/A";

    let delta = "";
    let deltaClass = "sla-on-time";

    if (m.plannedDate && m.actualDate) {
      const p = new Date(m.plannedDate);
      const a = new Date(m.actualDate);
      const diff = Math.round((a - p) / (1000 * 60 * 60 * 24));

      if (diff > 0) {
        delta = `+${diff} days late`;
        deltaClass = "sla-late";
      } else if (diff < 0) {
        delta = `${Math.abs(diff)} days early`;
        deltaClass = "sla-early";
      } else {
        delta = "On time";
      }
    }

    return `
      <tr>
        <td>${m.name || "Milestone"}</td>
        <td>${planned}</td>
        <td>${actual}</td>
        <td class="${deltaClass}">${delta}</td>
      </tr>
    `;
  });

  out.innerHTML = `
    <table class="sla-table">
      <thead>
        <tr>
          <th>Milestone</th>
          <th>Planned</th>
          <th>Actual</th>
          <th>Delta</th>
        </tr>
      </thead>
      <tbody>
        ${rows.join("")}
      </tbody>
    </table>
  `;
}
// ...existing code moved to shipment/sla.js...
