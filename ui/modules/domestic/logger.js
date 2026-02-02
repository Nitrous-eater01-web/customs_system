// ui/modules/domestic/logger.js

export function log(message, level = "info") {
  const prefix = "[DOMESTIC]";
  const timestamp = new Date().toISOString();

  if (console[level]) {
    console[level](`${timestamp} ${prefix} ${message}`);
  } else {
    console.log(`${timestamp} ${prefix} ${message}`);
  }
}
// ui/modules/domestic/logger.js

// Canonical placeholder logger for the Domestic domain.
// Provides a consistent logging surface for all Domestic modules.

export const logger = {
  info: (...args) => console.info("[DOMESTIC]", ...args),
  warn: (...args) => console.warn("[DOMESTIC]", ...args),
  error: (...args) => console.error("[DOMESTIC]", ...args),
};
