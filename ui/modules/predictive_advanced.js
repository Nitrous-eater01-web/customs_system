// Real implementation of the Advanced Prediction engine.
// Supports multi-variable models, custom compute functions,
// and dispatches events so predictive UI components can update.

export async function runAdvancedPrediction(config) {
  if (!config || typeof config !== "object") {
    throw new Error("runAdvancedPrediction: config must be an object");
  }

  const { id, name, variables = {}, model = null } = config;

  if (!id || !name) {
    throw new Error(
      "runAdvancedPrediction: missing required fields (id, name)",
    );
  }

  // If a custom model function is provided, use it.
  // Otherwise, fall back to a deterministic multi-variable baseline.
  let result;
  if (typeof model === "function") {
    result = await model(variables);
  } else {
    // Baseline multi-variable model:
    // Weighted sum of numeric variables + complexity factor.
    const numericValues = Object.values(variables).filter(
      (v) => typeof v === "number",
    );
    const nonNumericValues = Object.values(variables).filter(
      (v) => typeof v !== "number",
    );

    const weightedScore = numericValues.reduce((acc, v, idx) => {
      const weight = 1 + idx * 0.1; // slight increasing weight per variable
      return acc + v * weight;
    }, 0);

    result = {
      score: weightedScore,
      complexity: nonNumericValues.length,
      variables,
    };
  }

  // Dispatch event so advanced predictive panels can update
  const event = new CustomEvent("predictive-advanced-result", {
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
    message: "Advanced prediction executed successfully.",
  };
}
// ui/modules/predictive_advanced.js

// Re-export the advanced predictive renderer so app.js can import it cleanly.
export { renderPredictiveAdvanced } from "./predictive/advanced.js";
