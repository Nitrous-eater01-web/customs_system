import {
    postMultiAgentOrchestration,
    postTimelineAutomation,
} from "./backend_ops.js";

export async function runTimelineAutomation() {
  const input = document.getElementById("timeline-automation-input");
  const payload = { script: input ? input.value : "" };

  const res = await postTimelineAutomation(payload);
  if (window.showToast) {
    if (res.ok) window.showToast("Timeline automation executed", "success");
    else window.showToast("Timeline automation failed", "error");
  }
}

export async function runMultiAgentOrchestration() {
  const agentSelect = document.getElementById("agent-controls-select");
  const modeEl = document.getElementById("agent-orchestration-mode");
  const payload = {
    agents: agentSelect
      ? Array.from(agentSelect.selectedOptions).map((o) => o.value)
      : [],
    mode: modeEl ? modeEl.value : "cooperate",
  };

  const res = await postMultiAgentOrchestration(payload);
  if (window.showToast) {
    if (res.ok)
      window.showToast("Multi-agent orchestration started", "success");
    else window.showToast("Multi-agent orchestration failed", "error");
  }
}
