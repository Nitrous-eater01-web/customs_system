// Canonical API config used across UI modules.
// If you have a real API object, replace the placeholder below.
const API = window.API || {
  baseUrl: typeof BASE_URL !== "undefined" ? BASE_URL : "/",
  get: async (path, opts = {}) =>
    fetch(path, opts)
      .then((r) => r.json())
      .catch(() => null),
  post: async (path, body, opts = {}) =>
    fetch(path, {
      method: "POST",
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
      ...opts,
    })
      .then((r) => r.json())
      .catch(() => null),
};
window.API = window.API || API;
export { API };
