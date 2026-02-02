const BASE_URL = "/api";

async function fetchJSON(path, options = {}) {
  const res = await fetch(BASE_URL + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
}

export function subscribeAgentStatusStream(onMessage, onError) {
  const es = new EventSource(BASE_URL + "/agents/stream");
  es.onmessage = (ev) => {
    try {
      const data = JSON.parse(ev.data);
      onMessage && onMessage(data);
    } catch (e) {
      onError && onError(e);
    }
  };
  es.onerror = (err) => {
    onError && onError(err);
  };
  return es;
}

export async function scheduleAutomationRule(ruleConfig) {
  return fetchJSON("/rules/schedule", {
    method: "POST",
    body: JSON.stringify(ruleConfig),
  });
}

export async function loadExecutiveAIBriefing(params) {
  return fetchJSON("/briefing", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

export async function saveAIRulesToBackend(payload) {
  return fetchJSON("/ai-rules", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
