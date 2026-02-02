import { initCharts, updateChartsForShipment } from "/charts.mjs";
import { getCoordsForCity, highlightShipment } from "/map-init.mjs";

const COUNTRY_FLAGS = {
  China: "🇨🇳",
  Australia: "🇦🇺",
  USA: "🇺🇸",
  Germany: "🇩🇪",
  UK: "🇬🇧",
  Singapore: "🇸🇬",
  Japan: "🇯🇵",
  Netherlands: "🇳🇱",
  "South Africa": "🇿🇦",
};

function guessFlag(city) {
  if (!city) return "";
  const name = city.toLowerCase();
  if (name.includes("shanghai") || name.includes("shenzhen"))
    return COUNTRY_FLAGS.China;
  if (name.includes("sydney")) return COUNTRY_FLAGS.Australia;
  if (
    name.includes("los angeles") ||
    name.includes("new york") ||
    name.includes("chicago")
  )
    return COUNTRY_FLAGS.USA;
  if (name.includes("hamburg") || name.includes("munich"))
    return COUNTRY_FLAGS.Germany;
  if (name.includes("rotterdam")) return COUNTRY_FLAGS.Netherlands;
  if (name.includes("durban")) return COUNTRY_FLAGS["South Africa"];
  if (name.includes("tokyo")) return COUNTRY_FLAGS.Japan;
  if (name.includes("singapore")) return COUNTRY_FLAGS.Singapore;
  if (name.includes("felixstowe")) return COUNTRY_FLAGS.UK;
  return "";
}

async function loadShipmentCSV() {
  const response = await fetch("/mock_shipment_tracker.csv");
  const text = await response.text();
  const rows = text.trim().split("\n").slice(1);

  return rows.map((line) => {
    const [id, origin, destination, etd, eta, status, mode] = line
      .split(",")
      .map((v) => v.replace(/<[^>]*>/g, "").trim());

    return { id, origin, destination, etd, eta, status, mode };
  });
}

function renderShipmentTable(data) {
  const container = document.getElementById("shipment-table");
  if (!container) return;

  container.innerHTML = `
    <table class="cc-table">
      <thead>
        <tr>
          <th>Shipment</th>
          <th>Origin</th>
          <th>Destination</th>
          <th>ETD</th>
          <th>ETA</th>
          <th>Status</th>
          <th>Mode</th>
        </tr>
      </thead>
      <tbody>
        ${data
          .map((s) => {
            const originFlag = guessFlag(s.origin);
            const destFlag = guessFlag(s.destination);
            return `
          <tr class="cc-shipment-row"
              data-id="${s.id}"
              data-origin="${s.origin}"
              data-dest="${s.destination}"
              data-etd="${s.etd}"
              data-eta="${s.eta}"
              data-status="${s.status}"
              data-mode="${s.mode}">
            <td>${s.id}</td>
            <td>${originFlag} ${s.origin}</td>
            <td>${destFlag} ${s.destination}</td>
            <td>${s.etd}</td>
            <td>${s.eta}</td>
            <td><span class="cc-status-badge cc-status-${s.status
              .toLowerCase()
              .replace(/\s+/g, "-")}">${s.status}</span></td>
            <td>${s.mode}</td>
          </tr>`;
          })
          .join("")}
      </tbody>
    </table>
  `;

  container.querySelectorAll(".cc-shipment-row").forEach((row) => {
    row.addEventListener("click", () => {
      const origin = row.dataset.origin;
      const dest = row.dataset.dest;

      const originCoords = getCoordsForCity(origin);
      const destCoords = getCoordsForCity(dest);

      highlightShipment(originCoords, destCoords, {
        id: row.dataset.id,
        origin,
        destination: dest,
        etd: row.dataset.etd,
        eta: row.dataset.eta,
        status: row.dataset.status,
        mode: row.dataset.mode,
      });

      const event = new CustomEvent("shipment:selected", {
        detail: {
          id: row.dataset.id,
          origin,
          destination: dest,
          etd: row.dataset.etd,
          eta: row.dataset.eta,
          status: row.dataset.status,
          mode: row.dataset.mode,
        },
      });
      window.dispatchEvent(event);
      updateChartsForShipment({
        id: row.dataset.id,
        origin,
        destination: dest,
        etd: row.dataset.etd,
        eta: row.dataset.eta,
        status: row.dataset.status,
        mode: row.dataset.mode,
      });
    });
  });
}

let ALL_SHIPMENTS = [];

document.addEventListener("DOMContentLoaded", async () => {
  ALL_SHIPMENTS = await loadShipmentCSV();
  renderShipmentTable(ALL_SHIPMENTS);
  wireFilters();
  initCharts(ALL_SHIPMENTS);
});

function wireFilters() {
  const container = document.querySelector(".cc-filters");
  if (!container) return;

  container.querySelectorAll("button[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const type = btn.dataset.filter;
      let filtered = ALL_SHIPMENTS;

      const now = new Date();

      if (type === "departing") {
        filtered = ALL_SHIPMENTS.filter((s) => isThisWeek(s.etd, now));
      } else if (type === "arriving") {
        filtered = ALL_SHIPMENTS.filter((s) => isThisWeek(s.eta, now));
      } else if (type === "in-transit") {
        filtered = ALL_SHIPMENTS.filter((s) =>
          ["In Transit", "Departed"].includes(s.status),
        );
      }

      renderShipmentTable(filtered);
    });
  });
}

function isThisWeek(dateStr, now) {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  const diff = (d - now) / (1000 * 60 * 60 * 24);
  return diff >= 0 && diff <= 7;
}
