import {
    fetchShipmentAuditLog,
    fetchShipmentEvents,
    fetchShipmentNotes,
} from "./backend_ops.js";

export async function refreshShipmentActivity(shipmentId) {
  const out = document.getElementById("shipment-activity-list");
  if (!out) return;

  out.textContent = "Loading activity...";

  const [notesRes, auditRes, eventsRes] = await Promise.all([
    fetchShipmentNotes(shipmentId),
    fetchShipmentAuditLog(shipmentId),
    fetchShipmentEvents(shipmentId),
  ]);

  if (!notesRes.ok || !auditRes.ok || !eventsRes.ok) {
    out.textContent = "Failed to load activity timeline.";
    return;
  }

  const notes = (notesRes.data?.notes || []).map((n) => ({
    ts: n.timestamp,
    type: "Note",
    desc: n.text,
    user: n.user || "Unknown",
  }));

  const audit = (auditRes.data?.events || []).map((a) => ({
    ts: a.timestamp,
    type: a.type || "Audit",
    desc: a.description,
  }));

  const events = (eventsRes.data?.events || []).map((e) => ({
    ts: e.timestamp,
    type: e.name || "Event",
    desc: e.description,
  }));

  const merged = [...notes, ...audit, ...events]
    .filter((x) => x.ts)
    .sort((a, b) => new Date(a.ts) - new Date(b.ts));

  out.innerHTML = merged
    .map((item) => {
      return `
				<div class="activity-row">
					<div class="activity-ts">${item.ts}</div>
					<div class="activity-type">${item.type}</div>
					<div class="activity-desc">${item.desc}</div>
				</div>
			`;
    })
    .join("");
}
// ...existing code moved to shipment/activity.js...
