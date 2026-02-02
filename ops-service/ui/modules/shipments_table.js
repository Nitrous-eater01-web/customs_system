export function initShipmentsTable() {
  const table = document.getElementById("shipments-table");

  if (!table) {
    console.error("Shipments table not found");
    return;
  }

  console.log("Shipments table initialized");

  table.addEventListener("click", (event) => {
    const row = event.target.closest("tr[data-shipment-id]");
    if (!row) return;

    const shipmentId = row.getAttribute("data-shipment-id");
    console.log("Opening shipment:", shipmentId);

    // Call the global function defined in app.js
    if (typeof window.openShipmentDetails === "function") {
      window.openShipmentDetails(shipmentId);
    } else {
      console.error("window.openShipmentDetails is not defined");
    }
  });
}
