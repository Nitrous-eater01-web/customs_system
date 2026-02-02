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
