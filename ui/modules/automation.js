export function initAutomation() {
  console.log("[Automation] initAutomation called");

  const container = document.getElementById("automation-panel-content");
  if (!container) {
    console.warn("[Automation] #automation-panel-content not found");
    return;
  }

  if (!container.dataset.initialized) {
    container.dataset.initialized = "true";
    // Render your automation rules UI here
    // container.innerHTML = "<p>Automation rules UI will render here.</p>";
  }
}
function logHomeActivity(message) {
  const list = document.getElementById("home-activity-log");
  if (!list) return;
  const li = document.createElement("li");
  li.textContent = `${new Date().toLocaleTimeString()} — ${message}`;
  list.prepend(li);
}
// Automation Rule Builder (moved from app.js)
export async function submitAutomationRule(event) {
  if (event && event.preventDefault) event.preventDefault();

  const log = document.getElementById("automation-rule-log");
  const preview = document.getElementById("automation-rule-preview");
  const history = document.getElementById("automation-rule-history");

  if (log) log.textContent = "Submitting rule...\n";

  const name = document.getElementById("rule-name").value.trim();
  const triggerType = document.getElementById("rule-trigger-type").value;
  const threshold = parseInt(
    document.getElementById("rule-threshold").value || "30",
    10,
  );
  const actionType = document.getElementById("rule-action-type").value;
  const actionTarget = document
    .getElementById("rule-action-target")
    .value.trim();
  const conditions =
    document.getElementById("rule-conditions")?.value.trim() || "";
  const dryRun = !!document.getElementById("rule-dry-run")?.checked;

  const ruleConfig = {
    name,
    trigger: {
      type: triggerType,
      threshold_minutes: threshold,
    },
    action: {
      type: actionType,
      target: actionTarget,
    },
    conditions,
    dry_run: dryRun,
  };

  if (preview) {
    preview.textContent = JSON.stringify(ruleConfig, null, 2);
  }

  const result = await scheduleAutomationRule(ruleConfig);
  if (log) log.textContent += JSON.stringify(result, null, 2);

  const mode = dryRun ? "DRY RUN" : "LIVE";
  const historyEntry = `${new Date().toLocaleTimeString()} — [${mode}] ${name} (${triggerType} → ${actionType})`;

  if (history) {
    const li = document.createElement("li");
    li.textContent = historyEntry;
    history.prepend(li);
  }

  logHomeActivity(`Rule submitted: ${historyEntry}`);

  if (window.showToast) {
    if (result.ok) {
      window.showToast(`Rule \"${name}\" submitted (${mode})`, "success");
    } else {
      window.showToast(`Rule \"${name}\" failed (${mode})`, "error");
    }
  }

  return false;
}
