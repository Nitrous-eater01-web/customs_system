// Canonical renderer for the Orchestration Rules panel.
// Renders a list of orchestration rules into a target DOM container.

export function renderOrchestrationRules(rules, container) {
  if (!container) {
    throw new Error("renderOrchestrationRules: container is required");
  }

  if (!Array.isArray(rules)) {
    container.innerHTML = "<p>No orchestration rules available.</p>";
    return;
  }

  container.innerHTML = `
    <div class="orchestration-rules">
      <h3>Orchestration Rules</h3>

      <ul class="rules-list">
        ${rules
          .map((rule) => {
            const id = rule.id || "unnamed-rule";
            const name = rule.name || "Unnamed Rule";
            const trigger = rule.trigger || "No trigger";
            const actions = Array.isArray(rule.actions)
              ? rule.actions.join(", ")
              : "No actions";

            return `
              <li class="rule-item">
                <strong>${name}</strong> <span class="rule-id">(${id})</span>
                <div><strong>Trigger:</strong> ${trigger}</div>
                <div><strong>Actions:</strong> ${actions}</div>
              </li>
            `;
          })
          .join("")}
      </ul>
    </div>
  `;
}
import {
    fetchOrchestrationRules,
    saveOrchestrationRules,
} from "../backend_ops.js";

// Returns rules as a string (JSON) or throws
export async function loadOrchestrationRules() {
  const res = await fetchOrchestrationRules();
  if (!res.ok || !res.data) {
    throw new Error("Failed to load rules.");
  }
  return JSON.stringify(res.data, null, 2);
}

// Accepts rules string (JSON), parses and saves, throws on error
export async function saveOrchestrationRulesFromUI(rulesString) {
  let payload;
  try {
    payload = JSON.parse(rulesString || "{}");
  } catch {
    throw new Error("Invalid JSON.");
  }
  const res = await saveOrchestrationRules(payload);
  if (!res.ok) {
    throw new Error("Failed to save rules.");
  }
  return true;
}
