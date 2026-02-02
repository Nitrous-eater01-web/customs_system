import { fetchShipwormTimeline } from "./backend_ops.js";

export async function previewClockwiseShift() {
  const input = document.getElementById("clockwise-input");
  const viz = document.getElementById("clockwise-viz");
  if (!viz) return;

  viz.textContent = "Calculating shift preview...";
  const shift = parseFloat(input ? input.value : "0") || 0;

  const res = await fetchShipwormTimeline();
  if (!res.ok || !res.data || !Array.isArray(res.data.events)) {
    viz.textContent = "Failed to load timeline for shift.";
    return;
  }

  const ul = document.createElement("ul");
  res.data.events.forEach((e) => {
    const li = document.createElement("li");
    li.textContent = `${e.label || "Event"} → shifted by ${shift} minutes`;
    ul.appendChild(li);
  });

  viz.innerHTML = "";
  viz.appendChild(ul);
}
