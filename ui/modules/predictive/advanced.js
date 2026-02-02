// Canonical renderer for the Advanced Predictive Analytics panel.
// Renders the advanced prediction result or placeholder UI into a container.

export function renderPredictiveAdvanced(result, container) {
  if (!container) {
    throw new Error("renderPredictiveAdvanced: container is required");
  }

  if (!result || typeof result !== "object") {
    container.innerHTML = `
      <div class="predictive-advanced">
        <h3>Advanced Prediction</h3>
        <p>No advanced prediction data available.</p>
      </div>
    `;
    return;
  }

  const { score, complexity, variables = {} } = result;

  container.innerHTML = `
    <div class="predictive-advanced">
      <h3>Advanced Prediction</h3>

      <div class="section">
        <strong>Score:</strong>
        <span>${score}</span>
      </div>

      <div class="section">
        <strong>Complexity:</strong>
        <span>${complexity}</span>
      </div>

      <div class="section">
        <strong>Variables:</strong>
        <ul>
          ${Object.entries(variables)
            .map(([key, value]) => `<li><strong>${key}:</strong> ${value}</li>`)
            .join("")}
        </ul>
      </div>
    </div>
  `;
}
import { fetchPredictiveAdvanced } from "../backend_ops.js";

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
