let currentShipmentId = null;

async function loadShipmentDetail(id) {
  currentShipmentId = id;
  const res = await fetch(`/api/shipments/${id}`);
  if (!res.ok) return;
  const data = await res.json();

  const detailEl = document.getElementById("shipment-detail");
  detailEl.innerHTML = `
    <h3>Shipment ${data.shipment.id}</h3>
    <p>Status: ${data.shipment.status}</p>
    <p>SLA: ${data.shipment.sla_status}</p>
    <h4>Reasoning</h4>
    <pre>${data.reasoning}</pre>
    <h4>Documents</h4>
    ${data.documents
      .map(
        (d) => `
      <div class="doc">
        <strong>${d.type} (${d.status})</strong>
        <ul>
          ${d.extractions
            .map(
              (e) =>
                `<li>${e.key}: ${e.value} (conf: ${e.confidence ?? "-"})</li>`,
            )
            .join("")}
        </ul>
      </div>
    `,
      )
      .join("")}
  `;
}

// Document upload

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("doc-upload-form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fileInput = document.getElementById("doc-file");
      if (!fileInput.files.length) return;
      const file = fileInput.files[0];
      const shipmentId = currentShipmentId;
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch(
        `/api/documents/upload?shipment_id=${shipmentId}`,
        {
          method: "POST",
          body: formData,
        },
      );
      if (res.ok) {
        setTimeout(() => loadShipmentDetail(shipmentId), 2000);
      }
    });
  }
});
