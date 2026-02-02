import { fetchDocIntelAdvanced } from "./backend_ops.js";

export async function runAdvancedDocIntel() {
  const out = document.getElementById("doc-intel-advanced-output");
  if (!out) return;

  out.textContent = "Running advanced document intelligence...";

  const res = await fetchDocIntelAdvanced({ scope: "all-cases" });

  if (!res.ok || !res.data) {
    out.textContent = "Advanced document intelligence failed.";
    return;
  }

  out.textContent = JSON.stringify(res.data, null, 2);
}
