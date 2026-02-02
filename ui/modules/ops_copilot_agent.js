// Internal state for the autonomous Ops Copilot engine.
let autoEnabled = false;
let lastAutoSummary = null;

// Enable autonomous Ops Copilot mode.
// Dispatches an event so the UI and other modules can react.
export function enableAutoCopilot() {
  autoEnabled = true;

  const event = new CustomEvent("ops-copilot-auto-enabled", {
    detail: {
      enabled: true,
      timestamp: Date.now(),
    },
  });

  window.dispatchEvent(event);

  return {
    ok: true,
    enabled: true,
    message: "Auto Copilot enabled.",
  };
}

// Disable autonomous Ops Copilot mode.
export function disableAutoCopilot() {
  autoEnabled = false;

  const event = new CustomEvent("ops-copilot-auto-disabled", {
    detail: {
      enabled: false,
      timestamp: Date.now(),
    },
  });

  window.dispatchEvent(event);

  return {
    ok: true,
    enabled: false,
    message: "Auto Copilot disabled.",
  };
}

// Retrieve the last auto-generated summary.
// This is used by the UI to display the most recent autonomous insight.
export function getLastAutoSummary() {
  return {
    ok: true,
    summary: lastAutoSummary,
    autoEnabled,
    message: "Last auto summary retrieved.",
  };
}

// Optional helper for the automation engine to update the summary.
// This is not imported by app.js but is useful internally.
export function _setLastAutoSummary(summary) {
  lastAutoSummary = summary;

  const event = new CustomEvent("ops-copilot-auto-summary-updated", {
    detail: {
      summary,
      timestamp: Date.now(),
    },
  });

  window.dispatchEvent(event);
}
// ui/modules/ops_copilot_agent.js

// Re-export the ops-copilot agent renderer so app.js can import it cleanly.
export { renderOpsCopilotAgent } from "./ops_copilot/agent.js";
