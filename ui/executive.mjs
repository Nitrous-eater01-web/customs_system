document.addEventListener("DOMContentLoaded", () => {
  const executivePanel = document.getElementById("executive-panel");
  if (executivePanel) {
    executivePanel.innerHTML = "Executive Briefing Loaded";
  }
  const execBriefing = document.getElementById("exec-briefing");
  if (execBriefing) {
    execBriefing.innerHTML = `
      <div class="cc-card">
        <strong>Network Status:</strong> Stable<br>
        <strong>On-Time Performance:</strong> 87%<br>
        <strong>Risks:</strong> 2 shipments delayed (weather)
      </div>
    `;
  }

  const aiRules = document.getElementById("ai-rules");
  if (aiRules) {
    aiRules.innerHTML = `
      <div class="cc-card">
        <strong>Automation Rules Active:</strong> 14<br>
        <strong>High Priority:</strong> 3<br>
        <strong>Last Trigger:</strong> 12 minutes ago
      </div>
    `;
  }

  window.addEventListener("shipment:selected", (evt) => {
    const s = evt.detail;
    const container = document.getElementById("executive-briefing-content");
    if (!container) return;

    container.innerHTML = `
      <div class="cc-briefing-card">
        <div class="cc-briefing-id">${s.id}</div>
        <div class="cc-briefing-route">${s.origin} → ${s.destination}</div>
        <div class="cc-briefing-row">
          <span>ETD: ${s.etd}</span>
          <span>ETA: ${s.eta}</span>
        </div>
        <div class="cc-briefing-row">
          <span>Status: ${s.status}</span>
          <span>Mode: ${s.mode}</span>
        </div>
      </div>
    `;
  });
});
