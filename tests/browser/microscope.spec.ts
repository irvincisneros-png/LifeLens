import { expect, test } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

test("student microscope exposes the complete seven-step rhythm and semantic state", async ({ page }) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/microscope");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Evidence comes before labels");
  const rhythmNav = page.getByRole("navigation", { name: "Microscope learning steps" });
  for (const step of ["Orient", "Learn", "Explore", "Investigate", "Check", "Explain", "Connect"]) {
    await expect(rhythmNav.getByRole("link", { name: new RegExp(step, "i") })).toBeVisible();
  }
  await expect(page.getByText("Current microscope state — semantic alternative")).toBeVisible();
  await expect(page.getByRole("row", { name: /Objective \/ total/ })).toContainText("4× / 40×");
  await expect(page.getByText(/Teacher science review pending/)).toBeVisible();
  expect(pageErrors()).toEqual([]);
});

test("objective, stage, focus and display controls preserve safety invariants", async ({ page }) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/microscope");
  await page.getByRole("radio", { name: "10×" }).click();
  await expect(page.locator(".scope-notice")).toContainText("Centre the specimen");
  await expect(page.getByRole("radio", { name: "4×" })).toBeChecked();
  await page.getByRole("button", { name: "Centre", exact: true }).click();
  await page.getByRole("radio", { name: "10×" }).click();
  await expect(page.getByRole("row", { name: /Objective \/ total/ })).toContainText("10× / 100×");
  await page.getByRole("button", { name: "Move specimen left" }).click();
  await page.getByRole("button", { name: "Move specimen left" }).click();
  await expect(page.getByRole("row", { name: "Stage" })).toContainText("not centred");
  await page.getByRole("button", { name: "Centre", exact: true }).click();
  await page.getByRole("radio", { name: "40×", exact: true }).click();
  await page.getByRole("button", { name: "Coarse focus higher" }).click();
  await expect(page.locator(".scope-notice")).toContainText("locked at 40×");
  await page.getByRole("slider", { name: "Illumination" }).fill("90");
  await page.getByRole("slider", { name: "Contrast" }).fill("130");
  await page.getByLabel("Stain or display preset").selectOption("contrast assist");
  await expect(page.getByRole("row", { name: /Illumination \/ contrast/ })).toContainText("90% / 130%");
  await page.getByRole("button", { name: "Reset microscope view" }).click();
  await expect(page.getByRole("row", { name: /Objective \/ total/ })).toContainText("4× / 40×");
  await expect(page.locator(".scope-notice")).toContainText("Submitted evidence and the results table were preserved");
  expect(pageErrors()).toEqual([]);
});

test("measurement is refused for qualitative slides and enabled only for the source scale bar", async ({ page }) => {
  await page.goto("/microscope");
  await expect(page.getByRole("button", { name: "Measure specimen size" })).toBeDisabled();
  await expect(page.getByText(/Measurement unavailable/)).toBeVisible();
  await page.getByLabel("Specimen slide").selectOption("mic-nanoflagellate-scale");
  await expect(page.getByRole("button", { name: "Measure specimen size" })).toBeEnabled();
  await page.getByRole("button", { name: "Measure specimen size" }).click();
  await page.getByLabel("Fraction of field occupied").fill("0.5");
  await page.getByRole("button", { name: "Calculate estimate" }).click();
  await expect(page.getByText(/Estimated horizontal size: 100 µm/)).toBeVisible();
  await page.getByRole("button", { name: "Add size estimate to observation" }).click();
  await expect(page.getByLabel(/Observation for Nanoflagellate/)).toContainText("Estimated horizontal size");
});

test("check help is attempt-gated and false answers receive specific feedback", async ({ page }) => {
  await page.goto("/microscope#check");
  const firstQuestion = page.locator(".question-card").first();
  await expect(firstQuestion.getByRole("button", { name: "Show a targeted hint" })).toBeDisabled();
  await expect(firstQuestion).toContainText("Try the question once");
  await firstQuestion.getByLabel("Answer").fill("50");
  await firstQuestion.getByRole("button", { name: "Check answer 1" }).click();
  await expect(firstQuestion).toContainText("added the lens values");
  await firstQuestion.getByRole("button", { name: "Show a targeted hint" }).click();
  await expect(firstQuestion).toContainText("Total magnification = eyepiece");
  await expect(firstQuestion.getByRole("button", { name: "Show worked reasoning" })).toBeDisabled();
  await expect(firstQuestion).toContainText("Make two attempts");
  await firstQuestion.getByRole("button", { name: "Check answer 1" }).click();
  await firstQuestion.getByRole("button", { name: "Show worked reasoning" }).click();
  await expect(firstQuestion).toContainText("10 × 40 = 400");
  await page.getByRole("textbox", { name: "Claim", exact: true }).fill("more magnification always shows more detail");
  await page.getByRole("textbox", { name: "Evidence", exact: true }).fill("field of view and objective are words without a recorded result");
  await page.getByRole("textbox", { name: "Reasoning", exact: true }).fill("This supports the claim because it repeats scientific words.");
  await page.getByRole("button", { name: "Save explanation evidence" }).click();
  await expect(page.getByText(/Revise the claim/)).toBeVisible();
  await page.getByLabel(/SEM uses electrons/).check();
  await page.getByRole("button", { name: "Check connection" }).click();
  await expect(page.getByText(/Correct\. The SEM uses electrons/)).toBeVisible();
});

test("empty and malformed checks do not unlock microscope support", async ({ page }) => {
  await page.goto("/microscope#check");
  const firstQuestion = page.locator(".question-card").first();
  const check = firstQuestion.getByRole("button", { name: "Check answer 1" });
  const hint = firstQuestion.getByRole("button", { name: "Show a targeted hint" });
  const worked = firstQuestion.getByRole("button", { name: "Show worked reasoning" });
  await check.click();
  await check.click();
  await check.click();
  await expect(hint).toBeDisabled();
  await expect(worked).toBeDisabled();
  await firstQuestion.getByLabel("Answer").fill("not a number");
  await check.click();
  await expect(hint).toBeDisabled();
  await expect(worked).toBeDisabled();
  await firstQuestion.getByLabel("Answer").fill("50");
  await check.click();
  await expect(hint).toBeEnabled();
  await expect(worked).toBeDisabled();
});

test("asset failure keeps the semantic microscope and offers no decorative substitute", async ({ page }) => {
  await page.goto("/microscope?fixture=asset-error");
  await expect(page.getByRole("alert").filter({ hasText: "Specimen image unavailable" })).toBeVisible();
  await expect(page.getByText("Current microscope state — semantic alternative")).toBeVisible();
  await expect(page.getByText(/No decorative substitute/)).toBeVisible();
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`microscope has no page-level horizontal loss at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/microscope");
    const dimensions = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
    await expect(page.getByRole("button", { name: "Reset microscope view" })).toBeVisible();
  });
}
