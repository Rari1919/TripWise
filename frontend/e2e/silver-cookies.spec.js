import { test, expect } from "@playwright/test";

test("stores preference and activity cookies through UI actions", async ({ page }) => {
  await page.goto("/trips");

  await page
    .getByLabel(/default status for new trips/i)
    .selectOption("COMPLETED");

  const prefCookie = await page.evaluate(() => document.cookie);
  expect(prefCookie).toContain("tw_pref_status=COMPLETED");

  await page.getByRole("link", { name: /add trip/i }).click();

  await page.getByLabel("Name").fill("Cookie Trail");
  await page.getByLabel("Destination").fill("Bologna");
  await page.getByLabel("Start Date").fill("2026-11-10");
  await page.getByLabel("End Date").fill("2026-11-13");
  await page.getByLabel("Budget").fill("700");
  await page
    .getByLabel("Description")
    .fill("Silver cookie scenario for activity and preference tracking.");

  await expect(page.getByLabel("Status")).toHaveValue("COMPLETED");
  await page.getByRole("button", { name: /save trip/i }).click();

  const cookiesAfterCreate = await page.evaluate(() => document.cookie);
  expect(cookiesAfterCreate).toContain("tw_last_action=Created%20a%20trip");
  expect(cookiesAfterCreate).toContain("tw_last_activity=");
});
