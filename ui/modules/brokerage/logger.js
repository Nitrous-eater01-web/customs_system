// ui/modules/brokerage/logger.js

// Canonical placeholder logger for the Brokerage domain.
// Provides a consistent logging surface for all Brokerage modules.

export const logger = {
  info: (...args) => console.info("[BROKERAGE]", ...args),
  warn: (...args) => console.warn("[BROKERAGE]", ...args),
  error: (...args) => console.error("[BROKERAGE]", ...args),
};
