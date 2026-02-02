import { initAiRules, saveAIRulesToBackend } from "./ai_rules_backend.js";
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
  if (typeof initAiRules === "function") {
    window.initAiRules = initAiRules;
    window.initAIRules = initAiRules;
  }
  if (typeof saveAIRules === "function") {
    window.saveAIRules = saveAIRules;
  }
} catch (e) {
  console.warn("expose failed", e);
}
