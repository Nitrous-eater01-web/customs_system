export function initShipmentsTable() {
  console.log("[Shipments] initShipmentsTable called");

  const container = document.getElementById("shipments-table-container");
  if (!container) {
    console.warn("[Shipments] #shipments-table-container not found");
    return;
  }

  // If you already have logic to render the table, call it here.
  // Example placeholder:
  if (!container.dataset.initialized) {
    container.dataset.initialized = "true";
    // container.innerHTML = "<p>Shipments table will render here.</p>";
  }
}
// Example: call this after rendering the table
export function renderShipmentsTable(shipments) {
  const table = document.getElementById("shipments-table");
  if (!table) {
    console.error("Shipments table not found");
    return;
  }
  const tbody =
    table.querySelector("tbody") ||
    table.appendChild(document.createElement("tbody"));
  tbody.innerHTML = "";
  shipments.forEach((shipment) => {
    const row = document.createElement("tr");
    row.dataset.shipmentId = shipment.id || shipment.shipment_id;
    row.innerHTML = `
      <td>${shipment.reference}</td>
      <td>${shipment.origin}</td>
      <td>${shipment.destination}</td>
      <td>${shipment.mode}</td>
      <td>${shipment.status}</td>
    `;
    tbody.appendChild(row);
  });
}

export function initShipmentsTableClicks() {
  const table = document.getElementById("shipments-table");
  if (!table) {
    console.warn("Shipments table not found");
    return;
  }

  table.addEventListener("click", (event) => {
    const row = event.target.closest("tr");
    if (!row || !row.dataset.shipmentId) return;

    const shipmentId = row.dataset.shipmentId;
    window.currentShipmentId = shipmentId;
    console.log("Selected shipment:", shipmentId);

    if (typeof openPanel === "function") {
      openPanel("shipment-detail-panel");
    } else {
      console.warn("openPanel is not defined");
    }
  });
}
