// Storage key for orchestration rules
const STORAGE_KEY = "orchestration_rules";

// Load orchestration rules from persistent storage.
// Returns an array of rule objects.
export function loadOrchestrationRules() {
  const raw = localStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return {
      ok: true,
      rules: [],
      message: "No orchestration rules found; returning empty list.",
    };
  }

  try {
    const rules = JSON.parse(raw);
    return {
      ok: true,
      rules,
      message: "Orchestration rules loaded successfully.",
    };
  } catch (err) {
    console.error("Failed to parse orchestration rules:", err);
    return {
      ok: false,
      rules: [],
      message: "Failed to parse orchestration rules.",
    };
  }
}

// Save orchestration rules coming from the UI editor.
// Accepts an array of rule objects.
export function saveOrchestrationRulesFromUI(rules) {
  if (!Array.isArray(rules)) {
    throw new Error("saveOrchestrationRulesFromUI: rules must be an array");
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));

  const event = new CustomEvent("orchestration-rules-updated", {
    detail: {
      rules,
      timestamp: Date.now(),
    },
  });

  window.dispatchEvent(event);

  return {
    ok: true,
    saved: true,
    count: rules.length,
    message: "Orchestration rules saved and update event dispatched.",
  };
}
// ui/modules/orchestration_rules.js

// Re-export the orchestration rules renderer so app.js can import it cleanly.
export { renderOrchestrationRules } from "./orchestration/rules.js";
