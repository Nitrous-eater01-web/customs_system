export function initOpsKPIs() {
  console.log("[KPIs] initOpsKPIs called");

  const container = document.getElementById("ops-kpis-panel-content");
  if (!container) {
    console.warn("[KPIs] #ops-kpis-panel-content not found");
    return;
  }

  if (!container.dataset.initialized) {
    container.dataset.initialized = "true";
    // Render your KPI charts here
    // container.innerHTML = "<p>Ops KPI charts will render here.</p>";
  }
}
function createChartContainer(root, title) {
  root.innerHTML = "";
  const h = document.createElement("h4");
  h.textContent = title;
  const bar = document.createElement("div");
  bar.className = "chart-bar-row";
  root.appendChild(h);
  root.appendChild(bar);
  return bar;
}

export function renderBarChart(rootId, title, items) {
  const root = document.getElementById(rootId);
  if (!root) return;
  const row = createChartContainer(root, title);
  const max = Math.max(...items.map((i) => i.value || 0), 1);
  items.forEach((i) => {
    const div = document.createElement("div");
    div.className = "chart-bar";
    div.style.height = `${(i.value / max) * 100}%`;
    div.title = `${i.label}: ${i.value}`;
    row.appendChild(div);
  });
}

export function renderSparkline(container, values = []) {
  container.innerHTML = "";
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 40;
  container.appendChild(canvas);

  const ctx = canvas.getContext("2d");
  ctx.strokeStyle = "#00ffff";
  ctx.lineWidth = 2;
  ctx.beginPath();

  values.forEach((v, i) => {
    const x = (i / (values.length - 1)) * canvas.width;
    const y = canvas.height - v * canvas.height;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });

  ctx.stroke();
}
