import { fetchShipmentAISummary, fetchShipmentEvents } from "./backend_ops.js";

export async function refreshShipmentAISummary(shipmentId) {
  const out = document.getElementById("shipment-ai-output");
  if (!out) return;

  out.textContent = "Generating AI summary...";

  const res = await fetchShipmentAISummary(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to generate AI summary.";
    return;
  }

  out.textContent = res.data.summary || "No summary available.";
}

export async function refreshShipmentEventTimeline(shipmentId) {
  const out = document.getElementById("shipment-event-timeline");
  if (!out) return;

  out.textContent = "Loading event timeline...";

  const res = await fetchShipmentEvents(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load event timeline.";
    return;
  }

  const events = res.data.events || [];

  out.innerHTML = events
    .map((ev) => {
      const ts = ev.timestamp || "n/a";
      const name = ev.name || "Event";
      const desc = ev.description || "";
      return `<div class="timeline-row">
								<span class="timeline-ts">${ts}</span>
								<span class="timeline-name">${name}</span>
								<span class="timeline-desc">${desc}</span>
							</div>`;
    })
    .join("");
}

export async function refreshShipmentAISummary(shipmentId) {
  const out = document.getElementById("shipment-ai-output");
  if (!out) return;

  out.textContent = "Generating AI summary...";

  const res = await fetchShipmentAISummary(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to generate AI summary.";
    return;
  }

  out.textContent = res.data.summary || "No summary available.";
}

export async function refreshShipmentEventTimeline(shipmentId) {
  const out = document.getElementById("shipment-event-timeline");
  if (!out) return;

  out.textContent = "Loading event timeline...";

  const res = await fetchShipmentEvents(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load event timeline.";
    return;
  }

  const events = res.data.events || [];

  out.innerHTML = events
    .map((ev) => {
      const ts = ev.timestamp || "n/a";
      const name = ev.name || "Event";
      const desc = ev.description || "";
      return `<div class="timeline-row">
								<span class="timeline-ts">${ts}</span>
								<span class="timeline-name">${name}</span>
								<span class="timeline-desc">${desc}</span>
							</div>`;
    })
    .join("");
}
