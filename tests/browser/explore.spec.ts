import { expect, test } from "@playwright/test";
import { exposedControls } from "../../src/app/control-manifest";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

test("explore and glossary controls exactly match the manifest and remain bounded", async ({
  page,
}) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/explore");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /Explore released science ideas/i,
  );
  const expected = exposedControls
    .filter((entry) => entry.route === "/explore")
    .map((entry) => entry.controlId)
    .sort();
  const actual = await page
    .locator("main [data-control-id]")
    .evaluateAll((items) =>
      items.map((item) => item.getAttribute("data-control-id")!).sort(),
    );
  expect(actual).toEqual(expected);
  await page
    .locator('[data-control-id="EXPLORE-FILTER:activities"]')
    .selectOption("Cells");
  await expect(
    page.getByRole("link", { name: "Open Cell theory" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Taxonomy" })).toHaveCount(
    0,
  );
  await page.getByLabel("Search glossary").fill("mitochondria");
  await expect(
    page.getByRole("heading", { name: "Mitochondria" }),
  ).toBeVisible();
  await expect(page.getByText(/3\.1\.7 is not included/i)).toBeVisible();
  await page.setViewportSize({ width: 320, height: 900 });
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
  expect(pageErrors()).toEqual([]);
});

test("explore is reachable from home and returns a real no-match state", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("link", { name: "Browse released science ideas" })
    .click();
  await expect(page).toHaveURL(/\/explore$/);
  await page.getByLabel("Search glossary").fill("not-a-released-term");
  await expect(
    page.getByText(/No released glossary term matches/i),
  ).toBeVisible();
  await page.getByLabel("Search glossary").press("Escape");
  // Escape is a normal browser key here; clearing remains an explicit text-edit action.
  await page.getByLabel("Search glossary").fill("");
  await expect(page.getByText(/13 terms shown/i)).toBeVisible();
});
