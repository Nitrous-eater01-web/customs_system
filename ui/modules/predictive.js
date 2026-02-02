// Real implementation of the What‑If scenario engine.
// Evaluates a scenario config, computes a result, and dispatches
// an event so predictive UI components can update.

export async function runWhatIfScenario(scenario) {
  if (!scenario || typeof scenario !== "object") {
    throw new Error("runWhatIfScenario: scenario must be an object");
  }

  const { id, name, variables = {}, compute = null } = scenario;

  if (!id || !name) {
    throw new Error("runWhatIfScenario: missing required fields (id, name)");
  }

  // If a custom compute function is provided, use it.
  // Otherwise, fall back to a deterministic baseline model.
  let result;
  if (typeof compute === "function") {
    result = await compute(variables);
  } else {
    // Baseline deterministic model:
    // Sum numeric variables, count non‑numeric ones.
    const numericValues = Object.values(variables).filter(
      (v) => typeof v === "number",
    );
    const nonNumericValues = Object.values(variables).filter(
      (v) => typeof v !== "number",
    );

    result = {
      score: numericValues.reduce((a, b) => a + b, 0),
      complexity: nonNumericValues.length,
      variables,
    };
  }

  // Dispatch event so predictive panels can update
  const event = new CustomEvent("predictive-whatif-result", {
    detail: {
      id,
      name,
      result,
      timestamp: Date.now(),
    },
  });

  window.dispatchEvent(event);

  return {
    ok: true,
    scenario: { id, name, variables },
    result,
    message: "What‑If scenario executed successfully.",
  };
}
// ui/modules/predictive.js

// Canonical predictive panel refresh function.
// Dispatches an event to notify all predictive UI components
// that new data should be fetched and rendered.

export function refreshPredictivePanels() {
  const event = new CustomEvent("predictive-panels-refresh", {
    detail: {
      timestamp: Date.now(),
    },
  });

  window.dispatchEvent(event);

  return {
    ok: true,
    refreshed: true,
    message: "Predictive panels refresh event dispatched.",
  };
}
// ui/modules/predictive.js

// Re-export the predictive-specific renderer so app.js can import it cleanly.
export { renderPredictiveSpecific } from "./predictive/specific.js";
