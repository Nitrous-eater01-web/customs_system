export function renderOpsShipment(container) {
  container.innerHTML = renderShipmentLayout("Ops Shipment (S)");
}

export function renderBrokerageShipment(container) {
  container.innerHTML = renderShipmentLayout("Brokerage Shipment (B)");
}

export function renderDomesticShipment(container) {
  container.innerHTML = renderShipmentLayout("Domestic Shipment (D)");
}

export function renderWarehouseShipment(container) {
  container.innerHTML = renderShipmentLayout("Warehouse Shipment (W)");
}

function renderShipmentLayout(title) {
  return `
    <div id="shipment-header"></div>
    <div id="shipment-actions"></div>
    <div class="panel">
      <h3>Shipment Health</h3>
      <div id="shipment-health"></div>
    </div>
    <div class="panel">
      <h3>SLA Performance</h3>
      <div id="shipment-sla"></div>
    </div>
    <div class="panel">
      <h2>${title}</h2>
      <div class="shipment-grid">
        <div><strong>Mode:</strong> AIR</div>
        <div><strong>Container:</strong> Loose</div>
        <div><strong>Type:</strong> Standard House</div>

        <div><strong>Shipper:</strong> ACCUBREAK</div>
        <div><strong>Consignee:</strong> BRITSPHERE</div>
        <div><strong>Local Client:</strong> ACCUBRAND</div>

        <div><strong>House Bill:</strong> USLAX</div>
        <div><strong>Origin:</strong> USLAX</div>
        <div><strong>Destination:</strong> GBMPE</div>
        <div><strong>ETD:</strong> 03-Jul-21 21:25</div>
        <div><strong>ETA:</strong> 05-Jul-21 15:55</div>

        <div><strong>Weight:</strong> 0.000 KG</div>
        <div><strong>Volume:</strong> 0.000 CBM</div>
        <div><strong>Packages:</strong> 0 PLT</div>

        <div><strong>Goods Value:</strong> 0.00 USD</div>
        <div><strong>Insurance Value:</strong> 0.00 USD</div>

        <div><strong>Incoterm:</strong> FOB</div>
        <div><strong>Freight:</strong> Freight Collect</div>

        <div><strong>Screening Status:</strong> NOT Screened</div>
        <div><strong>e-Freight Status:</strong> Open Security</div>
      </div>

      <div class="panel">
        <h3>Documents</h3>
        <button onclick="refreshShipmentDocuments(currentShipmentId)">Refresh Documents</button>
        <div id="shipment-documents-output" class="documents-container"></div>
      </div>

      <div class="panel">
        <h3>Document Intelligence</h3>
        <button onclick="runDocIntelForCase()">Run Doc Intel</button>
        <pre id="doc-intel-case-output"></pre>
      </div>

      <div class="panel">
        <h3>Exceptions & Alerts</h3>
        <button onclick="refreshShipmentExceptions(currentShipmentId)">Refresh Exceptions</button>
        <div id="shipment-exceptions-output" class="exceptions-container"></div>
      </div>

      <div class="panel">
        <h3>Financials</h3>
        <button onclick="refreshShipmentFinancials(currentShipmentId)">Refresh Financials</button>
        <div id="shipment-financials-output" class="financials-container"></div>
      </div>

      <div class="panel">
        <h3>AI Reasoning</h3>
        <button onclick="refreshShipmentAISummary(currentShipmentId)">Refresh AI Summary</button>
        <pre id="shipment-ai-output"></pre>
      </div>

      <div class="panel">
        <h3>Event Timeline</h3>
        <button onclick="refreshShipmentEventTimeline(currentShipmentId)">Refresh Timeline</button>
        <div id="shipment-event-timeline" class="timeline-container"></div>
      </div>

      <div class="panel">
        <h3>Predictive Risk & SLA Engine</h3>
        <button onclick="refreshShipmentRisk(currentShipmentId)">Refresh Risk</button>

        <div id="shipment-risk-bar-container">
          <div id="shipment-risk-bar"></div>
        </div>

        <div id="shipment-risk-output" class="risk-output"></div>
      </div>

      <div class="panel">
        <h3>Shipment Notes</h3>

        <div id="shipment-notes-list" class="notes-container"></div>

        <div class="note-composer">
          <textarea id="shipment-note-input" placeholder="Add a note..."></textarea>
          <button onclick="submitShipmentNote(currentShipmentId)">Save Note</button>
        </div>
      </div>

      <div class="panel">
        <h3>Audit Log</h3>
        <div id="shipment-audit-list" class="audit-container"></div>
      </div>

      <div class="panel">
        <h3>Activity Timeline</h3>
        <div id="shipment-activity-list" class="activity-container"></div>
      </div>

      <div class="panel">
        <h3>Custom Fields</h3>
        <div id="custom-fields"></div>
      </div>

      <div class="panel">
        <h3>Job Management Links</h3>
        <div id="job-links"></div>
      </div>

      <div class="panel">
        <h3>Metrics Strip</h3>
        <div><strong>On-Time %:</strong> 92%</div>
        <div><strong>Avg Delay:</strong> 1.2 days</div>
        <div><strong>Risk Level:</strong> Moderate</div>
        <div><strong>SLA Trend:</strong></div>
        <div id="sla-sparkline"></div>
        <button onclick="refreshDeepVisuals()">Refresh SLA Sparkline</button>
      </div>

      <div class="panel">
        <h3>Routing & Milestones</h3>

        <div class="routing-summary">
          <div><strong>Origin:</strong> USLAX</div>
          <div><strong>Destination:</strong> GBMPE</div>
          <div><strong>ETD:</strong> 03-Jul-21 21:25</div>
          <div><strong>ETA:</strong> 05-Jul-21 15:55</div>
          <div><strong>Status:</strong> In Transit</div>
        </div>

        <button onclick="refreshShipmentMilestones(currentShipmentId)">Refresh Milestones</button>

        <div id="shipment-milestones-output" class="milestones-container"></div>
      </div>
    </div>
  `;
}

export function renderOpsSpecific(container) {
  container.innerHTML += `
    <div class="panel">
      <h3>Ops‑Specific Details</h3>
      <div class="ops-grid">
        <div><strong>Booking #:</strong> TBD</div>
        <div><strong>Carrier:</strong> TBD</div>
        <div><strong>Flight/Vessel:</strong> TBD</div>
        <div><strong>Compliance Status:</strong> TBD</div>
        <div><strong>Ops Notes:</strong></div>
        <textarea style="width:100%;height:80px;"></textarea>
      </div>
    </div>
  `;
}

export function renderBrokerageSpecific(container) {
  container.innerHTML += `
    <div class="panel">
      <h3>Brokerage‑Specific Details</h3>
      <div class="brokerage-grid">
        <div><strong>Customs Entry #:</strong> TBD</div>
        <div><strong>HTS Codes:</strong> TBD</div>
        <div><strong>Duties/Taxes:</strong> TBD</div>
        <div><strong>Clearance Status:</strong> TBD</div>
        <div><strong>Brokerage Notes:</strong></div>
        <textarea style="width:100%;height:80px;"></textarea>
      </div>
    </div>
  `;
}

export function renderDomesticSpecific(container) {
  container.innerHTML += `
    <div class="panel">
      <h3>Domestic‑Specific Details</h3>
      <div class="domestic-grid">
        <div><strong>Pickup Appointment:</strong> TBD</div>
        <div><strong>Delivery Appointment:</strong> TBD</div>
        <div><strong>Carrier:</strong> TBD</div>
        <div><strong>POD Status:</strong> TBD</div>
        <div><strong>Domestic Notes:</strong></div>
        <textarea style="width:100%;height:80px;"></textarea>
      </div>
    </div>
  `;
}

export function renderWarehouseSpecific(container) {
  container.innerHTML += `
    <div class="panel">
      <h3>Warehouse‑Specific Details</h3>
      <div class="warehouse-grid">
        <div><strong>Receiving Status:</strong> TBD</div>
        <div><strong>Putaway:</strong> TBD</div>
        <div><strong>Picking:</strong> TBD</div>
        <div><strong>Packing:</strong> TBD</div>
        <div><strong>Warehouse Notes:</strong></div>
        <textarea style="width:100%;height:80px;"></textarea>
      </div>
    </div>
  `;
}
