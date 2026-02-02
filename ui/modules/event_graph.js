import { fetchEventCorrelations, fetchEventGraph } from "./backend_ops.js";

export async function refreshEventGraph() {
  const out = document.getElementById("event-graph-output");
  if (!out) return;
  out.textContent = "Loading event graph...";
  const res = await fetchEventGraph();
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load event graph.";
    return;
  }
  out.textContent = JSON.stringify(res.data, null, 2);
}

export async function refreshEventCorrelations() {
  const out = document.getElementById("event-correlation-output");
  if (!out) return;
  out.textContent = "Loading correlations...";
  const res = await fetchEventCorrelations();
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load correlations.";
    return;
  }
  out.textContent = JSON.stringify(res.data, null, 2);
}
