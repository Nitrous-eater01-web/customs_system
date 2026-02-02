import { addShipmentNoteAPI, fetchShipmentNotes } from "./backend_ops.js";

export async function refreshShipmentNotes(shipmentId) {
  const out = document.getElementById("shipment-notes-list");
  if (!out) return;

  out.textContent = "Loading notes...";

  const res = await fetchShipmentNotes(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load notes.";
    return;
  }

  const notes = res.data.notes || [];

  out.innerHTML = notes
    .map((n) => {
      const ts = n.timestamp || "n/a";
      const user = n.user || "Unknown";
      const text = n.text || "";
      return `
        <div class="note-row">
          <div class="note-meta">${ts} — ${user}</div>
          <div class="note-text">${text}</div>
        </div>
      `;
    })
    .join("");
}

export async function submitShipmentNote(shipmentId) {
  const input = document.getElementById("shipment-note-input");
  if (!input) return;

  const text = input.value.trim();
  if (!text) return;

  input.value = "";

  const res = await addShipmentNoteAPI(shipmentId, text);
  if (!res.ok) {
    alert("Failed to save note.");
    return;
  }

  refreshShipmentNotes(shipmentId);
}
