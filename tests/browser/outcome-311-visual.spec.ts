import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

const correctPath = [
  ["movement", "advance-time"],
  ["respiration", "glucose-oxygen"],
  ["sensitivity", "gentle-touch"],
  ["growth", "divide-cells"],
  ["reproduction", "pollen-stigma"],
  ["excretion", "co2-lungs"],
  ["nutrition", "light-water-co2"],
] as const;

test("3.1.1 is a seven-station visual MRS GREN game with preserved wrong-action feedback", async ({ page }) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.goto("/play/3-1-1");

  await expect(page.getByRole("heading", { level: 1, name: "MRS GREN: Signs of Life" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Build the MRS GREN combo." })).toBeVisible();
  await expect(page.locator(".mrs-game")).toBeVisible();
  await expect(page.locator('.mrs-atlas-panel[data-panel="movement"]')).toBeVisible();
  await expect(page.getByRole("navigation", { name: "MRS GREN station progress" }).getByRole("button")).toHaveCount(7);
  await expect(page.getByRole("navigation", { name: "Mini-game navigation" })).toContainText("All mini-games");
  await expect(page.getByRole("navigation", { name: "Primary navigation" })).toHaveCount(0);
  await expect(page.locator('[data-control-id="GAME-DEEPER:3.1.1"]')).toHaveCount(0);

  const movementModel = page.locator('.mrs-model[data-model="movement"]');
  await page.locator('[data-control-id="GAME-ACTION:3.1.1:movement:drag-specimens"]').click();
  await expect(page.locator(".mrs-live-feedback")).toContainText("not evidence that an organism moved");
  await expect(movementModel).toHaveAttribute("data-powered", "false");
  await expect(page.locator(".mrs-combo")).toContainText("0/7");

  for (const [station, action] of correctPath) {
    const model = page.locator(`.mrs-model[data-model="${station}"]`);
    await page.locator(`[data-control-id="GAME-ACTION:3.1.1:${station}:${action}"]`).click();
    await expect(model).toHaveAttribute("data-powered", "true");
    await page.locator(`[data-control-id="GAME-ACTION:3.1.1:${station}:advance"]`).click();
  }

  await expect(page.getByRole("heading", { name: "MRS GREN fully powered!" })).toBeVisible();
  await expect(page.locator(".mrs-completion-word > span")).toHaveCount(7);
  expect(errors()).toEqual([]);
});

test("3.1.1 remains keyboard-operable, contained and accessible at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/play/3-1-1");

  const movementControl = page.locator('[data-control-id="GAME-ACTION:3.1.1:movement:advance-time"]');
  await movementControl.focus();
  await expect(movementControl).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator('.mrs-model[data-model="movement"]')).toHaveAttribute("data-powered", "true");

  const stage = await page.locator(".mrs-visual-stage").boundingBox();
  expect(stage?.height).toBeGreaterThanOrEqual(400);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  const smallestAction = await page.locator(".mrs-game button").evaluateAll((buttons) =>
    Math.min(...buttons.map((button) => button.getBoundingClientRect().height)),
  );
  expect(smallestAction).toBeGreaterThanOrEqual(44);

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical")).toEqual([]);
});
