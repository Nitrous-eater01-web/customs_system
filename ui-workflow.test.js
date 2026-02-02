import { expect, test } from "@playwright/test";

test("End-to-end Command Center workflow", async ({ page }) => {
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      throw new Error("Console error detected: " + msg.text());
    }
  });

  await page.goto("/");
  await page.waitForLoadState("networkidle");

  // Dashboard → Shipments
  await page.getByText("Shipments", { exact: true }).click();
  await page.waitForSelector(".shipment-row");
  await page.locator(".shipment-row").first().click();
  await page.waitForSelector("#shipment-detail");

  // Shipments → Ops
  await page.getByText("Ops", { exact: true }).click();
  await page.waitForSelector("#ops-metrics");

  // Ops → Domestic
  await page.getByText("Domestic", { exact: true }).click();
  await page.waitForTimeout(300);

  // Domestic → AI Rules
  await page.getByText("AI Rules", { exact: true }).click();
  await page.fill("#ai-rules-principles", "Workflow principles");
  await page.fill("#ai-rules-voice", "Workflow voice");
  await page.fill("#ai-rules-behavior", "Workflow behavior");
  await page.getByText("Save", { exact: true }).click();
  await page.waitForTimeout(500);

  // Back to Dashboard
  await page.getByText("Dashboard", { exact: true }).click();
  await page.waitForTimeout(300);

  // No explicit expect needed beyond no errors; add one to assert we're still alive:
  await expect(page.getByText("Dashboard")).toBeVisible();
});
