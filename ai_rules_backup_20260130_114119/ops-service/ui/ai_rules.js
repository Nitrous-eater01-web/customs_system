/* Placeholder ES module: ai_rules.js
   Exports safe stubs so the app can import this module without parse errors.
   Replace with the real implementation when available.
*/
export function getAiRules() {
  return Promise.resolve([]);
}

export function applyAiRule(rule) {
  console.warn("applyAiRule stub called", rule);
  return Promise.resolve({ ok: true });
}

export async function initAiRules() {
  // safe no-op initialization
  return;
}
