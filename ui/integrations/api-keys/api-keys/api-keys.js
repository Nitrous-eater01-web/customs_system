const scopesContainer = document.getElementById("scopesContainer");
const keysTableBody = document.querySelector("#keysTable tbody");

async function loadScopes() {
  const res = await fetch("/api/scopes");
  const scopes = await res.json();

  scopesContainer.innerHTML = "";

  Object.entries(scopes).forEach(([key, desc]) => {
    const row = document.createElement("div");
    row.innerHTML = `
            <label>
                <input type="checkbox" value="${key}">
                ${key} — <small>${desc}</small>
            </label>
        `;
    scopesContainer.appendChild(row);
  });
}

async function loadKeys() {
  const res = await fetch("/api/api-keys");
  const keys = await res.json();

  keysTableBody.innerHTML = "";

  keys.forEach((k) => {
    const row = document.createElement("tr");

    row.innerHTML = `
            <td>${k.id}</td>
            <td>${k.scopes.join(", ")}</td>
            <td>${k.created_at}</td>
            <td>${k.last_used_at || "-"}</td>
            <td>${k.revoked_at || "-"}</td>
            <td>
                <button onclick="revokeKey(${k.id})">Revoke</button>
                <button onclick="rotateKey(${k.id})">Rotate</button>
            </td>
        `;

    keysTableBody.appendChild(row);
  });
}

async function createKey() {
  const selected = [
    ...document.querySelectorAll("#scopesContainer input:checked"),
  ].map((cb) => cb.value);

  const res = await fetch("/api/api-keys", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(selected),
  });

  const data = await res.json();

  alert(
    "Your new API key:\n\n" +
      data.api_key +
      "\n\nSave it now — it will not be shown again.",
  );

  loadKeys();
}

async function revokeKey(id) {
  await fetch(`/api/api-keys/${id}`, { method: "DELETE" });
  loadKeys();
}

async function rotateKey(id) {
  const res = await fetch(`/api/api-keys/${id}/rotate`, { method: "POST" });
  const data = await res.json();

  alert("Your new rotated key:\n\n" + data.api_key);
  loadKeys();
}

document.getElementById("generateKeyBtn").onclick = createKey;
document.getElementById("createKeyBtn").onclick = () => {
  document.getElementById("createKeyModal").classList.remove("hidden");
};
document.getElementById("closeModalBtn").onclick = () => {
  document.getElementById("createKeyModal").classList.add("hidden");
};

loadScopes();
loadKeys();
