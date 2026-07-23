import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import {
  CANDY_ASSORTMENT,
  CANDY_SORT_ROUNDS,
  CLASSIFICATION_GAME_BENEFITS,
  LIVING_SORT_ROUNDS,
} from "../../src/games/living/outcome-games-living";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

async function completeCandyStage(page: Page) {
  for (const round of CANDY_SORT_ROUNDS) {
    for (const id of round.itemIds) {
      const candy = CANDY_ASSORTMENT.find((item) => item.id === id)!;
      await page.locator(`[data-control-id="GAME-DRAG:3.1.2:candy-${round.id}-${id}"]`)
        .dragTo(page.locator(`[data-control-id="GAME-DROP:3.1.2:candy-${round.id}-${candy[round.id]}"]`));
    }
    await page.locator(`[data-control-id="GAME-ACTION:3.1.2:candy-next-${round.id}"]`).click();
  }
}

async function completeLivingStage(page: Page) {
  for (const round of LIVING_SORT_ROUNDS) {
    if (round.id !== "size") {
      await page.locator(`[data-control-id="GAME-ACTION:3.1.2:living-rule-${round.id}"]`).click();
    }
    for (const item of round.items) {
      await page.locator(`[data-control-id="GAME-DRAG:3.1.2:living-${round.id}-${item.id}"]`)
        .dragTo(page.locator(`[data-control-id="GAME-DROP:3.1.2:living-${round.id}-${item.answer}"]`));
    }
    await page.locator(`[data-control-id="GAME-ACTION:3.1.2:living-next-${round.id}"]`).click();
  }
}

test("3.1.2 teaches classification through candy, buttons and everyday living things", async ({ page }) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.goto("/play/3-1-2");

  await expect(page.getByRole("heading", { level: 1, name: "Sort It Out: Classification Challenge" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Full syllabus outcome 3.1.2" })).toContainText("Discuss the role and importance of classification in ordering and organising the diversity of life on Earth");
  await expect(page.locator(".sorting-game")).toHaveAttribute("data-phase", "candy");
  await expect(page.locator(".candy-conveyor .candy-visual")).toHaveCount(12);
  await expect(page.locator('.candy-conveyor .candy-visual[data-candy="jumbo-lollipop"]')).toHaveCount(1);
  await expect(page.locator('.candy-conveyor .candy-visual[data-candy="liquorice-stick"]')).toHaveCount(1);
  await expect(page.locator(".drag-piece")).toHaveCount(6);
  await expect(page.locator(".drop-zone")).toHaveCount(2);
  await expect(page.locator(".sorting-card-actions")).toHaveCount(0);
  await expect(page.locator(".sorting-game")).not.toContainText(/Animals section|Plants section|Fungi section|Protists|Paramecium|one cell/i);

  await page.locator('[data-control-id="GAME-DRAG:3.1.2:candy-size-mini-mint"]')
    .dragTo(page.locator('[data-control-id="GAME-DROP:3.1.2:candy-size-large"]'));
  await expect(page.locator(".sorting-feedback")).toContainText("sorting rule");
  await expect(page.locator(".placed-piece")).toHaveCount(0);

  await completeCandyStage(page);
  await expect(page.locator(".sorting-game")).toHaveAttribute("data-phase", "buttons");
  await expect(page.locator(".button-piece")).toHaveCount(10);

  await page.locator('[data-control-id="GAME-ACTION:3.1.2:button-rule-colour"]').check();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:button-rule-owner"]').check();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:button-rule-luck"]').check();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:button-check"]').click();
  await expect(page.locator(".sorting-feedback")).toContainText("observed or measured");
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:button-rule-owner"]').uncheck();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:button-rule-luck"]').uncheck();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:button-rule-shape"]').check();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:button-rule-holes"]').check();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:button-check"]').click();

  await expect(page.locator(".sorting-game")).toHaveAttribute("data-phase", "living");
  await expect(page.getByText("Sort by size compared with a school backpack.")).toBeVisible();
  await expect(page.locator(".drag-piece .living-visual")).toHaveCount(6);
  await expect(page.locator('.living-visual[data-specimen="kookaburra"]')).toHaveCount(1);
  await expect(page.locator(".living-symbol")).toHaveCount(0);
  await completeLivingStage(page);
  await expect(page.locator(".sorting-game")).toHaveAttribute("data-phase", "why");

  for (const benefit of CLASSIFICATION_GAME_BENEFITS.filter((item) => item.correct)) {
    await page.locator(`[data-control-id="GAME-ACTION:3.1.2:benefit-${benefit.id}"]`).check();
  }
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:benefits-check"]').click();

  await expect(page.getByRole("heading", { name: "One collection. Many useful lenses." })).toBeVisible();
  await expect(page.locator(".sorting-completion")).toContainText("order and organise");
  await expect(page.locator(".sorting-completion")).toContainText("identify living things");
  await expect(page.locator(".sorting-completion")).toContainText("compare similarities and differences");
  await expect(page.locator(".sorting-completion")).toContainText("communicate using shared criteria");
  expect(errors()).toEqual([]);
});

test("3.1.2 remains keyboard-operable, contained and accessible at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/play/3-1-2");

  const piece = page.locator('[data-control-id="GAME-DRAG:3.1.2:candy-size-mini-mint"]');
  await piece.focus();
  await expect(piece).toBeFocused();
  await page.keyboard.press("Enter");
  const tray = page.locator('[data-control-id="GAME-DROP:3.1.2:candy-size-small"]');
  await tray.focus();
  await expect(tray).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator(".placed-piece")).toHaveCount(1);

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  const smallestAction = await page.locator(".sorting-game button, .drag-piece, .drop-zone").evaluateAll((controls) =>
    Math.min(...controls.map((control) => control.getBoundingClientRect().height)),
  );
  expect(smallestAction).toBeGreaterThanOrEqual(44);

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical")).toEqual([]);
});
