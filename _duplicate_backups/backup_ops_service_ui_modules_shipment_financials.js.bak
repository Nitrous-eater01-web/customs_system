import { fetchShipmentFinancials } from "./backend_ops.js";

export async function refreshShipmentFinancials(shipmentId) {
  const out = document.getElementById("shipment-financials-output");
  if (!out) return;

  out.textContent = "Loading financials...";

  const res = await fetchShipmentFinancials(shipmentId);
  if (!res.ok || !res.data) {
    out.textContent = "Failed to load financials.";
    return;
  }

  const charges = res.data.charges || [];
  const costs = res.data.costs || [];
  const profit = res.data.profit || {};

  out.innerHTML = `
    <h4>Charges</h4>
    ${
      charges.length
        ? charges
            .map(
              (c) => `
      <div class="fin-row">
        <span class="fin-desc">${c.description || "Charge"}</span>
        <span class="fin-amt">${c.amount || 0} ${c.currency || ""}</span>
      </div>
    `,
            )
            .join("")
        : "<div>No charges.</div>"
    }

    <h4>Costs</h4>
    ${
      costs.length
        ? costs
            .map(
              (c) => `
      <div class="fin-row">
        <span class="fin-desc">${c.description || "Cost"}</span>
        <span class="fin-amt">${c.amount || 0} ${c.currency || ""}</span>
      </div>
    `,
            )
            .join("")
        : "<div>No costs.</div>"
    }

    <h4>Profitability</h4>
    <div class="fin-row">
      <span class="fin-desc">Revenue</span>
      <span class="fin-amt">${profit.revenue || 0} ${profit.currency || ""}</span>
    </div>
    <div class="fin-row">
      <span class="fin-desc">Cost</span>
      <span class="fin-amt">${profit.cost || 0} ${profit.currency || ""}</span>
    </div>
    <div class="fin-row">
      <span class="fin-desc">Margin</span>
      <span class="fin-amt">${profit.margin || 0} ${profit.currency || ""}</span>
    </div>
  `;
}
