import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { releasedOutcomeCatalogue } from "../../src/outcomes/catalogue";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });
test.setTimeout(120_000);

test("public outcome game lobby exposes all 18 stable student links and no deferred substitute", async ({ page }) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.goto("/play");
  await expect(page.getByRole("heading", { level: 1, name: /pick an outcome/i })).toBeVisible();
  await expect(page.locator('[data-control-id^="GAME-LAUNCH:"]')).toHaveCount(18);
  await expect(page.locator('a[href="/play/3-1-7"]')).toHaveCount(0);
  await expect(page.locator("textarea")).toHaveCount(0);
  expect(errors()).toEqual([]);
});

test("every released outcome game deep-links, refreshes, fits at phone width and stays free of essays and evidence writes", async ({ page }) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.setViewportSize({ width: 320, height: 900 });

  for (const game of releasedOutcomeCatalogue) {
    await page.goto(game.playPath);
    await expect(page.getByRole("heading", { level: 1, name: game.gameTitle })).toBeVisible();
    const firstAction = page.locator('[data-control-id^="GAME-ACTION:"]:not([disabled])').first();
    await expect(firstAction).toBeVisible();
    await expect(page.locator("textarea, input[type='text']")).toHaveCount(0);
    await expect(page.getByRole("link", { name: game.deepLabel })).toHaveAttribute("href", game.deepPath);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
    const before = await page.evaluate(() => ({ local: Object.keys(localStorage).sort(), session: Object.keys(sessionStorage).sort() }));
    await firstAction.click();
    const after = await page.evaluate(() => ({ local: Object.keys(localStorage).sort(), session: Object.keys(sessionStorage).sort() }));
    expect(after).toEqual(before);
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: game.gameTitle })).toBeVisible();
  }

  expect(errors()).toEqual([]);
});

test("Branching Trail completes and replays with keyboard activation only", async ({ page }) => {
  await page.goto("/play/3-1-6");
  const press = async (name: string | RegExp) => {
    const button = page.getByRole("button", { name });
    await button.focus();
    await expect(button).toBeFocused();
    await page.keyboard.press("Enter");
  };

  await press("The supplied record describes body scales");
  await press("The supplied record describes no limbs");
  await press("The supplied record describes hair/fur");
  await press("The supplied record describes hind legs larger than forelimbs");
  await expect(page.getByRole("heading", { name: /identified both specimens/i })).toBeVisible();
  await press("Play again");
  await expect(page.getByText(/Mystery specimen 1/i)).toBeVisible();
});

test("Teacher outcome launcher links directly to every public mini-game without learner data", async ({ page }) => {
  await page.goto("/teacher");
  await expect(page.locator('[data-control-id^="TEACHER-GAME-OPEN:"]')).toHaveCount(19);
  for (const game of releasedOutcomeCatalogue) {
    await expect(page.locator(`[data-control-id="TEACHER-GAME-OPEN:${game.code}"]`)).toHaveAttribute("href", game.playPath);
  }
});

test("drawing error and completion states stay accessible and contained at phone width", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/play/3-2-7");
  await page.getByRole("button", { name: "Nucleus" }).click();
  await expect(page.getByRole("status").filter({ hasText: "not supported" })).toBeVisible();

  const errorResults = await new AxeBuilder({ page }).analyze();
  expect(errorResults.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical")).toEqual([]);

  for (const point of [1, 2, 3, 4, 5, 6]) {
    await page.getByRole("button", { name: `Place outline node ${point}` }).click();
  }
  await page.getByRole("button", { name: "Select single-line drawing tool" }).click();
  await page.getByRole("button", { name: "Cell outline" }).click();
  await page.getByRole("button", { name: "5 µm scale bar" }).click();
  await page.getByRole("button", { name: "Check scientific sketch" }).click();
  await expect(page.getByRole("heading", { name: "Observation-based sketch complete" })).toBeVisible();

  const completeResults = await new AxeBuilder({ page }).analyze();
  expect(completeResults.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical")).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
});

test("deferred and unknown outcome game URLs are real not-found pages", async ({ request }) => {
  expect((await request.get("/play/3-1-7")).status()).toBe(404);
  expect((await request.get("/play/not-an-outcome")).status()).toBe(404);
});
