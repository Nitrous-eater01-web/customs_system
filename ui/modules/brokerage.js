import { logger } from "./logger.js";
export function renderBrokerageDetails(data) {
  const shipment = data.brokerage;
  if (!shipment || !shipment.details) {
    logger.warn("No details available for this shipment", shipment);
    return;
  }
  const b = shipment.details;
  const el = document.getElementById("b-details");
  el.innerHTML = `
				<h3>Brokerage Details</h3>
				<table class="detail-table">
						<tr><th>Mode</th><td>${b.mode}</td></tr>
						<tr><th>Origin</th><td>${b.origin}</td></tr>
						<tr><th>Destination</th><td>${b.destination}</td></tr>
						<tr><th>ETA</th><td>${b.eta}</td></tr>
						<tr><th>Goods Value</th><td>${b.goods_value}</td></tr>
						<tr><th>Incoterm</th><td>${b.incoterm}</td></tr>
				</table>
		`;
}

export function renderBrokerageDocuments(data) {
  const docs = (data.documents || []).filter((d) => d.brokerage_relevant);
  const el = document.getElementById("b-documents");
  if (!docs.length) {
    el.innerHTML = "<p>No brokerage-relevant documents found.</p>";
    return;
  }
  el.innerHTML = `
				<h3>Brokerage Documents</h3>
				${docs
          .map(
            (d) => `
					<div class="doc-block">
						<h4>${d.type} (${d.status})</h4>
						<ul>
							${
                d.extractions.length
                  ? d.extractions
                      .map((e) => `<li>${e.key}: ${e.value}</li>`)
                      .join("")
                  : "<li>No extracted fields</li>"
              }
						</ul>
					</div>
				`,
          )
          .join("")}
			`;
}

export function renderBrokerageEntry(data) {
  if (!data.brokerage || !data.brokerage.entry) {
    logger.warn("No entry data available for this shipment", data.brokerage);
    return;
  }
  if (!data.domestic || !data.domestic.pickup) {
    logger.warn("No pickup data available for this shipment", data.domestic);
    return;
  }
  if (!data.domestic || !data.domestic.delivery) {
    logger.warn("No delivery data available for this shipment", data.domestic);
    return;
  }
  const e = data.brokerage.entry;
  const el = document.getElementById("b-entry");
  el.innerHTML = `
				<h3>Entry Details</h3>
				<table class="detail-table">
						<tr><th>Entry Number</th><td>${e.entry_number}</td></tr>
						<tr><th>Entry Date</th><td>${e.entry_date}</td></tr>
						<tr><th>Port of Entry</th><td>${e.port_of_entry}</td></tr>
						<tr><th>Broker Reference</th><td>${e.broker_reference}</td></tr>
				</table>
				<h4>HTS Codes</h4>
				<ul>
						${e.hts_codes.map((code) => `<li>${code}</li>`).join("")}
				</ul>
		`;
}

export function renderBrokerageDuties(data) {
  const d = data.brokerage.duties;
  const el = document.getElementById("b-duties");
  el.innerHTML = `
				<h3>Duties & Taxes</h3>
				<table class="detail-table">
						<tr><th>Duty Amount</th><td>${d.duty_amount}</td></tr>
						<tr><th>Tax Amount</th><td>${d.tax_amount}</td></tr>
						<tr><th>Total Customs Value</th><td>${d.total_customs_value}</td></tr>
				</table>
		`;
}

export function renderBrokerageAudit(data) {
  renderOpsAudit(data, "b-audit");
}

export function renderBrokerageAI(data) {
  const r = data.brokerage.reasoning;
  const el = document.getElementById("b-ai");

  el.innerHTML = `
						<h3>AI Brokerage Summary</h3>
						<p>${r.summary}</p>

						<h4>Issues</h4>
						<ul>
								${
                  r.issues?.length
                    ? r.issues.map((i) => `<li>${i}</li>`).join("")
                    : "<li>No issues detected</li>"
                }
						</ul>

						<h4>Duties & Taxes</h4>
						<table class="detail-table">
								<tr><th>Duty Amount</th><td>${r.duty_amount}</td></tr>
						</table>
				`;
}

export function showBrokerageTab(id) {
  document.querySelectorAll(".b-tab").forEach((t) => t.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

export async function loadShipmentBrokerage(numericId) {
  const displayId = formatShipmentId("B", numericId);
  const res = await fetch(`/api/shipments/${displayId}`);
  const data = await res.json();

  renderBrokerageDetails(data);
  renderBrokerageDocuments(data);
  renderBrokerageEntry(data);
  renderBrokerageDuties(data);
  renderBrokerageAudit(data);
  renderBrokerageAI(data);

  showPanel("shipment-brokerage-panel");
  showBrokerageTab("b-details");
}
export function renderBrokerageDetails(data) {
  const shipment = data.brokerage;
  if (!shipment || !shipment.details) {
    logger.warn("No details available for this shipment", shipment);
    return;
  }
  const b = shipment.details;
  const el = document.getElementById("b-details");
  el.innerHTML = `
				<h3>Brokerage Details</h3>
				<table class="detail-table">
						<tr><th>Mode</th><td>${b.mode}</td></tr>
						<tr><th>Origin</th><td>${b.origin}</td></tr>
						<tr><th>Destination</th><td>${b.destination}</td></tr>
						<tr><th>ETA</th><td>${b.eta}</td></tr>
						<tr><th>Goods Value</th><td>${b.goods_value}</td></tr>
						<tr><th>Incoterm</th><td>${b.incoterm}</td></tr>
				</table>
		`;
}

export function renderBrokerageDocuments(data) {
  const docs = (data.documents || []).filter((d) => d.brokerage_relevant);
  const el = document.getElementById("b-documents");
  if (!docs.length) {
    el.innerHTML = "<p>No brokerage-relevant documents found.</p>";
    return;
  }
  el.innerHTML = `
				<h3>Brokerage Documents</h3>
				${docs
          .map(
            (d) => `
					<div class="doc-block">
						<h4>${d.type} (${d.status})</h4>
						<ul>
							${
                d.extractions.length
                  ? d.extractions
                      .map((e) => `<li>${e.key}: ${e.value}</li>`)
                      .join("")
                  : "<li>No extracted fields</li>"
              }
						</ul>
					</div>
				`,
          )
          .join("")}
			`;
}

export function renderBrokerageEntry(data) {
  if (!data.brokerage || !data.brokerage.entry) {
    logger.warn("No entry data available for this shipment", data.brokerage);
    return;
  }
  if (!data.domestic || !data.domestic.pickup) {
    logger.warn("No pickup data available for this shipment", data.domestic);
    return;
  }
  if (!data.domestic || !data.domestic.delivery) {
    logger.warn("No delivery data available for this shipment", data.domestic);
    return;
  }
  const e = data.brokerage.entry;
  const el = document.getElementById("b-entry");
  el.innerHTML = `
				<h3>Entry Details</h3>
				<table class="detail-table">
						<tr><th>Entry Number</th><td>${e.entry_number}</td></tr>
						<tr><th>Entry Date</th><td>${e.entry_date}</td></tr>
						<tr><th>Port of Entry</th><td>${e.port_of_entry}</td></tr>
						<tr><th>Broker Reference</th><td>${e.broker_reference}</td></tr>
				</table>
				<h4>HTS Codes</h4>
				<ul>
						${e.hts_codes.map((code) => `<li>${code}</li>`).join("")}
				</ul>
		`;
}

export function renderBrokerageDuties(data) {
  const d = data.brokerage.duties;
  const el = document.getElementById("b-duties");
  el.innerHTML = `
				<h3>Duties & Taxes</h3>
				<table class="detail-table">
						<tr><th>Duty Amount</th><td>${d.duty_amount}</td></tr>
						<tr><th>Tax Amount</th><td>${d.tax_amount}</td></tr>
						<tr><th>Total Customs Value</th><td>${d.total_customs_value}</td></tr>
				</table>
		`;
}

export function renderBrokerageAudit(data) {
  renderOpsAudit(data, "b-audit");
}

export function renderBrokerageAI(data) {
  const r = data.brokerage.reasoning;
  const el = document.getElementById("b-ai");

  el.innerHTML = `
						<h3>AI Brokerage Summary</h3>
						<p>${r.summary}</p>

						<h4>Issues</h4>
						<ul>
								${
                  r.issues?.length
                    ? r.issues.map((i) => `<li>${i}</li>`).join("")
                    : "<li>No issues detected</li>"
                }
						</ul>

						<h4>Duties & Taxes</h4>
						<table class="detail-table">
								<tr><th>Duty Amount</th><td>${r.duty_amount}</td></tr>
						</table>
				`;
}

export function showBrokerageTab(id) {
  document.querySelectorAll(".b-tab").forEach((t) => t.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

export async function loadShipmentBrokerage(numericId) {
  const displayId = formatShipmentId("B", numericId);
  const res = await fetch(`/api/shipments/${displayId}`);
  const data = await res.json();

  renderBrokerageDetails(data);
  renderBrokerageDocuments(data);
  renderBrokerageEntry(data);
  renderBrokerageDuties(data);
  renderBrokerageAudit(data);
  renderBrokerageAI(data);

  showPanel("shipment-brokerage-panel");
  showBrokerageTab("b-details");
}
