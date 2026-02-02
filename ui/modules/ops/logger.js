// ui/modules/ops/logger.js

// Canonical named-export logger for the Ops domain.
// Matches the expected API surface across all modules.

export function info(...args) {
  console.info("[OPS]", ...args);
}

export function warn(...args) {
  console.warn("[OPS]", ...args);
}

export function error(...args) {
  console.error("[OPS]", ...args);
}
