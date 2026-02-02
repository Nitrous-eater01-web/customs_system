// This file has been moved to shipment/documents.js
import { fetchShipmentDocuments } from "../backend_ops.js";

export async function refreshShipmentDocuments(shipmentId) {
  const out = document.getElementById("shipment-documents-output");
  if (!out) return;

  out.textContent = "Loading documents...";

  const res = await fetchShipmentDocuments(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load documents.";
    return;
  }

  const docs = res.data.documents || [];

  out.innerHTML = docs
    .map((d) => {
      const name = d.name || "Unnamed Document";
      const type = d.type || "Unknown";
      const ts = d.timestamp || "n/a";
      return `<div class="doc-row">
								<span class="doc-name">${name}</span>
								<span class="doc-type">${type}</span>
								<span class="doc-ts">${ts}</span>
							</div>`;
    })
    .join("");
}

export async function refreshShipmentDocuments(shipmentId) {
  const out = document.getElementById("shipment-documents-output");
  if (!out) return;

  out.textContent = "Loading documents...";

  const res = await fetchShipmentDocuments(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load documents.";
    return;
  }

  const docs = res.data.documents || [];

  out.innerHTML = docs
    .map((d) => {
      const name = d.name || "Unnamed Document";
      const type = d.type || "Unknown";
      const ts = d.timestamp || "n/a";
      return `<div class="doc-row">
								<span class="doc-name">${name}</span>
								<span class="doc-type">${type}</span>
								<span class="doc-ts">${ts}</span>
							</div>`;
    })
    .join("");
}
