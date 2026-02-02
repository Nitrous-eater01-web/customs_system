// Temporary shim to provide missing globals used across the UI.
// Replace with real implementations as you restore modules.
const API = {
  baseUrl: "/",
  get: async (p) =>
    fetch(p)
      .then((r) => r.json())
      .catch(() => null),
  post: async (p, b) =>
    fetch(p, { method: "POST", body: JSON.stringify(b) })
      .then((r) => r.json())
      .catch(() => null),
};
async function authFetch(url, opts = {}) {
  try {
    return await fetch(url, opts);
  } catch (e) {
    return Promise.reject(e);
  }
}
async function fetchShipmentHeader(id) {
  return null;
}
function renderUnifiedShipmentHeader() {
  /* noop placeholder */
}
function renderShipmentActions() {
  /* noop placeholder */
}
function refreshShipmentSLA() {
  /* noop placeholder */
}

// expose to window for legacy global usage
window.API = window.API || API;
window.authFetch = window.authFetch || authFetch;
window.fetchShipmentHeader = window.fetchShipmentHeader || fetchShipmentHeader;
window.renderUnifiedShipmentHeader =
  window.renderUnifiedShipmentHeader || renderUnifiedShipmentHeader;
window.renderShipmentActions =
  window.renderShipmentActions || renderShipmentActions;
window.refreshShipmentSLA = window.refreshShipmentSLA || refreshShipmentSLA;

export { API, authFetch, fetchShipmentHeader };
