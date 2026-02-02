let ALL_SHIPMENTS = [];

export function initCharts(shipments) {
  ALL_SHIPMENTS = shipments;
  renderCharts(shipments);
}

export function updateChartsForShipment(shipment) {
  // For now, just log; you can later zoom charts to this shipment’s lane
  console.log("Update charts for shipment:", shipment.id);
}

function renderCharts(data) {
  const airEl = document.getElementById("chart-airfreight");
  const fclEl = document.getElementById("chart-fcl");
  const lclEl = document.getElementById("chart-lcl");

  if (!airEl || !fclEl || !lclEl || typeof Chart === "undefined") return;

  const airCtx = airEl.getContext("2d");
  const fclCtx = fclEl.getContext("2d");
  const lclCtx = lclEl.getContext("2d");

  const airCount = data.filter((s) => s.mode === "Air").length;
  const seaCount = data.filter((s) => s.mode === "Sea").length;

  new Chart(airCtx, {
    type: "bar",
    data: {
      labels: ["Air", "Sea"],
      datasets: [
        {
          label: "Shipments",
          data: [airCount, seaCount],
          backgroundColor: ["#38bdf8", "#22c55e"],
        },
      ],
    },
    options: { plugins: { legend: { display: false } } },
  });

  new Chart(fclCtx, {
    type: "line",
    data: {
      labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
      datasets: [
        {
          label: "FCL TEU",
          data: [80, 120, 100, 140],
          borderColor: "#38bdf8",
        },
      ],
    },
    options: { plugins: { legend: { display: false } } },
  });

  new Chart(lclCtx, {
    type: "bar",
    data: {
      labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
      datasets: [
        {
          label: "LCL Volumes",
          data: [50, 60, 55, 70],
          backgroundColor: "#a855f7",
        },
      ],
    },
    options: { plugins: { legend: { display: false } } },
  });
}
