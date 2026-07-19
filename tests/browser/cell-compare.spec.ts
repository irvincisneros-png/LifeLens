import { expect, test } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

const explanation =
  "Both selected models share a cell membrane, cytoplasm, nucleus containing DNA and mitochondria. The selected plant model also includes a cell wall and chloroplasts, without claiming every plant cell has these visible structures.";
const limitation =
  "These selected typical teaching diagrams cannot represent every plant or animal cell, and a diagram label does not prove visibility in a particular micrograph.";

test("cell comparison saves separate identification and explanation evidence", async ({
  page,
}) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Open cell comparison" }).click();
  await expect(page).toHaveURL(/\/cells\/compare$/);
  await expect(
    page
      .getByRole("navigation", { name: "Cell-comparison learning rhythm" })
      .getByRole("link"),
  ).toHaveCount(7);

  await page
    .getByRole("button", { name: "Check structure identification" })
    .click();
  await expect(
    page.getByRole("button", { name: "Save structure evidence" }),
  ).toBeDisabled();
  for (const [label, placement] of [
    ["Cell membrane placement", "both"],
    ["Cytoplasm placement", "both"],
    ["Nucleus containing DNA placement", "both"],
    ["Mitochondria placement", "both"],
    ["Cell wall placement", "plant"],
    ["Chloroplast placement", "plant"],
    ["Large central vacuole placement", "plant"],
  ] as const)
    await page.getByLabel(label).selectOption(placement);
  await page.getByLabel("Cell membrane placement").selectOption("plant");
  await page
    .getByRole("button", { name: "Check structure identification" })
    .click();
  await expect(
    page.getByRole("button", { name: "Save structure evidence" }),
  ).toBeDisabled();
  await page.getByLabel("Cell membrane placement").selectOption("both");
  await page
    .getByRole("button", { name: "Check structure identification" })
    .click();
  await expect(
    page.getByRole("button", { name: "Save structure evidence" }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Save structure evidence" }).click();

  await page.getByLabel("Comparison explanation").fill(explanation);
  await page.getByLabel("Model limitation").fill(limitation);
  await page.getByRole("button", { name: "Check complete comparison" }).click();
  await expect(
    page.getByRole("button", { name: "Save comparison evidence" }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Save comparison evidence" }).click();

  await page.goto("/progress");
  await expect(
    page
      .locator(".progress-card")
      .filter({ hasText: "Shared cell structures" }),
  ).toContainText("secure");
  await expect(
    page
      .locator(".progress-card")
      .filter({ hasText: "Plant and animal cell comparison" }),
  ).toContainText("secure");
  expect(errors()).toEqual([]);
});

test("attempt-gated help locks worked examples and remains usable at 320 pixels", async ({
  page,
}) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/cells/compare");
  const prompt = page.getByRole("button", { name: "Show prompt" });
  const hint = page.getByRole("button", { name: "Show hint" });
  const worked = page.getByRole("button", {
    name: "Show practice-only example",
  });
  await expect(prompt).toBeDisabled();
  await page.getByRole("button", { name: "Check comparison draft" }).click();
  await page.getByRole("button", { name: "Check comparison draft" }).click();
  await page.getByRole("button", { name: "Check comparison draft" }).click();
  await expect(prompt).toBeDisabled();
  await expect(hint).toBeDisabled();
  await expect(worked).toBeDisabled();
  await page.getByLabel("Comparison explanation").fill("incorrect but complete");
  await page.getByLabel("Model limitation").fill("incorrect but complete");
  await page.getByRole("button", { name: "Check comparison draft" }).click();
  await expect(prompt).toBeEnabled();
  await page.getByRole("button", { name: "Check comparison draft" }).click();
  await expect(hint).toBeEnabled();
  await page.getByRole("button", { name: "Check comparison draft" }).click();
  await expect(worked).toBeEnabled();
  await worked.focus();
  await page.keyboard.press("Enter");
  await page.getByLabel("Comparison explanation").fill(explanation);
  await page.getByLabel("Model limitation").fill(limitation);
  await page.getByRole("button", { name: "Check complete comparison" }).click();
  await expect(
    page.getByRole("button", { name: "Save comparison evidence" }),
  ).toBeDisabled();
  await expect(page.locator("body")).toHaveCSS("overflow-x", "visible");
  expect(errors()).toEqual([]);
});

test("storage failure uses honest memory fallback without page errors", async ({
  page,
}) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get: () => {
        throw new Error("local unavailable");
      },
    });
    Object.defineProperty(window, "sessionStorage", {
      configurable: true,
      get: () => {
        throw new Error("session unavailable");
      },
    });
  });
  await page.goto("/cells/compare");
  await expect(
    page.getByText(/Saved cells evidence could not be read/i),
  ).toBeVisible();
  expect(errors()).toEqual([]);
});

test("cell model supports bounded bacterial comparison, representation changes and same-scale view", async ({
  page,
}) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/cells/compare");
  await page
    .getByLabel("Cell model", { exact: true })
    .selectOption("bacterial");
  await expect(page.getByText(/no membrane-bound nucleus/i)).toBeVisible();
  await page.getByRole("radio", { name: "Function view" }).check();
  await page.getByRole("button", { name: "DNA region" }).click();
  await expect(page.locator(".cell-model-explorer").getByRole("status")).toContainText(
    /not inside a membrane-bound nucleus/i,
  );
  await page.getByRole("button", { name: "Separate structures" }).click();
  await expect(
    page.getByRole("button", { name: "Reassemble structures" }),
  ).toBeVisible();
  await expect(page.locator(".same-scale-comparison")).toContainText(
    "Selected plant model",
  );
  await page.getByRole("button", { name: "Reset cell model" }).click();
  await expect(page.getByLabel("Cell model", { exact: true })).toHaveValue(
    "plant",
  );
  expect(errors()).toEqual([]);
});
