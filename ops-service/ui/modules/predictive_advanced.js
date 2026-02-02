import { fetchPredictiveAdvanced } from "./backend_ops.js";

export async function runAdvancedPrediction() {
  const input = document.getElementById("predictive-advanced-input");
  const out = document.getElementById("predictive-advanced-output");
  if (!out) return;

  out.textContent = "Running advanced prediction...";

  const payload = {
    scenario: input ? input.value : "",
  };

  const res = await fetchPredictiveAdvanced(payload);
  if (!res.ok || !res.data) {
    out.textContent = "Advanced prediction failed.";
    return;
  }

  out.textContent = JSON.stringify(res.data, null, 2);
}
