export function initAIRules() {
  console.log("[AI Rules] initAIRules called");

  const container = document.getElementById("ai-rules-panel-content");
  if (!container) {
    console.warn("[AI Rules] #ai-rules-panel-content not found");
    return;
  }

  if (!container.dataset.initialized) {
    container.dataset.initialized = "true";
    // Render your AI rules UI here
    // container.innerHTML = "<p>AI rules & brand voice UI will render here.</p>";
  }
}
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
