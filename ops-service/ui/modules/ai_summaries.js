import { fetchAISummary } from "./backend_ops.js";

async function updateSummary(kind, sourceSelector, targetId) {
  const source = document.querySelector(sourceSelector);
  const target = document.getElementById(targetId);
  if (!target) return;

  target.textContent = "Generating AI summary...";
  const payload = {
    text: source ? source.value || source.textContent || "" : "",
  };

  const res = await fetchAISummary(kind, payload);

  if (!res.ok || !res.data || !res.data.summary) {
    target.textContent = "Failed to generate summary.";
    window.showToast &&
      window.showToast(`AI summary failed for ${kind}`, "error");
    return;
  }

  target.textContent = res.data.summary;
  window.showToast &&
    window.showToast(`AI summary updated for ${kind}`, "success");
}

export function generateCaseSummaryAI() {
  return updateSummary(
    "case",
    "#case-summary-input, #case-summary-text",
    "case-summary-ai",
  );
}

export function generateShipwormScoreAI() {
  return updateSummary(
    "shipworm-score",
    "#shipworm-score-input, #shipworm-score-text",
    "shipworm-score-ai",
  );
}

export function generateClockwiseShiftingAI() {
  return updateSummary(
    "clockwise-shifting",
    "#clockwise-input, #clockwise-text",
    "clockwise-ai",
  );
}
