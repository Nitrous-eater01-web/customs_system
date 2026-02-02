import * as logger from "./logger.js";

export function loadShipmentOps() {
  logger.info("loadShipmentOps called (stub)");
}
// ...existing code moved to ops/index.js...

export function renderOpsParties(data) {
  const p = data.parties;
  const el = document.getElementById("ops-parties");
  el.innerHTML = `
			<h3>Parties</h3>
			<table class="detail-table">
				<tr><th>Shipper</th><td>${p.shipper.name}<br>${p.shipper.address}</td></tr>
				<tr><th>Consignee</th><td>${p.consignee.name}<br>${p.consignee.address}</td></tr>
				<tr><th>Local Client</th><td>${p.local_client.name}<br>${p.local_client.address}</td></tr>
			</table>
		`;
}

export function renderOpsAI(data) {
  const r =
    data && typeof data === "object" && data.reasoning ? data.reasoning : {};
  const el =
    arguments.length > 1
      ? document.getElementById(arguments[1])
      : document.getElementById("ops-ai");
  if (!r || typeof r !== "object") {
    el.innerHTML = "<p>No AI reasoning data available.</p>";
    return;
  }
  el.innerHTML = `
				<h3>AI Reasoning</h3>

				<p>${r.summary || "No reasoning available."}</p>

				<table class="detail-table">
						<tr><th>SLA Status</th><td>${r.sla_status ?? ""}</td></tr>
						<tr><th>Delay Risk</th><td>${r.risk ?? ""}</td></tr>
				</table>
		`;
}

export function renderOpsAudit(data, targetId) {
  const events =
    data && typeof data === "object" && Array.isArray(data.audit)
      ? data.audit
      : [];
  const el = targetId
    ? document.getElementById(targetId)
    : document.getElementById("ops-audit");
  if (!Array.isArray(events) || !events.length) {
    el.innerHTML = "<p>No events recorded for this shipment.</p>";
    return;
  }
  el.innerHTML = `
		<h3>Audit Trail</h3>
		<table class="detail-table">
			<thead>
				<tr>
					<th>Timestamp</th>
					<th>Type</th>
					<th>Description</th>
				</tr>
			</thead>
			<tbody>
				${events
          .map((e) => {
            if (!e || typeof e !== "object") return "";
            return `
								<tr>
									<td>${e.timestamp ? new Date(e.timestamp).toLocaleString() : ""}</td>
									<td>${e.type || ""}</td>
									<td>$
										{e.description
											? e.description
											: e.data
												? JSON.stringify(e.data)
												: ""}
									</td>
								</tr>
							`;
          })
          .join("")}
			</tbody>
		</table>
	`;
}

export function renderOpsDocuments(data) {
  if (!data || !data.documents) {
    logger.warn("No ops documents available for this shipment", data);
    const el = document.getElementById("ops-documents");
    if (el) {
      el.innerHTML =
        "<form id='ops-doc-upload-form'><input type='file' id='ops-doc-file' /><button type='submit'>Upload Document</button></form><p>No documents uploaded.</p>";
    }
    return;
  }
  const docs = data.documents;
  const el = document.getElementById("ops-documents");
  if (!docs.length) {
    el.innerHTML =
      "<form id='ops-doc-upload-form'><input type='file' id='ops-doc-file' /><button type='submit'>Upload Document</button></form><p>No documents uploaded.</p>";
  } else {
    el.innerHTML = `
        <form id='ops-doc-upload-form'><input type='file' id='ops-doc-file' /><button type='submit'>Upload Document</button></form>
        <h3>Documents</h3>
        ${docs
          .map(
            (d) => `
                <div class="doc-block">
                    <h4>${d.type} (${d.status})</h4>
                    <ul>
                        ${
                          d.extractions && d.extractions.length
                            ? d.extractions
                                .map(
                                  (e) =>
                                    `<li>${e.key}: ${e.value}${
                                      e.confidence !== undefined
                                        ? ` (conf: ${e.confidence})`
                                        : ""
                                    }</li>`,
                                )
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
  // Upload handler
  const uploadForm = document.getElementById("ops-doc-upload-form");
  if (uploadForm) {
    uploadForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fileInput = document.getElementById("ops-doc-file");
      if (!fileInput.files.length) return;
      const file = fileInput.files[0];
      const formData = new FormData();
      formData.append("file", file);
      try {
        // TODO: currentShipmentId must be defined globally for this to work
        // Use double quotes and avoid ReferenceError for currentShipmentId
        const shipmentId =
          typeof window !== "undefined" &&
          typeof window.currentShipmentId !== "undefined"
            ? window.currentShipmentId
            : "";
        const res = await fetch(
          "/api/documents/upload?shipment_id=" + shipmentId,
          {
            method: "POST",
            body: formData,
          },
        );
        if (res.ok) {
          setTimeout(() => loadShipmentOps(shipmentId), 1500);
        }
      } catch (err) {
        logger.error("Document upload failed:", err);
      }
    });
  }
}

export function renderOpsMetrics(data) {
  const m = data.metrics;
  const el = document.getElementById("ops-metrics");
  el.innerHTML = `
				<h3>Operational Metrics</h3>

				<table class="detail-table">
						<tr><th>Last Update (hours)</th><td>${m.last_update_hours}</td></tr>
						<tr><th>SLA Status</th><td>${m.sla_status}</td></tr>
						<tr><th>Delay Risk</th><td>${m.delay_risk}</td></tr>
				</table>

				<h4>Agent Flags</h4>
				<ul>
						${
              m.agent_flags.length
                ? m.agent_flags.map((f) => `<li>${f}</li>`).join("")
                : "<li>No flags</li>"
            }
				</ul>

				<h4>Automation Actions</h4>
				<ul>
						${
              m.automation_actions.length
                ? m.automation_actions.map((a) => `<li>${a}</li>`).join("")
                : "<li>No actions</li>"
            }
				</ul>
		`;
}

export function renderOpsRouting(data) {
  const r =
    data && typeof data === "object" && data.routing ? data.routing : {};
  const el = document.getElementById("ops-routing");

  if (!r || typeof r !== "object") {
    el.innerHTML = "<p>No routing data available.</p>";
    return;
  }

  const legsHtml = (
    Array.isArray(r.routing_legs) && r.routing_legs.length ? r.routing_legs : []
  )
    .map(
      (leg) => `
		<tr>
			<td>${leg?.origin || ""}</td>
			<td>${leg?.destination || ""}</td>
			<td>${leg?.carrier || ""}</td>
			<td>${leg?.flight_number || ""}</td>
			<td>${leg?.etd || ""}</td>
			<td>${leg?.eta || ""}</td>
		</tr>
	`,
    )
    .join("");

  el.innerHTML = `
		<h3>Routing</h3>
		<table class="detail-table">
			<thead>
				<tr>
					<th>Origin</th>
					<th>Destination</th>
					<th>Carrier</th>
					<th>Flight #</th>
					<th>ETD</th>
					<th>ETA</th>
				</tr>
			</thead>
			<tbody>${legsHtml}</tbody>
		</table>
	`;
}
