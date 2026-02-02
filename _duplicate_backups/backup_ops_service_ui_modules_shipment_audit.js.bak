import { fetchShipmentAuditLog } from "./backend_ops.js";

export async function refreshShipmentAudit(shipmentId) {
  const out = document.getElementById("shipment-audit-list");
  if (!out) return;

  out.textContent = "Loading audit log...";

  const res = await fetchShipmentAuditLog(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load audit log.";
    return;
  }

  const events = res.data.events || [];

  out.innerHTML = events
    .map((ev) => {
      const ts = ev.timestamp || "n/a";
      const type = ev.type || "Event";
      const desc = ev.description || "";
      return `
        <div class="audit-row">
          <div class="audit-meta">${ts} — ${type}</div>
          <div class="audit-text">${desc}</div>
        </div>
      `;
    })
    .join("");
}
