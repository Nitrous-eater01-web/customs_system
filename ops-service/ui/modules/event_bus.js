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
