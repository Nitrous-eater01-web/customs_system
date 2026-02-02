/* global EventSource */
const BASE_URL = "/api";

async function fetchJSON(path, options = {}) {
  const res = await fetch(BASE_URL + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json().catch(() => null);
  return { ok: res.ok, status: res.status, data };
}

export async function fetchShipwormTimeline() {
  return fetchJSON("/shipworm/timeline");
}

export async function fetchSLAStats() {
  return fetchJSON("/cases/sla");
}

export async function fetchShipwormScore() {
  return fetchJSON("/shipworm/score");
}

export async function fetchCaseSummary() {
  return fetchJSON("/cases/summary");
}

export async function fetchAPIMap() {
  return fetchJSON("/api-map");
}

export async function fetchAgents() {
  return fetchJSON("/agents");
}

export async function postTimelineAutomation(payload) {
  return fetchJSON("/automation/timeline", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function postMultiAgentOrchestration(payload) {
  return fetchJSON("/orchestration/multi-agent", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchAISummary(kind, payload) {
  return fetchJSON(`/ai/summary/${encodeURIComponent(kind)}`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchPredictiveSLA() {
  return fetchJSON("/predict/sla");
}

export async function fetchPredictiveDelays() {
  return fetchJSON("/predict/delays");
}

export async function fetchPredictiveAgentLoad() {
  return fetchJSON("/predict/agent-load");
}

export async function fetchRiskTrends() {
  return fetchJSON("/predict/risk-trends");
}

export async function fetchWhatIfScenario(payload) {
  return fetchJSON("/predict/what-if", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function subscribeEventBus(onEvent) {
  const es = new EventSource(BASE_URL + "/events/stream");
  es.onmessage = (ev) => {
    try {
      const data = JSON.parse(ev.data);
      onEvent && onEvent(data);
    } catch {
      // TODO: implement reconnect or error handling here
    }
  };
  return es;
}

export async function fetchEventReplay(params) {
  return fetchJSON("/events/replay", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

export async function fetchOpsCopilotSummary(params) {
  return fetchJSON("/copilot/summary", {
    method: "POST",
    body: JSON.stringify(params),
  });
}

export async function fetchDocIntel(payload) {
  return fetchJSON("/doc-intel", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchVesselTracking() {
  return fetchJSON("/tracking/vessels");
}

export async function fetchFlightTracking() {
  return fetchJSON("/tracking/flights");
}

export async function fetchOrchestrationState() {
  return fetchJSON("/orchestration/state");
}

export async function fetchEventGraph() {
  return fetchJSON("/events/graph");
}

export async function fetchEventCorrelations() {
  return fetchJSON("/events/correlations");
}

export async function fetchPredictiveAdvanced(payload) {
  return fetchJSON("/predict/advanced", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchOrchestrationRules() {
  return fetchJSON("/orchestration/rules");
}

export async function saveOrchestrationRules(payload) {
  return fetchJSON("/orchestration/rules", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchDocIntelAdvanced(payload) {
  return fetchJSON("/doc-intel/advanced", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchLiveMapEntities() {
  return fetchJSON("/tracking/map-entities");
}

export async function fetchOpsCopilotActions(payload) {
  return fetchJSON("/copilot/actions", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
