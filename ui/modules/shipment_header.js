export function renderUnifiedShipmentHeader(container, data) {
  if (!data) {
    container.innerHTML = "<div>Loading shipment header...</div>";
    return;
  }

  container.innerHTML = `
    <div class="panel">
      <h2>Shipment Overview</h2>

      <div class="header-grid">

        <div class="status-badge ${data.statusClass || "status-unknown"}">
          ${data.statusLabel || "Unknown"}
        </div>

        <div><strong>Mode:</strong> ${data.mode || "N/A"}</div>
        <div><strong>Container:</strong> ${data.container || "N/A"}</div>
        <div><strong>Type:</strong> ${data.type || "N/A"}</div>

        <div><strong>Shipper:</strong> ${data.shipper || "N/A"}</div>
        <div><strong>Consignee:</strong> ${data.consignee || "N/A"}</div>
        <div><strong>Local Client:</strong> ${data.localClient || "N/A"}</div>

        <div><strong>Origin:</strong> ${data.origin || "N/A"}</div>
        <div><strong>Destination:</strong> ${data.destination || "N/A"}</div>

        <div><strong>ETD:</strong> ${data.etd || "N/A"}</div>
        <div><strong>ETA:</strong> ${data.eta || "N/A"}</div>

        <div><strong>Weight:</strong> ${data.weight || "0"} KG</div>
        <div><strong>Volume:</strong> ${data.volume || "0"} CBM</div>
        <div><strong>Packages:</strong> ${data.packages || "0"}</div>

        <div><strong>Goods Value:</strong> ${data.goodsValue || "0.00"} USD</div>
        <div><strong>Insurance Value:</strong> ${data.insuranceValue || "0.00"} USD</div>

        <div><strong>Incoterm:</strong> ${data.incoterm || "N/A"}</div>
        <div><strong>Freight:</strong> ${data.freight || "N/A"}</div>

        <div><strong>Screening Status:</strong> ${data.screeningStatus || "N/A"}</div>
        <div><strong>e-Freight Status:</strong> ${data.efreightStatus || "N/A"}</div>

      </div>
    </div>
  `;
}
