import { fetchSLAStats } from "./backend_ops.js";
import { renderSparkline } from "./charts.js";

export async function refreshDeepVisuals() {
  await refreshSLATrend();
}

async function refreshSLATrend() {
  const res = await fetchSLAStats();
  if (!res.ok || !res.data) return;
  const points = (res.data.timeline || []).map((p) => p.breach_rate || 0);
  renderSparkline("sla-trend-sparkline", points);
}

export function refreshDeepVisualsDemo() {
  const spark = document.getElementById("sla-sparkline");
  if (!spark) return;
  const dummyValues = [0.1, 0.3, 0.5, 0.4, 0.6, 0.8, 0.7];
  renderSparkline(spark, dummyValues);
}
