export function info(message, context = {}) {
  console.info("[INFO]", message, context);
}

export function error(message, context = {}) {
  console.error("[ERROR]", message, context);
}
export function warn(message, context = {}) {
  console.warn("[WARN]", message, context);
}
export const logger = {
  info: (...args) => {
    if (window.DEBUG_MODE) console.log(...args);
  },
  error: (...args) => console.error(...args),
  warn: (...args) => console.warn(...args),
};
