import { test, expect } from "@playwright/test";

test("navigate from home to trips", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /view trips/i }).click();
  await expect(page).toHaveURL(/\/trips$/);
  await expect(page.getByRole("heading", { name: "Trips" })).toBeVisible();
});

test("create a new trip", async ({ page }) => {
  await page.goto("/trips/new");

  await page.getByLabel("Name").fill("Ocean Break");
  await page.getByLabel("Destination").fill("Barcelona");
  await page.getByLabel("Start Date").fill("2026-09-01");
  await page.getByLabel("End Date").fill("2026-09-05");
  await page.getByLabel("Budget").fill("1500");
  await page.getByLabel("Status").selectOption("ACTIVE");
  await page
    .getByLabel("Description")
    .fill("A relaxed seaside trip with work-friendly cafes.");

  await page.getByRole("button", { name: /save trip/i }).click();
  await page.getByRole("button", { name: /next/i }).click();
  await expect(page.getByText("Ocean Break")).toBeVisible();
});

test("edit an existing trip", async ({ page }) => {
  await page.goto("/trips/1/edit");

  await page.getByLabel("Name").fill("Spring in Lisbon Updated");
  await page.getByRole("button", { name: /save changes/i }).click();

  await expect(
    page.getByRole("heading", { name: /spring in lisbon updated/i })
  ).toBeVisible();
});

test("delete a trip from the list", async ({ page }) => {
  await page.goto("/trips");

  const row = page.getByRole("row", { name: /spring in lisbon/i });
  await row.getByRole("button", { name: /delete/i }).click();
  await page
    .getByRole("dialog", { name: /delete trip/i })
    .getByRole("button", { name: /^delete$/i })
    .click();

  await expect(page.getByText("Spring in Lisbon")).toHaveCount(0);
});
