import { fetchOrchestrationState } from "./backend_ops.js";

export async function refreshOrchestrationState() {
  const out = document.getElementById("orchestration-state-output");
  if (!out) return;
  out.textContent = "Loading orchestration state...";
  const res = await fetchOrchestrationState();
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load orchestration state.";
    return;
  }
  out.textContent = JSON.stringify(res.data, null, 2);
}
