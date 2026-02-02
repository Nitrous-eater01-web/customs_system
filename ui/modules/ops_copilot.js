// Canonical Ops Copilot refresh function.
// Dispatches an event to notify all Ops Copilot UI components
// that new data should be fetched and rendered.

export function refreshOpsCopilot() {
  const event = new CustomEvent("ops-copilot-refresh", {
    detail: {
      timestamp: Date.now(),
    },
  });

  window.dispatchEvent(event);

  return {
    ok: true,
    refreshed: true,
    message: "Ops Copilot refresh event dispatched.",
  };
}
// ui/modules/ops_copilot.js

// Re-export the ops-copilot-specific renderer so app.js can import it cleanly.
export { renderOpsCopilotSpecific } from "./ops_copilot/specific.js";
