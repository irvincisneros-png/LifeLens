import { expect, test } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });
const explanation =
  "Photosynthesis occurs in chloroplasts: carbon dioxide and water are rearranged into glucose and oxygen, while light energy is transferred into chemical energy stored in energy-rich substances. Cellular respiration occurs in mitochondria: glucose and oxygen are rearranged into carbon dioxide and water, while chemical energy from food molecules is transferred for cell activities. Plant cells carry out both photosynthesis and respiration. Animal cells respire but do not photosynthesise. Mitochondria do not make energy, and plants do not get food from soil.";
const limitation =
  "This simplified conceptual overview omits the many biochemical reaction steps and is not physically to scale.";
const mapping = {
  Photosynthesis: {
    Organelle: "chloroplasts",
    "Matter inputs": "carbon dioxide + water",
    "Matter outputs": "glucose + oxygen",
    "Energy transfer": "light to chemical stores",
    "Occurs in plant cells": "yes",
    "Occurs in animal cells": "no",
  },
  "Cellular respiration": {
    Organelle: "mitochondria",
    "Matter inputs": "glucose + oxygen",
    "Matter outputs": "carbon dioxide + water",
    "Energy transfer": "food molecules to cell activities",
    "Occurs in plant cells": "yes",
    "Occurs in animal cells": "yes",
  },
} as const;

test("cellular-process route saves deterministic mapping and independent correction", async ({
  page,
}) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Open cellular processes" }).click();
  await expect(page).toHaveURL(/\/cells\/processes$/);
  await expect(
    page.getByRole("navigation", { name: "Learning rhythm" }).getByRole("link"),
  ).toHaveCount(7);
  await expect(
    page.getByRole("button", { name: "Save process map" }),
  ).toBeDisabled();
  for (const [process, fields] of Object.entries(mapping))
    for (const [field, value] of Object.entries(fields))
      await page.getByLabel(`${process} ${field}`).selectOption(value);
  await page.getByRole("button", { name: "Check process maps" }).click();
  await expect(
    page.getByRole("button", { name: "Save process map" }),
  ).toBeEnabled();
  await page
    .getByLabel("Photosynthesis Organelle")
    .selectOption("mitochondria");
  await expect(
    page.getByRole("button", { name: "Save process map" }),
  ).toBeDisabled();
  await page
    .getByLabel("Photosynthesis Organelle")
    .selectOption("chloroplasts");
  await page.getByRole("button", { name: "Check process maps" }).click();
  await page.getByRole("button", { name: "Save process map" }).click();
  await page.getByLabel("Corrected process explanation").fill(explanation);
  await page.getByLabel("Model limitation").fill(limitation);
  await page.getByRole("button", { name: "Check explanation" }).click();
  await expect(
    page.getByRole("button", { name: "Save process explanation" }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Save process explanation" }).click();
  await page.goto("/progress");
  await expect(
    page
      .locator(".progress-card")
      .filter({ hasText: "Photosynthesis and cellular respiration" }),
  ).toContainText("secure");
  expect(errors()).toEqual([]);
});

test("help is attempt-gated, worked example locks saving and keyboard path fits 320 px", async ({
  page,
}) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/cells/processes");
  await expect(page.getByRole("button", { name: "Show prompt" })).toHaveCount(
    0,
  );
  await page.getByRole("button", { name: "Check explanation" }).click();
  await page.getByRole("button", { name: "Check explanation" }).click();
  await page.getByRole("button", { name: "Check explanation" }).click();
  await expect(page.getByRole("button", { name: "Show prompt" })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("button", { name: "Show practice-only example" }),
  ).toHaveCount(0);
  await page.getByLabel("Corrected process explanation").fill("incorrect but complete");
  await page.getByLabel("Model limitation").fill("incorrect but complete");
  await page.getByRole("button", { name: "Check explanation" }).click();
  await page.getByRole("button", { name: "Check explanation" }).click();
  await page.getByRole("button", { name: "Check explanation" }).click();
  await page
    .getByRole("button", { name: "Show practice-only example" })
    .focus();
  await page.keyboard.press("Enter");
  await page.getByLabel("Corrected process explanation").fill(explanation);
  await page.getByLabel("Model limitation").fill(limitation);
  await page.getByRole("button", { name: "Check explanation" }).click();
  await expect(
    page.getByRole("button", { name: "Save process explanation" }),
  ).toBeDisabled();
  await page.getByRole("button", { name: "Reset activity" }).click();
  await expect(page.getByLabel("Corrected process explanation")).toHaveValue(
    "",
  );
  expect(errors()).toEqual([]);
});

test("blocked browser storage reports memory-only evidence", async ({
  page,
}) => {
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
  await page.goto("/cells/processes");
  for (const [process, fields] of Object.entries(mapping))
    for (const [field, value] of Object.entries(fields))
      await page.getByLabel(`${process} ${field}`).selectOption(value);
  await page.getByRole("button", { name: "Check process maps" }).click();
  await page.getByRole("button", { name: "Save process map" }).click();
  await expect(
    page.getByText(/remains only while this tab stays open/i),
  ).toBeVisible();
});

test("linked process model keeps matter and energy controls separate", async ({
  page,
}) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.goto("/cells/processes");
  await expect(page.getByRole("img")).toHaveAccessibleName(
    /Inputs: carbon dioxide \+ water/i,
  );
  await page.getByRole("radio", { name: "Energy transfer" }).check();
  await expect(page.getByRole("img")).toHaveAccessibleName(
    /Light energy is transferred/i,
  );
  await page.getByRole("radio", { name: "Cellular respiration" }).check();
  await expect(
    page.locator(".process-flow-explorer").getByRole("status"),
  ).toContainText(/Plants respire as well as photosynthesise/i);
  await page.getByRole("button", { name: "Show outputs" }).click();
  await page.getByRole("button", { name: "Reset process model" }).click();
  await expect(page.getByRole("img")).toHaveAccessibleName(
    /Inputs: carbon dioxide \+ water/i,
  );
  expect(errors()).toEqual([]);
});
