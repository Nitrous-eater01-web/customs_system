// ui/modules/core/logger.js

// Canonical placeholder logger for the Core domain.
// Provides consistent logging surface for all Core modules.

export const logger = {
  info: (...args) => console.info("[CORE]", ...args),
  warn: (...args) => console.warn("[CORE]", ...args),
  error: (...args) => console.error("[CORE]", ...args),
};
