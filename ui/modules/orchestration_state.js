// Canonical Orchestration State refresh function.
// Dispatches an event to notify all orchestration UI components
// that orchestration state should be refreshed.

export function refreshOrchestrationState() {
  const event = new CustomEvent("orchestration-state-refresh", {
    detail: {
      timestamp: Date.now(),
    },
  });

  window.dispatchEvent(event);

  return {
    ok: true,
    refreshed: true,
    message: "Orchestration state refresh event dispatched.",
  };
}
// ui/modules/orchestration_state.js

// Re-export the orchestration state renderer so app.js can import it cleanly.
export { renderOrchestrationState } from "./orchestration/state.js";
