export function initBriefing() {
  console.log("[Briefing] initBriefing called");

  const container = document.getElementById("briefing-panel-content");
  if (!container) {
    console.warn("[Briefing] #briefing-panel-content not found");
    return;
  }

  if (!container.dataset.initialized) {
    container.dataset.initialized = "true";
    // Put your real briefing rendering logic here
    // container.innerHTML = "<p>Executive briefing will render here.</p>";
  }
}
// Executive AI Briefing (moved from app.js)
export async function loadBriefingFromUI() {
  const horizon = document.getElementById("briefing-horizon").value;
  const focusSelect = document.getElementById("briefing-focus");
  const selected = Array.from(focusSelect.options)
    .filter((o) => o.selected)
    .map((o) => o.value);

  const log = document.getElementById("executive-briefing-log");
  const summaryEl = document.getElementById("executive-briefing-summary");
  const detailsEl = document.getElementById("executive-briefing-details");
  const insightsEl = document.getElementById("executive-briefing-insights");
  const riskBarFill = document.querySelector(
    "#executive-briefing-risk-bar .risk-bar-fill",
  );

  if (log) log.textContent = "Loading briefing...\n";
  if (summaryEl) summaryEl.textContent = "";
  if (detailsEl) detailsEl.innerHTML = "";
  if (insightsEl) insightsEl.innerHTML = "";
  if (riskBarFill) riskBarFill.style.width = "0%";

  const result = await loadExecutiveAIBriefing({
    horizon,
    focus: selected,
  });

  if (log) log.textContent += JSON.stringify(result, null, 2);

  if (!result.ok || !result.data) return;

  const data = result.data;

  if (summaryEl && data.summary) {
    summaryEl.textContent = data.summary;
  }

  // Home dashboard integration
  const kpiRisk = document.getElementById("kpi-risk-score");
  if (kpiRisk && typeof data.risk_score === "number") {
    kpiRisk.textContent = `${Math.round(data.risk_score)}%`;
  }

  const activity = document.getElementById("home-activity-log");
  if (activity && Array.isArray(data.insights) && data.insights.length > 0) {
    const li = document.createElement("li");
    li.textContent = `${new Date().toLocaleTimeString()} — Briefing loaded: ${data.insights[0]}`;
    activity.prepend(li);
  }

  if (Array.isArray(data.insights) && insightsEl) {
    data.insights.forEach((insight) => {
      const li = document.createElement("li");
      li.textContent = insight;
      insightsEl.appendChild(li);
    });
  }

  if (typeof data.risk_score === "number" && riskBarFill) {
    const clamped = Math.max(0, Math.min(100, data.risk_score));
    riskBarFill.style.width = clamped + "%";
  }

  if (detailsEl && Array.isArray(data.sections)) {
    data.sections.forEach((section) => {
      const card = document.createElement("div");
      card.className = "briefing-card";

      const itemsHtml = Array.isArray(section.items)
        ? `<ul>${section.items.map((i) => `<li>${i}</li>`).join("")}</ul>`
        : "";

      card.innerHTML = `
        <h4>${section.title || "Section"}</h4>
        <p>${section.description || ""}</p>
        ${itemsHtml}
      `;

      detailsEl.appendChild(card);
    });
  }
}
