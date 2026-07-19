import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("cell model explorer changes representation without overstating source evidence", async ({
  page,
}) => {
  await page.goto("/cells/compare");
  await page.getByLabel("Cell model", { exact: true }).selectOption("bacterial");
  await page.getByRole("radio", { name: "Function view" }).check();
  await page.getByRole("button", { name: "DNA region" }).click();
  await expect(page.locator(".cell-model-explorer").getByRole("status")).toContainText(
    "not inside a membrane-bound nucleus",
  );
  await page.getByRole("button", { name: "Separate structures" }).click();
  await expect(
    page.getByRole("button", { name: "Reassemble structures" }),
  ).toBeVisible();
});
