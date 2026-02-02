export function renderShipmentActions(container) {
  container.innerHTML = `
    <div class="panel quick-actions">
      <button onclick="trackShipment(currentShipmentId)">Track</button>
      <button onclick="updateShipmentStatus(currentShipmentId)">Update Status</button>
      <button onclick="addShipmentNote(currentShipmentId)">Add Note</button>
      <button onclick="refreshShipmentDocuments(currentShipmentId)">Documents</button>
      <button onclick="loadShipmentDetails(currentShipmentId)">Refresh All</button>
    </div>
  `;
  // The code has been moved to shipment/actions.js
}
