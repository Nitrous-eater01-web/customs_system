async function loadAgentsStatus() {
  const res = await fetch("/api/agents/status");
  if (!res.ok) return;
  const data = await res.json();
  const tbody = document.querySelector("#agents-table tbody");
  tbody.innerHTML = "";
  data.forEach((a) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${a.name}</td>
      <td>${a.type}</td>
      <td>${a.status}</td>
      <td>${a.last_run || "-"}</td>
      <td>${a.last_run_status || "-"}</td>
      <td>${a.pending_actions}</td>
    `;
    tbody.appendChild(tr);
  });
}

// call on tab activation or on interval
setInterval(loadAgentsStatus, 15000);
