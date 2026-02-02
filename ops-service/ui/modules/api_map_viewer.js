import { fetchAPIMap } from "./backend_ops.js";

export async function loadAPIMap() {
  const root = document.getElementById("api-map-table");
  if (!root) return;
  root.textContent = "Loading API map...";

  const res = await fetchAPIMap();
  if (!res.ok || !res.data || !Array.isArray(res.data.endpoints)) {
    root.textContent = "Failed to load API map.";
    window.showToast && window.showToast("Failed to load API map", "error");
    return;
  }

  const table = document.createElement("table");
  table.className = "api-map-table";
  const thead = document.createElement("thead");
  thead.innerHTML =
    "<tr><th>Method</th><th>Path</th><th>Status</th><th>Latency (ms)</th></tr>";
  table.appendChild(thead);

  const tbody = document.createElement("tbody");
  res.data.endpoints.forEach((ep) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${ep.method || "GET"}</td>
      <td>${ep.path || ""}</td>
      <td>${ep.status || "unknown"}</td>
      <td>${ep.latency_ms ?? "-"}</td>
    `;
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);

  root.innerHTML = "";
  root.appendChild(table);
}
