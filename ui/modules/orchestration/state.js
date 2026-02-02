// Canonical renderer for the Orchestration State panel.
// Renders the current orchestration state into a target DOM element.

export function renderOrchestrationState(state, container) {
  if (!container) {
    throw new Error("renderOrchestrationState: container is required");
  }

  if (!state || typeof state !== "object") {
    container.innerHTML = "<p>No orchestration state available.</p>";
    return;
  }

  const {
    activeTimeline,
    lastRun,
    pendingSteps = [],
    completedSteps = [],
  } = state;

  container.innerHTML = `
    <div class="orchestration-state">
      <h3>Orchestration State</h3>

      <div class="state-section">
        <strong>Active Timeline:</strong>
        <span>${activeTimeline || "None"}</span>
      </div>

      <div class="state-section">
        <strong>Last Run:</strong>
        <span>${lastRun || "Never"}</span>
      </div>

      <div class="state-section">
        <strong>Pending Steps:</strong>
        <ul>
          ${pendingSteps.map((step) => `<li>${step.id || "unknown"} — ${step.action}</li>`).join("")}
        </ul>
      </div>

      <div class="state-section">
        <strong>Completed Steps:</strong>
        <ul>
          ${completedSteps.map((step) => `<li>${step.id || "unknown"} — ${step.action}</li>`).join("")}
        </ul>
      </div>
    </div>
  `;
}
import { fetchOrchestrationState } from "../backend_ops.js";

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
