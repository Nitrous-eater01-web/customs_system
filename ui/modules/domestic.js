// The contents of this file have been moved to domestic/index.js

import { logger } from "./logger.js";
export function showDomesticTab(id) {
  document.querySelectorAll(".d-tab").forEach((t) => t.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

export async function loadShipmentDomestic(numericId) {
  const displayId = formatShipmentId("D", numericId);
  const res = await fetch(`/api/shipments/${displayId}`);
  const data = await res.json();

  renderDomesticDetails(data);
  renderDomesticPickup(data);
  renderDomesticDelivery(data);
  renderDomesticRouting(data);
  renderDomesticDocuments(data);
  renderDomesticAudit(data);
  renderDomesticAI(data);

  showPanel("shipment-domestic-panel");
  showDomesticTab("d-details");
}

export function renderDomesticDetails(data) {
  const shipment = data.domestic;
  if (!shipment || !shipment.details) {
    logger.warn("No details available for this shipment", shipment);
    return;
  }
  const d = shipment.details;
  const el = document.getElementById("d-details");
  el.innerHTML = `
				<h3>Domestic Details</h3>
				<table class="detail-table">
						<tr><th>Mode</th><td>${d.mode}</td></tr>
						<tr><th>Origin</th><td>${d.origin}</td></tr>
						<tr><th>Destination</th><td>${d.destination}</td></tr>
						<tr><th>Goods Value</th><td>${d.goods_value}</td></tr>
						<tr><th>Incoterm</th><td>${d.incoterm}</td></tr>
				</table>
		`;
}

export function renderDomesticPickup(data) {
  const p = data.domestic.pickup;
  const el = document.getElementById("d-pickup");
  el.innerHTML = `
				<h3>Pickup</h3>
				<table class="detail-table">
						<tr><th>Date</th><td>${p.pickup_date}</td></tr>
						<tr><th>Location</th><td>${p.pickup_location}</td></tr>
						<tr><th>Contact</th><td>${p.pickup_contact}</td></tr>
						<tr><th>Status</th><td>${p.pickup_status}</td></tr>
				</table>
		`;
}

export function renderDomesticDelivery(data) {
  const d = data.domestic.delivery;
  const el = document.getElementById("d-delivery");
  el.innerHTML = `
				<h3>Delivery</h3>
				<table class="detail-table">
						<tr><th>Date</th><td>${d.delivery_date}</td></tr>
						<tr><th>Location</th><td>${d.delivery_location}</td></tr>
						<tr><th>Contact</th><td>${d.delivery_contact}</td></tr>
						<tr><th>Status</th><td>${d.delivery_status}</td></tr>
						<tr><th>POD Time</th><td>${d.pod_time}</td></tr>
						<tr><th>POD Name</th><td>${d.pod_name}</td></tr>
						<tr><th>POD Notes</th><td>${d.pod_notes}</td></tr>
				</table>
		`;
}

export function renderDomesticRouting(data) {
  const r = data.domestic.routing;
  const el = document.getElementById("d-routing");
  const legsHtml =
    r.legs && r.legs.length
      ? r.legs
          .map(
            (leg) => `
								<tr>
										<td>${leg.origin}</td>
										<td>${leg.destination}</td>
										<td>${leg.etd}</td>
										<td>${leg.eta}</td>
								</tr>
						`,
          )
          .join("")
      : "<tr><td colspan='4'>No routing legs</td></tr>";
  el.innerHTML = `
				<h3>Domestic Routing</h3>
				<table class="detail-table">
						<tr><th>Carrier</th><td>${r.carrier}</td></tr>
						<tr><th>Driver</th><td>${r.driver_name}</td></tr>
						<tr><th>Driver Phone</th><td>${r.driver_phone}</td></tr>
				</table>
				<h4>Routing Legs</h4>
				<table class="detail-table">
						<thead>
								<tr><th>Origin</th><th>Destination</th><th>ETD</th><th>ETA</th></tr>
						</thead>
						<tbody>${legsHtml}</tbody>
				</table>
		`;
}

export function renderDomesticDocuments(data) {
  const docs = (data.documents || []).filter((d) =>
    ["BOL", "POD", "Driver Notes", "Delivery Receipt"].includes(d.type),
  );
  const el = document.getElementById("d-documents");
  if (!docs.length) {
    el.innerHTML = "<p>No domestic-relevant documents found.</p>";
    return;
  }
  el.innerHTML = `
				<h3>Domestic Documents</h3>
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

export function renderDomesticAudit(data) {
  renderOpsAudit(data, "d-audit");
}

export function renderDomesticAI(data) {
  const r = data.domestic.reasoning;
  const el = document.getElementById("d-ai");
  el.innerHTML = `
				<h3>AI Domestic Summary</h3>
				<p>${r.summary}</p>
				<h4>Pickup Status</h4>
				<p>${r.pickup_status}</p>
				<h4>Delivery Status</h4>
				<p>${r.delivery_status}</p>
				<h4>Exceptions</h4>
				<ul>
						${
              r.exceptions?.length
                ? r.exceptions.map((e) => `<li>${e}</li>`).join("")
                : "<li>No exceptions detected</li>"
            }
				</ul>
		`;
}
export function showDomesticTab(id) {
  document.querySelectorAll(".d-tab").forEach((t) => t.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

export async function loadShipmentDomestic(numericId) {
  const displayId = formatShipmentId("D", numericId);
  const res = await fetch(`/api/shipments/${displayId}`);
  const data = await res.json();

  renderDomesticDetails(data);
  renderDomesticPickup(data);
  renderDomesticDelivery(data);
  renderDomesticRouting(data);
  renderDomesticDocuments(data);
  renderDomesticAudit(data);
  renderDomesticAI(data);

  showPanel("shipment-domestic-panel");
  showDomesticTab("d-details");
}

export function renderDomesticDetails(data) {
  const shipment = data.domestic;
  if (!shipment || !shipment.details) {
    logger.warn("No details available for this shipment", shipment);
    return;
  }
  const d = shipment.details;
  const el = document.getElementById("d-details");
  el.innerHTML = `
				<h3>Domestic Details</h3>
				<table class="detail-table">
						<tr><th>Mode</th><td>${d.mode}</td></tr>
						<tr><th>Origin</th><td>${d.origin}</td></tr>
						<tr><th>Destination</th><td>${d.destination}</td></tr>
						<tr><th>Goods Value</th><td>${d.goods_value}</td></tr>
						<tr><th>Incoterm</th><td>${d.incoterm}</td></tr>
				</table>
		`;
}

export function renderDomesticPickup(data) {
  const p = data.domestic.pickup;
  const el = document.getElementById("d-pickup");
  el.innerHTML = `
				<h3>Pickup</h3>
				<table class="detail-table">
						<tr><th>Date</th><td>${p.pickup_date}</td></tr>
						<tr><th>Location</th><td>${p.pickup_location}</td></tr>
						<tr><th>Contact</th><td>${p.pickup_contact}</td></tr>
						<tr><th>Status</th><td>${p.pickup_status}</td></tr>
				</table>
		`;
}

export function renderDomesticDelivery(data) {
  const d = data.domestic.delivery;
  const el = document.getElementById("d-delivery");
  el.innerHTML = `
				<h3>Delivery</h3>
				<table class="detail-table">
						<tr><th>Date</th><td>${d.delivery_date}</td></tr>
						<tr><th>Location</th><td>${d.delivery_location}</td></tr>
						<tr><th>Contact</th><td>${d.delivery_contact}</td></tr>
						<tr><th>Status</th><td>${d.delivery_status}</td></tr>
						<tr><th>POD Time</th><td>${d.pod_time}</td></tr>
						<tr><th>POD Name</th><td>${d.pod_name}</td></tr>
						<tr><th>POD Notes</th><td>${d.pod_notes}</td></tr>
				</table>
		`;
}

export function renderDomesticRouting(data) {
  const r = data.domestic.routing;
  const el = document.getElementById("d-routing");
  const legsHtml =
    r.legs && r.legs.length
      ? r.legs
          .map(
            (leg) => `
								<tr>
										<td>${leg.origin}</td>
										<td>${leg.destination}</td>
										<td>${leg.etd}</td>
										<td>${leg.eta}</td>
								</tr>
						`,
          )
          .join("")
      : "<tr><td colspan='4'>No routing legs</td></tr>";
  el.innerHTML = `
				<h3>Domestic Routing</h3>
				<table class="detail-table">
						<tr><th>Carrier</th><td>${r.carrier}</td></tr>
						<tr><th>Driver</th><td>${r.driver_name}</td></tr>
						<tr><th>Driver Phone</th><td>${r.driver_phone}</td></tr>
				</table>
				<h4>Routing Legs</h4>
				<table class="detail-table">
						<thead>
								<tr><th>Origin</th><th>Destination</th><th>ETD</th><th>ETA</th></tr>
						</thead>
						<tbody>${legsHtml}</tbody>
				</table>
		`;
}

export function renderDomesticDocuments(data) {
  const docs = (data.documents || []).filter((d) =>
    ["BOL", "POD", "Driver Notes", "Delivery Receipt"].includes(d.type),
  );
  const el = document.getElementById("d-documents");
  if (!docs.length) {
    el.innerHTML = "<p>No domestic-relevant documents found.</p>";
    return;
  }
  el.innerHTML = `
				<h3>Domestic Documents</h3>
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

export function renderDomesticAudit(data) {
  renderOpsAudit(data, "d-audit");
}

export function renderDomesticAI(data) {
  const r = data.domestic.reasoning;
  const el = document.getElementById("d-ai");
  el.innerHTML = `
				<h3>AI Domestic Summary</h3>
				<p>${r.summary}</p>
				<h4>Pickup Status</h4>
				<p>${r.pickup_status}</p>
				<h4>Delivery Status</h4>
				<p>${r.delivery_status}</p>
				<h4>Exceptions</h4>
				<ul>
						${
              r.exceptions?.length
                ? r.exceptions.map((e) => `<li>${e}</li>`).join("")
                : "<li>No exceptions detected</li>"
            }
				</ul>
		`;
}
export function showDomesticTab(id) {
  document.querySelectorAll(".d-tab").forEach((t) => t.classList.add("hidden"));
  document.getElementById(id).classList.remove("hidden");
}

export async function loadShipmentDomestic(numericId) {
  const displayId = formatShipmentId("D", numericId);
  const res = await fetch(`/api/shipments/${displayId}`);
  const data = await res.json();

  renderDomesticDetails(data);
  renderDomesticPickup(data);
  renderDomesticDelivery(data);
  renderDomesticRouting(data);
  renderDomesticDocuments(data);
  renderDomesticAudit(data);
  renderDomesticAI(data);

  showPanel("shipment-domestic-panel");
  showDomesticTab("d-details");
}

export function renderDomesticDetails(data) {
  const shipment = data.domestic;
  if (!shipment || !shipment.details) {
    logger.warn("No details available for this shipment", shipment);
    return;
  }
  const d = shipment.details;
  const el = document.getElementById("d-details");
  el.innerHTML = `
				<h3>Domestic Details</h3>
				<table class="detail-table">
						<tr><th>Mode</th><td>${d.mode}</td></tr>
						<tr><th>Origin</th><td>${d.origin}</td></tr>
						<tr><th>Destination</th><td>${d.destination}</td></tr>
						<tr><th>Goods Value</th><td>${d.goods_value}</td></tr>
						<tr><th>Incoterm</th><td>${d.incoterm}</td></tr>
				</table>
		`;
}

export function renderDomesticPickup(data) {
  const p = data.domestic.pickup;
  const el = document.getElementById("d-pickup");
  el.innerHTML = `
				<h3>Pickup</h3>
				<table class="detail-table">
						<tr><th>Date</th><td>${p.pickup_date}</td></tr>
						<tr><th>Location</th><td>${p.pickup_location}</td></tr>
						<tr><th>Contact</th><td>${p.pickup_contact}</td></tr>
						<tr><th>Status</th><td>${p.pickup_status}</td></tr>
				</table>
		`;
}

export function renderDomesticDelivery(data) {
  const d = data.domestic.delivery;
  const el = document.getElementById("d-delivery");
  el.innerHTML = `
				<h3>Delivery</h3>
				<table class="detail-table">
						<tr><th>Date</th><td>${d.delivery_date}</td></tr>
						<tr><th>Location</th><td>${d.delivery_location}</td></tr>
						<tr><th>Contact</th><td>${d.delivery_contact}</td></tr>
						<tr><th>Status</th><td>${d.delivery_status}</td></tr>
						<tr><th>POD Time</th><td>${d.pod_time}</td></tr>
						<tr><th>POD Name</th><td>${d.pod_name}</td></tr>
						<tr><th>POD Notes</th><td>${d.pod_notes}</td></tr>
				</table>
		`;
}

export function renderDomesticRouting(data) {
  const r = data.domestic.routing;
  const el = document.getElementById("d-routing");
  const legsHtml =
    r.legs && r.legs.length
      ? r.legs
          .map(
            (leg) => `
								<tr>
										<td>${leg.origin}</td>
										<td>${leg.destination}</td>
										<td>${leg.etd}</td>
										<td>${leg.eta}</td>
								</tr>
						`,
          )
          .join("")
      : "<tr><td colspan='4'>No routing legs</td></tr>";
  el.innerHTML = `
				<h3>Domestic Routing</h3>
				<table class="detail-table">
						<tr><th>Carrier</th><td>${r.carrier}</td></tr>
						<tr><th>Driver</th><td>${r.driver_name}</td></tr>
						<tr><th>Driver Phone</th><td>${r.driver_phone}</td></tr>
				</table>
				<h4>Routing Legs</h4>
				<table class="detail-table">
						<thead>
								<tr><th>Origin</th><th>Destination</th><th>ETD</th><th>ETA</th></tr>
						</thead>
						<tbody>${legsHtml}</tbody>
				</table>
		`;
}

export function renderDomesticDocuments(data) {
  const docs = (data.documents || []).filter((d) =>
    ["BOL", "POD", "Driver Notes", "Delivery Receipt"].includes(d.type),
  );
  const el = document.getElementById("d-documents");
  if (!docs.length) {
    el.innerHTML = "<p>No domestic-relevant documents found.</p>";
    return;
  }
  el.innerHTML = `
				<h3>Domestic Documents</h3>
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

export function renderDomesticAudit(data) {
  renderOpsAudit(data, "d-audit");
}

export function renderDomesticAI(data) {
  const r = data.domestic.reasoning;
  const el = document.getElementById("d-ai");
  el.innerHTML = `
				<h3>AI Domestic Summary</h3>
				<p>${r.summary}</p>
				<h4>Pickup Status</h4>
				<p>${r.pickup_status}</p>
				<h4>Delivery Status</h4>
				<p>${r.delivery_status}</p>
				<h4>Exceptions</h4>
				<ul>
						${
              r.exceptions?.length
                ? r.exceptions.map((e) => `<li>${e}</li>`).join("")
                : "<li>No exceptions detected</li>"
            }
				</ul>
		`;
}
