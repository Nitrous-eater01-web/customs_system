export function initDocuments() {
  console.log("[Documents] initDocuments called");

  const container = document.getElementById("documents-panel-content");
  if (!container) {
    console.warn("[Documents] #documents-panel-content not found");
    return;
  }

  if (!container.dataset.initialized) {
    container.dataset.initialized = "true";
    // Render your document intelligence UI here
    // container.innerHTML = "<p>Document intelligence UI will render here.</p>";
  }
}
import { fetchDocIntel } from "./backend_ops.js";

export async function runDocIntelForCase() {
  const out = document.getElementById("doc-intel-case-output");
  if (!out) return;
  out.textContent = "Analyzing documents...";
  const res = await fetchDocIntel({ kind: "case" });
  if (!res.ok || !res.data) {
    out.textContent = "Document intelligence failed.";
    return;
  }
  out.textContent = JSON.stringify(res.data, null, 2);
}
export function initDocuments() {
  console.log("[Documents] initDocuments called");

  const container = document.getElementById("documents-panel-content");
  if (!container) {
    console.warn("[Documents] #documents-panel-content not found");
    return;
  }

  if (!container.dataset.initialized) {
    container.dataset.initialized = "true";
    // Render your document intelligence UI here
    // container.innerHTML = "<p>Document intelligence UI will render here.</p>";
  }
}

export async function runDocIntelForCase() {
  const out = document.getElementById("doc-intel-case-output");
  if (!out) return;
  out.textContent = "Analyzing documents...";
  const res = await fetchDocIntel({ kind: "case" });
  if (!res.ok || !res.data) {
    out.textContent = "Document intelligence failed.";
    return;
  }
  out.textContent = JSON.stringify(res.data, null, 2);
}
