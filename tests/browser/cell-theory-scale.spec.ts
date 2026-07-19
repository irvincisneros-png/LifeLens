import { expect, test } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";
test.use({ serviceWorkers: "block" });

const fill = async (page: import("@playwright/test").Page) => {
  await page.getByLabel(/All living things are made/i).fill("Living organisms are made from one or more cells, including both single-celled and multicellular organisms.");
  await page.getByLabel(/basic unit of structure/i).fill("Cells are the basic units of structure and function because living processes happen in cells that form the organism.");
  await page.getByLabel(/All cells come from/i).fill("New cells form when pre-existing cells divide, so cells do not appear spontaneously from non-living material.");
  await page.getByLabel("Model limitation").fill("This simplified scale model is not a measurement and different types of cells can have very different sizes.");
};
test("cell-theory route has a complete rhythm, scale interaction and independent evidence", async ({ page }) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Open cell theory activity" }).click();
  await expect(page).toHaveURL(/\/cells\/theory-scale$/); await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Cell-theory learning rhythm" }).getByRole("link")).toHaveCount(7);
  await page.getByRole("button", { name: "Move organism earlier" }).click();
  await page.getByRole("button", { name: "Move tissue earlier" }).click();
  await page.getByRole("button", { name: "Move tissue earlier" }).click();
  await page.getByRole("button", { name: "Check scale order" }).click();
  await expect(page.getByRole("button", { name: "Save checked scale order" })).toBeEnabled();
  await page.getByRole("button", { name: "Save checked scale order" }).click();
  await fill(page); await page.getByRole("button", { name: "Check complete explanation" }).click();
  await expect(page.getByRole("button", { name: "Save checked explanation" })).toBeEnabled(); await page.getByRole("button", { name: "Save checked explanation" }).click();
  await expect(page.getByText(/Saved anonymous cell-theory explanation evidence/i)).toBeVisible();
  expect(errors()).toEqual([]);
});

test("empty and malformed theory drafts do not unlock support", async ({ page }) => {
  await page.goto("/cells/theory-scale#check");
  const check = page.getByRole("button", { name: "Check explanation draft" });
  const hint = page.getByRole("button", { name: "Show hint" });
  const worked = page.getByRole("button", { name: "Show practice-only example" });
  await check.click();
  await check.click();
  await check.click();
  await expect(hint).toBeDisabled();
  await expect(worked).toBeDisabled();
  await page.getByLabel(/All living things are made/i).fill("<b>wrong</b>");
  await check.click();
  await expect(hint).toBeDisabled();
  await expect(worked).toBeDisabled();
  await fill(page);
  await page.getByLabel(/All living things are made/i).fill("Every living organism is only one cell and is therefore alive forever with no exceptions.");
  await check.click();
  await expect(page.getByRole("button", { name: "Show prompt" })).toBeEnabled();
  await expect(hint).toBeDisabled();
  await expect(worked).toBeDisabled();
});
