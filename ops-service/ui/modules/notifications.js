export function showToast(message, type = "info", timeoutMs = 4000) {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const div = document.createElement("div");
  div.className =
    "toast " +
    (type === "success"
      ? "success"
      : type === "error"
        ? "error"
        : type === "warn"
          ? "warn"
          : "");

  div.textContent = message;
  container.appendChild(div);

  setTimeout(() => div.remove(), timeoutMs);
}
