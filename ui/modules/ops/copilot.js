import { fetchOpsCopilotSummary } from "./backend_ops.js";
import { getBufferedEvents } from "./event_bus.js";

export async function refreshOpsCopilot(kind = "live") {
  const out = document.getElementById("ops-copilot-output");
  if (!out) return;
  out.textContent = "Thinking...";
  const recent = getBufferedEvents().slice(0, 100);
  const payload = { kind, events: recent };
  const res = await fetchOpsCopilotSummary(payload);
  if (!res.ok || !res.data) {
    out.textContent = "Ops Copilot failed.";
    return;
  }
  out.textContent = res.data.summary || JSON.stringify(res.data, null, 2);
}
