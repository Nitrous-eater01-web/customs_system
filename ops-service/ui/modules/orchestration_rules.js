import {
    fetchOrchestrationRules,
    saveOrchestrationRules,
} from "./backend_ops.js";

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
