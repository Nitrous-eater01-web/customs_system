import { fetchLiveMapEntities } from "./backend_ops.js";

export async function refreshLiveMap() {
  const out = document.getElementById("live-map-output");
  if (!out) return;

  out.textContent = "Loading live entities...";

  const res = await fetchLiveMapEntities();
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load live map entities.";
    return;
  }

  const entities = res.data.entities || [];

  out.textContent = entities
    .map((e) => {
      const type = e.type || "entity";
      const id = e.id || "unknown";
      const lat = e.lat != null ? e.lat : "n/a";
      const lon = e.lon != null ? e.lon : "n/a";
      const eta = e.eta || "n/a";
      return `${type} ${id} @ (${lat}, ${lon}) — ETA: ${eta}`;
    })
    .join("\n");
}
