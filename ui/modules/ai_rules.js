// Temporary stub: simulate backend save
export async function saveAIRulesToBackend(payload) {
  return {
    ok: true,
    saved: payload,
    message: "Stubbed saveAIRulesToBackend executed",
  };
}

// Temporary stub: no-op initializer
export function initAIRules() {
  // Placeholder for future initialization logic
}
import * as logger from "./logger.js";
export async function saveAIRules() {
  const principles =
    document.getElementById("ai-rules-principles")?.value || "";
  const voice = document.getElementById("ai-rules-voice")?.value || "";
  const behavior = document.getElementById("ai-rules-behavior")?.value || "";
  const log = document.getElementById("ai-rules-log");

  const payload = {
    saved_at: new Date().toISOString(),
    principles,
    voice,
    behavior,
  };

  if (log) log.textContent = "Saving...\n";

  const result = await saveAIRulesToBackend(payload);

  if (log) log.textContent += JSON.stringify(result, null, 2);

  if (window.showToast) {
    if (result.ok) {
      window.showToast("AI rules saved", "success");
    } else {
      window.showToast("Failed to save AI rules", "error");
    }
  }
}

// DEBUG: expose exports to window for manual testing
try {
  if (typeof initAIRules === "function") window.initAIRules = initAIRules;
  if (typeof saveAIRules === "function") window.saveAIRules = saveAIRules;
} catch (e) {
  logger.warn("expose failed", e);
}
