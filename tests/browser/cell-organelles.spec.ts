import { expect, test } from "@playwright/test";
import { ORGANELLES } from "@/src/science/cells/organelles-engine";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

const correction = "The selective cell membrane regulates movement. Cytoplasm is a region where many reactions occur. The nucleus contains DNA and gene information that helps regulate activities. Mitochondria are sites of respiration that transfer energy from food molecules. Chloroplasts use light in photosynthesis to build energy-rich substances.";
const limitation = "This introductory model is a summary of complex processes with many steps and does not prove microscope visibility.";

test("organelle route requires a checked map and separate independent correction", async ({ page }) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Open organelle functions" }).click();
  await expect(page).toHaveURL(/\/cells\/organelles$/);
  await expect(page.getByRole("navigation", { name: "Learning rhythm" }).getByRole("link")).toHaveCount(7);
  await expect(page.getByRole("button", { name: "Save function map" })).toBeDisabled();
  for (const structure of ORGANELLES) await page.getByLabel(`${structure.label} function`).selectOption(structure.id);
  await page.getByRole("button", { name: "Check matches" }).click();
  await expect(page.getByRole("button", { name: "Save function map" })).toBeEnabled();
  await page.getByRole("button", { name: "Save function map" }).click();

  await page.getByLabel("Scientific correction").fill(correction);
  await page.getByLabel("Model limitation").fill(limitation);
  await expect(page.getByRole("button", { name: "Save correction" })).toBeDisabled();
  await page.getByRole("button", { name: "Check correction" }).click();
  await expect(page.getByRole("button", { name: "Save correction" })).toBeEnabled();
  await page.getByRole("button", { name: "Save correction" }).click();
  await page.goto("/progress");
  await expect(page.locator(".progress-card").filter({ hasText: "Organelle functions" })).toContainText("secure");
  expect(errors()).toEqual([]);
});

test("help is attempt-gated, worked support locks saving and narrow keyboard use remains available", async ({ page }) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/cells/organelles");
  await expect(page.getByRole("button", { name: "Show prompt" })).toHaveCount(0);
  await page.getByRole("button", { name: "Check correction" }).click();
  await page.getByRole("button", { name: "Check correction" }).click();
  await page.getByRole("button", { name: "Check correction" }).click();
  await expect(page.getByRole("button", { name: "Show prompt" })).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Show practice-only example" }),
  ).toHaveCount(0);
  await page.getByLabel("Scientific correction").fill("incorrect but complete");
  await page.getByLabel("Model limitation").fill("incorrect but complete");
  await page.getByRole("button", { name: "Check correction" }).click();
  await page.getByRole("button", { name: "Check correction" }).click();
  await page.getByRole("button", { name: "Check correction" }).click();
  const worked = page.getByRole("button", { name: "Show practice-only example" });
  await worked.focus();
  await page.keyboard.press("Enter");
  await page.getByLabel("Scientific correction").fill(correction);
  await page.getByLabel("Model limitation").fill(limitation);
  await page.getByRole("button", { name: "Check correction" }).click();
  await expect(page.getByRole("button", { name: "Save correction" })).toBeDisabled();
  await page.getByRole("button", { name: "Reset activity" }).click();
  await expect(page.getByLabel("Scientific correction")).toHaveValue("");
  expect(errors()).toEqual([]);
});

test("unavailable browser storage retains valid evidence in memory without false durability", async ({ page }) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { configurable: true, get: () => { throw new Error("local unavailable"); } });
    Object.defineProperty(window, "sessionStorage", { configurable: true, get: () => { throw new Error("session unavailable"); } });
  });
  await page.goto("/cells/organelles");
  for (const structure of ORGANELLES) await page.getByLabel(`${structure.label} function`).selectOption(structure.id);
  await page.getByRole("button", { name: "Check matches" }).click();
  await page.getByRole("button", { name: "Save function map" }).click();
  await expect(page.getByText(/remains only while this tab stays open/i)).toBeVisible();
  expect(errors()).toEqual([]);
});
