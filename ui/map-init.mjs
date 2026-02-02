let map;
let routeLayer;

const BASE_COORDS = {
  Dubai: [25.2048, 55.2708],
  Sydney: [-33.8688, 151.2093],
  Hamburg: [53.5511, 9.9937],
  Durban: [-29.8587, 31.0218],
  "Los Angeles": [34.0522, -118.2437],
  Rotterdam: [51.9244, 4.4777],
  Tokyo: [35.6762, 139.6503],
  Singapore: [1.3521, 103.8198],
  "New York": [40.7128, -74.006],
};

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("shipment-map");
  if (!container || typeof L === "undefined") {
    console.warn("Map container or Leaflet not available.");
    return;
  }

  map = L.map("shipment-map", {
    zoomControl: false,
  }).setView([20, 0], 2);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 6,
    minZoom: 2,
  }).addTo(map);

  routeLayer = L.layerGroup().addTo(map);
});

export function highlightShipment(originCoords, destCoords, meta = {}) {
  if (!map || !routeLayer || !originCoords || !destCoords) return;

  routeLayer.clearLayers();

  const line = L.polyline([originCoords, destCoords], {
    color: "#38bdf8",
    weight: 3,
    opacity: 0.9,
  }).addTo(routeLayer);

  const originMarker = L.circleMarker(originCoords, {
    radius: 6,
    color: "#22c55e",
    fillColor: "#22c55e",
    fillOpacity: 1,
  }).addTo(routeLayer);

  const destMarker = L.circleMarker(destCoords, {
    radius: 6,
    color: "#f97316",
    fillColor: "#f97316",
    fillOpacity: 1,
  }).addTo(routeLayer);

  const { id, origin, destination, etd, eta, status, mode } = meta;

  const popupHtml = `
    <div class="cc-map-popup">
      <div class="cc-map-popup-id">${id || ""}</div>
      <div>${origin || ""} → ${destination || ""}</div>
      <div>ETD: ${etd || "-"} | ETA: ${eta || "-"}</div>
      <div>Status: ${status || "-"} | Mode: ${mode || "-"}</div>
    </div>
  `;

  destMarker.bindPopup(popupHtml).openPopup();
  map.fitBounds(line.getBounds(), { padding: [40, 40] });
}

export function getCoordsForCity(name) {
  return BASE_COORDS[name] || null;
}
