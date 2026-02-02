import { logger } from "./logger.js";
export {
    loadExecutiveAIBriefing,
    saveAIRulesToBackend,
    scheduleAutomationRule,
    subscribeAgentStatusStream
} from "./core_backend.js";
export function loadReplay() {
  logger.info("loadReplay called (stub)");
}

export function loadStats() {
  logger.info("loadStats called (stub)");
}

export function openDashboard() {
  logger.info("openDashboard called (stub)");
}

export function formatShipmentId(id) {
  return id ? String(id) : "";
}

export function toggleTheme() {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem("dark_mode", isDark ? "1" : "0");
}

export async function logout() {
  logger.info("logout called");
  try {
    const resp = await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    if (!resp.ok) {
      logger.warn(
        "Logout endpoint returned",
        resp.status,
        "- falling back to client-side logout",
      );
    }
  } catch (err) {
    logger.warn(
      "Logout request failed, performing client-side logout only:",
      err,
    );
  }

  // Client-side cleanup
  try {
    localStorage.clear();
  } catch (e) {
    logger.warn("Failed to clear localStorage during logout", e);
  }

  location.href = "/ui/index.html";
}

// Placeholder authenticated fetch wrapper.
// Normalizes API calls and keeps the module graph consistent.
export async function authFetch(url, options = {}) {
  console.warn("[CORE] Placeholder authFetch called:", url, options);

  // Safe placeholder response
  return {
    ok: true,
    data: null,
    message: "authFetch placeholder executed.",
  };
}

export function connectStream() {
  logger.info("connectStream() called");

  const statusEl = document.getElementById("connection-status");
  logger.info("Creating EventSource for /api/events/stream");

  try {
    const source = new EventSource("/api/events/stream", {
      withCredentials: true,
    });

    source.onopen = () => {
      logger.info("SSE connection opened successfully");
      if (statusEl) {
        statusEl.textContent = "Connected";
        statusEl.className = "status connected";
      }
    };

    source.onerror = (err) => {
      logger.error("SSE connection error", err);
      logger.error("Error type:", err.type);
      logger.error("Error code:", err.code);
      if (statusEl) {
        statusEl.textContent = "Disconnected";
        statusEl.className = "status disconnected";
      }
    };
  } catch (err) {
    logger.error("Failed to initialize SSE connection", err);
    if (statusEl) {
      statusEl.textContent = "Error";
      statusEl.className = "status disconnected";
    }
  }
}

export function showPanel(id) {
  document.querySelectorAll(".panel").forEach((p) => {
    p.style.display = "none";
  });
  const target = document.getElementById(id);
  if (target) {
    target.style.display = "block";
  }
}

export function handleGlobalSearch(q) {
  clearTimeout(searchTimeout);
  if (!q.trim()) {
    document.getElementById("global-search-results").classList.add("hidden");
    return;
  }
  searchTimeout = setTimeout(() => runGlobalSearch(q), 200);
}

export async function runGlobalSearch(q) {
  const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
  const data = await res.json();
  renderGlobalSearchResults(data.results);
}

export function renderGlobalSearchResults(results) {
  const el = document.getElementById("global-search-results");
  if (!results.length) {
    el.innerHTML = "<div class='no-results'>No matches found</div>";
    el.classList.remove("hidden");
    return;
  }
  el.innerHTML = results
    .map((r) => {
      if (r.module === "multi") {
        return `
										<div class="search-result">
												<div class="search-id">Shipment ${String(r.id).padStart(8, "0")}</div>
												<div class="search-actions">
														<button onclick="loadShipmentOps(${r.id})">S</button>
														<button onclick="loadShipmentBrokerage(${r.id})">B</button>
														<button onclick="loadShipmentDomestic(${r.id})">D</button>
														<button onclick="loadShipmentWarehouse(${r.id})">W</button>
												</div>
										</div>
								`;
      }
      return `
								<div class="search-result">
										<div class="search-id">${r.prefix}${String(r.id).padStart(8, "0")}</div>
										<button onclick="loadShipment${r.module.charAt(0).toUpperCase() + r.module.slice(1)}(${r.id})">
												Open ${r.module}
										</button>
								</div>
						`;
    })
    .join("");
  el.classList.remove("hidden");
}
