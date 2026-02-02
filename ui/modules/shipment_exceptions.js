import { fetchShipmentExceptions } from "./backend_ops.js";

export async function refreshShipmentExceptions(shipmentId) {
  const out = document.getElementById("shipment-exceptions-output");
  if (!out) return;

  out.textContent = "Loading exceptions...";

  const res = await fetchShipmentExceptions(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load exceptions.";
    return;
  }

  const items = res.data.exceptions || [];

  if (!items.length) {
    out.textContent = "No exceptions.";
    return;
  }

  out.innerHTML = items
    .map((ex) => {
      const type = ex.type || "General";
      const msg = ex.message || "No details";
      const ts = ex.timestamp || "n/a";
      return `<div class="exception-row">
								<span class="exception-type">${type}</span>
								<span class="exception-msg">${msg}</span>
								<span class="exception-ts">${ts}</span>
							</div>`;
    })
    .join("");
}

export async function refreshShipmentExceptions(shipmentId) {
  const out = document.getElementById("shipment-exceptions-output");
  if (!out) return;

  out.textContent = "Loading exceptions...";

  const res = await fetchShipmentExceptions(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load exceptions.";
    return;
  }

  const items = res.data.exceptions || [];

  if (!items.length) {
    out.textContent = "No exceptions.";
    return;
  }

  out.innerHTML = items
    .map((ex) => {
      const type = ex.type || "General";
      const msg = ex.message || "No details";
      const ts = ex.timestamp || "n/a";
      return `<div class="exception-row">
								<span class="exception-type">${type}</span>
								<span class="exception-msg">${msg}</span>
								<span class="exception-ts">${ts}</span>
							</div>`;
    })
    .join("");
}
