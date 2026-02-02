import {
    fetchOpsCopilotActions,
    fetchOpsCopilotSummary,
} from "./backend_ops.js";
import { getBufferedEvents, onEvent } from "./event_bus.js";

let autoMode = false;
let lastSummary = null;

export function enableAutoCopilot() {
  if (autoMode) return;
  autoMode = true;
  onEvent(handleEvent);
}

export function disableAutoCopilot() {
  autoMode = false;
}

async function handleEvent(evt) {
  if (!autoMode) return;
  const recent = getBufferedEvents().slice(0, 200);
  const payload = { kind: "auto", events: recent };

  const res = await fetchOpsCopilotSummary(payload);
  if (!res.ok || !res.data) return;
  lastSummary = res.data.summary || null;

  const actionRes = await fetchOpsCopilotActions({ events: recent });
  if (!actionRes.ok || !actionRes.data) return;

  const actions = actionRes.data.actions || [];
  if (window.showToast && actions.length) {
    window.showToast(
      `Ops Copilot suggests ${actions.length} action(s)`,
      "info",
    );
  }
}

export function getLastAutoSummary() {
  return lastSummary;
}
