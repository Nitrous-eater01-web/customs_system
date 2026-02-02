import { expect, test } from "@playwright/test";

test("Full Command Center UI Smoke Test", async ({ page }) => {
  // Backend Mocking Layer (Offline Mode)
  // Shipments
  await page.route("**/api/shipments/**", async (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        shipment: { id: 1, status: "In Transit", sla_status: "On Time" },
        reasoning: "Mocked reasoning",
        documents: [],
      }),
    });
  });
  // Ops
  await page.route("**/api/ops/**", async (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        parties: {},
        metrics: {
          last_update_hours: 1,
          sla_status: "On Time",
          delay_risk: "Low",
          agent_flags: [],
          automation_actions: [],
        },
        routing: { routing_legs: [] },
        audit: [],
        documents: [],
        reasoning: {
          summary: "Mocked ops reasoning",
          sla_status: "On Time",
          risk: "Low",
        },
      }),
    });
  });
  // Domestic
  await page.route("**/api/domestic/**", async (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ shipments: [] }),
    });
  });
  // Documents upload
  await page.route("**/api/documents/upload**", async (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  });
  // AI Rules
  await page.route("**/api/ai_rules/**", async (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ ok: true }),
    });
  });
  // Warehouse
  await page.route("**/api/warehouse/**", async (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ items: [] }),
    });
  });

  // Stronger Logger Verification Layer
  const loggerMessages = { info: 0, warn: 0, error: 0 };
  page.on("console", (msg) => {
    const text = msg.text();
    if (msg.type() === "error") {
      throw new Error("Console error detected: " + text);
    }
    if (text.includes("logger.info")) loggerMessages.info++;
    if (text.includes("logger.warn")) loggerMessages.warn++;
    if (text.includes("logger.error")) loggerMessages.error++;
  });

  // 1. Load the app
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  // 2. Logger must fire at least once (info), and error/warn must be >= 0

  // 3. Click through sidebar panels
  const panels = [
    "Dashboard",
    "Shipments",
    "Ops",
    "Domestic",
    "Warehouse",
    "AI Rules",
  ];

  for (const panel of panels) {
    await page.getByText(panel, { exact: true }).click();
    await page.waitForTimeout(300);
  }

  // 4. Load a shipment from the table
  await page.getByText("Shipments", { exact: true }).click();
  await page.waitForSelector(".shipment-row");
  await page.locator(".shipment-row").first().click();
  await page.waitForSelector("#shipment-detail");

  // 5. Click through all shipment tabs
  const shipmentTabs = [
    "Actions",
    "Activity",
    "AI",
    "Audit",
    "Documents",
    "Exceptions",
    "Financials",
    "Header",
    "Health",
    "Milestones",
    "Notes",
    "Risk",
    "SLA",
    "Specific",
  ];

  for (const tab of shipmentTabs) {
    await page.getByText(tab, { exact: true }).click();
    await page.waitForTimeout(200);
  }

  // 6. Test document upload (mocked)
  const uploadInput = page.locator("#doc-file");
  if (await uploadInput.count()) {
    await uploadInput.setInputFiles({
      name: "test.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("dummy"),
    });

    await page.locator("#doc-upload-form button").click();
    await page.waitForTimeout(1500);
  }

  // 7. Test AI Rules save
  await page.getByText("AI Rules", { exact: true }).click();
  await page.fill("#ai-rules-principles", "Test principles");
  await page.fill("#ai-rules-voice", "Test voice");
  await page.fill("#ai-rules-behavior", "Test behavior");
  await page.getByText("Save", { exact: true }).click();
  await page.waitForTimeout(500);

  // 8. Logger Verification: logger must have fired
  expect(loggerMessages.length).toBeGreaterThan(0);

  // 9. Multi-resolution visual regression: dashboard screenshots
  const viewports = [
    { width: 1920, height: 1080, name: "desktop-1080p" },
    { width: 1440, height: 900, name: "desktop-1440" },
    { width: 1280, height: 720, name: "desktop-720p" },
  ];
  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(300);
    await expect(page).toHaveScreenshot(`dashboard-${vp.name}.png`);
  }

  // 10. Logger assertions
  expect(loggerMessages.info).toBeGreaterThan(0);
  expect(loggerMessages.error).toBeGreaterThanOrEqual(0);
  expect(loggerMessages.warn).toBeGreaterThanOrEqual(0);
});
