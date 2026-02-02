import {
    fetchPredictiveAgentLoad,
    fetchPredictiveDelays,
    fetchPredictiveSLA,
    fetchRiskTrends,
    fetchWhatIfScenario,
} from "./backend_ops.js";
import { renderBarChart } from "./charts.js";

export async function refreshPredictivePanels() {
  await Promise.all([
    refreshPredictiveSLA(),
    refreshPredictiveDelays(),
    refreshPredictiveAgentLoad(),
    refreshRiskTrends(),
  ]);
}

async function refreshPredictiveSLA() {
  const res = await fetchPredictiveSLA();
  if (!res.ok || !res.data) return;
  const items = (res.data.buckets || []).map((b) => ({
    label: b.label,
    value: b.probability || 0,
  }));
  renderBarChart("predictive-sla-chart", "SLA Breach Probability", items);
}

async function refreshPredictiveDelays() {
  const res = await fetchPredictiveDelays();
  if (!res.ok || !res.data) return;
  const items = (res.data.buckets || []).map((b) => ({
    label: b.label,
    value: b.minutes || 0,
  }));
  renderBarChart("predictive-delay-chart", "Delay Forecast (min)", items);
}

async function refreshPredictiveAgentLoad() {
  const res = await fetchPredictiveAgentLoad();
  if (!res.ok || !res.data) return;
  const items = (res.data.agents || []).map((a) => ({
    label: a.name,
    value: a.load || 0,
  }));
  renderBarChart("predictive-agent-load-chart", "Agent Load Forecast", items);
}

async function refreshRiskTrends() {
  const res = await fetchRiskTrends();
  if (!res.ok || !res.data) return;
  const items = (res.data.points || []).map((p, idx) => ({
    label: p.label || `T${idx + 1}`,
    value: p.risk || 0,
  }));
  renderBarChart("predictive-risk-chart", "Risk Trend", items);
}

export async function runWhatIfScenario() {
  const input = document.getElementById("whatif-input");
  const out = document.getElementById("whatif-output");
  if (!out) return;
  out.textContent = "Running scenario...";
  const payload = { text: input ? input.value : "" };
  const res = await fetchWhatIfScenario(payload);
  if (!res.ok || !res.data) {
    out.textContent = "Scenario failed.";
    return;
  }
  out.textContent = JSON.stringify(res.data, null, 2);
}
