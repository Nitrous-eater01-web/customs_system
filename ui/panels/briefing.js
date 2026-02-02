async function loadDelayedBriefing() {
  const res = await fetch("/api/briefings/delayed");
  if (!res.ok) return;
  const data = await res.json();
  document.getElementById("briefing-text").textContent = data.briefing;
}

document
  .getElementById("refresh-briefing")
  ?.addEventListener("click", loadDelayedBriefing);
