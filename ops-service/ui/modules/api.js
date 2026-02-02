import { API_KEYS_BASE, loadApiKeys } from "./api_keys.js";
import { authFetch } from "./auth.js";
// API-related functions modularized from app.js
export async function revokeApiKey(id) {
  if (!confirm("Revoke this API key? This cannot be undone.")) return;

  const res = await authFetch(`${API_KEYS_BASE}/${id}/revoke`, {
    method: "POST",
  });

  if (!res.ok) {
    alert("Failed to revoke API key.");
    return;
  }

  loadApiKeys();
}
