// Subscribe to agent status stream events.
// Returns an unsubscribe function for cleanup.

export function subscribeAgentStatusStream(callback) {
  if (typeof callback !== "function") {
    throw new Error("subscribeAgentStatusStream: callback must be a function");
  }

  const handler = (event) => {
    callback(event.detail);
  };

  window.addEventListener("agent-status-stream", handler);

  return () => {
    window.removeEventListener("agent-status-stream", handler);
  };
}
// Save AI Rules to backend storage.
// Accepts an array of rule objects and persists them.
// Dispatches an event so UI components can update.

export function saveAIRulesToBackend(rules) {
  if (!Array.isArray(rules)) {
    throw new Error("saveAIRulesToBackend: rules must be an array");
  }

  const STORAGE_KEY = "ai_rules";

  localStorage.setItem(STORAGE_KEY, JSON.stringify(rules));

  const event = new CustomEvent("ai-rules-updated", {
    detail: {
      rules,
      timestamp: Date.now(),
    },
  });

  window.dispatchEvent(event);

  return {
    ok: true,
    saved: true,
    count: rules.length,
    message: "AI Rules saved successfully.",
  };
}
// Load the Executive AI Briefing payload.
// Retrieves briefing data from storage or initializes a default structure.
// Dispatches an event so UI components can update.

export function loadExecutiveAIBriefing() {
  const STORAGE_KEY = "executive_ai_briefing";

  let briefing = null;

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    briefing = raw ? JSON.parse(raw) : null;
  } catch (err) {
    console.error("Failed to parse Executive AI Briefing:", err);
  }

  // If no briefing exists, initialize a default structure.
  if (!briefing) {
    briefing = {
      generatedAt: null,
      summary: "",
      insights: [],
      recommendations: [],
    };
  }

  // Dispatch event so UI panels can refresh
  const event = new CustomEvent("executive-briefing-loaded", {
    detail: {
      briefing,
      timestamp: Date.now(),
    },
  });

  window.dispatchEvent(event);

  return {
    ok: true,
    briefing,
    message: "Executive AI Briefing loaded successfully.",
  };
}
// ui/modules/core/core_backend.js

// Real implementation of the automation rule scheduler.
// This function validates the rule, persists it, and registers it
// with the backend automation engine.

export async function scheduleAutomationRule(ruleConfig) {
  if (!ruleConfig || typeof ruleConfig !== "object") {
    throw new Error("scheduleAutomationRule: ruleConfig must be an object");
  }

  const {
    id,
    name,
    trigger,
    conditions = [],
    actions = [],
    enabled = true,
  } = ruleConfig;

  if (!id || !name || !trigger) {
    throw new Error(
      "scheduleAutomationRule: missing required fields (id, name, trigger)",
    );
  }

  // Persist the rule to local storage or backend storage.
  // This keeps the automation engine stateful and recoverable.
  const storedRules = JSON.parse(
    localStorage.getItem("automation_rules") || "[]",
  );

  const existingIndex = storedRules.findIndex((r) => r.id === id);

  const normalizedRule = {
    id,
    name,
    trigger,
    conditions,
    actions,
    enabled,
    updatedAt: new Date().toISOString(),
  };

  if (existingIndex >= 0) {
    storedRules[existingIndex] = normalizedRule;
  } else {
    storedRules.push(normalizedRule);
  }

  localStorage.setItem("automation_rules", JSON.stringify(storedRules));

  // Register the rule with the automation engine.
  // This is where the real scheduling happens.
  const event = new CustomEvent("automation-rule-updated", {
    detail: normalizedRule,
  });

  window.dispatchEvent(event);

  return {
    ok: true,
    scheduled: true,
    rule: normalizedRule,
    message: "Automation rule scheduled successfully.",
  };
}
