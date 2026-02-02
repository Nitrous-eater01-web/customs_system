export function clearAgentStatusLog() {
  // No-op stub for now
  // Real implementation will clear the agent status log
}
export function startAgentStatusStream() {
  // No-op stub for now
  // Real implementation will start the agent status event stream
}

export function stopAgentStatusStream() {
  // No-op stub for now
  // Real implementation will stop the agent status event stream
}
import { authFetch } from "./core/index.js";
import { logger } from "./logger.js";

// Replay a shipment by ID (or current context)
export async function replayShipment(shipmentId) {
  try {
    const res = await authFetch(`${API}/ops/replay`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shipment_id: shipmentId }),
    });

    if (!res.ok) {
      logger.error("Failed to replay shipment:", res.status);
      return { ok: false, status: res.status };
    }

    const data = await res.json();
    logger.info("Replay triggered:", data);
    return { ok: true, data };
  } catch (e) {
    logger.error("Error replaying shipment:", e);
    return { ok: false, error: e };
  }
}

/**
 * Subscribe to agent status stream.
 *
 * onUpdate: (eventData) => void
 * onError: (error) => void
 *
 * Returns: EventSource instance so caller can close() when done.
 */
export function subscribeAgentStatusStream(onUpdate, onError) {
  // TODO: adjust endpoint if needed
  const url = `${API}/agents/status/stream`;

  const es = new EventSource(url);

  es.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      if (typeof onUpdate === "function") onUpdate(data);
    } catch (e) {
      logger.error("Error parsing agent status event:", e, event.data);
    }
  };

  es.onerror = (err) => {
    logger.error("Agent status stream error:", err);
    if (typeof onError === "function") onError(err);
  };

  return es;
}

/**
 * Schedule an automation rule.
 *
 * ruleConfig example:
 * {
 *   name: "Auto-escalate SLA breaches",
 *   trigger: { type: "sla_breach", threshold_minutes: 30 },
 *   action: { type: "notify", channel: "email", to: "ops@company.com" }
 * }
 */
export async function scheduleAutomationRule(ruleConfig) {
  try {
    const res = await authFetch(`${API}/automation/rules`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ruleConfig),
    });

    if (!res.ok) {
      logger.error("Failed to schedule automation rule:", res.status);
      return { ok: false, status: res.status };
    }

    const data = await res.json();
    logger.info("Automation rule scheduled:", data);
    return { ok: true, data };
  } catch (e) {
    logger.error("Error scheduling automation rule:", e);
    return { ok: false, error: e };
  }
}

/**
 * Load an AI-powered executive briefing.
 *
 * Options might include:
 * {
 *   horizon: "24h",
 *   focus: ["sla", "agents", "exceptions"]
 * }
 */
export async function loadExecutiveAIBriefing(options = {}) {
  const params = new URLSearchParams();

  if (options.horizon) params.set("horizon", options.horizon);
  if (Array.isArray(options.focus) && options.focus.length) {
    params.set("focus", options.focus.join(","));
  }

  const url = `${API}/executive/briefing?${params.toString()}`;

  try {
    const res = await authFetch(url);
    if (!res.ok) {
      logger.error("Failed to load executive AI briefing:", res.status);
      return { ok: false, status: res.status };
    }

    const data = await res.json();
    logger.info("Executive AI briefing loaded:", data);
    return { ok: true, data };
  } catch (e) {
    logger.error("Error loading executive AI briefing:", e);
    return { ok: false, error: e };
  }
}
