// ui/state_persistence.js
// Minimal placeholder for state persistence logic.
// Replace with real implementation when ready.

export function saveState(key, value) {
  console.log(`state_persistence.js: saveState('${key}') placeholder`);
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn("state_persistence.js: saveState error", err);
  }
}

export function loadState(key, defaultValue = null) {
  console.log(`state_persistence.js: loadState('${key}') placeholder`);
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : defaultValue;
  } catch (err) {
    console.warn("state_persistence.js: loadState error", err);
    return defaultValue;
  }
}

export function clearState(key) {
  console.log(`state_persistence.js: clearState('${key}') placeholder`);
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.warn("state_persistence.js: clearState error", err);
  }
}
