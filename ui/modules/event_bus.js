export function initAlerts() {
  console.log("[Alerts] initAlerts called");

  const container = document.getElementById("alerts-panel-content");
  if (!container) {
    console.warn("[Alerts] #alerts-panel-content not found");
    return;
  }

  if (!container.dataset.initialized) {
    container.dataset.initialized = "true";
    // Render your alerts/exceptions UI here
    // container.innerHTML = "<p>Alerts & exceptions UI will render here.</p>";
  }
}
import { fetchEventReplay, subscribeEventBus } from "./backend_ops.js";

const listeners = [];
const buffer = [];
const MAX_BUFFER = 500;
let es = null;

export function startEventBus() {
  if (es) return;
  es = subscribeEventBus((evt) => {
    buffer.push(evt);
    if (buffer.length > MAX_BUFFER) buffer.shift();
    listeners.forEach((fn) => fn(evt));
  });
}

export function onEvent(fn) {
  listeners.push(fn);
}

export function getBufferedEvents() {
  return buffer.slice().reverse();
}

export async function replayEvents(params) {
  return fetchEventReplay(params);
}
