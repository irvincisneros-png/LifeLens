import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

const archiveGroups = {
  animal: ["kookaburra", "wombat", "blue-tongue"],
  plant: ["sunflower", "birds-nest-fern", "sphagnum"],
  fungus: ["oyster-mushroom", "bracket-fungus", "bread-mould"],
  protist: ["paramecium", "euglena", "diatoms"],
} as const;

async function completeSorting(page: Page) {
  for (const [group, specimens] of Object.entries(archiveGroups)) {
    for (const specimen of specimens) {
      await page.locator(`[data-control-id="GAME-ACTION:3.1.2:select-${specimen}"]`).click();
      await page.locator(`[data-control-id="GAME-ACTION:3.1.2:place-${group}"]`).click();
    }
  }
}

test("3.1.2 turns twelve detailed specimens into an ordered, searchable shared system", async ({ page }) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.goto("/play/3-1-2");

  await expect(page.getByRole("heading", { level: 1, name: "Curator Chaos: Biodiversity Rescue" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Full syllabus outcome 3.1.2" })).toContainText("Discuss the role and importance of classification in ordering and organising the diversity of life on Earth");
  await expect(page.locator(".biodiversity-game")).toHaveAttribute("data-phase", "sort");
  await expect(page.locator(".archive-specimen-grid button")).toHaveCount(12);
  await expect(page.locator(".archive-portrait").first()).toHaveCSS("background-image", /classification-atlas-v1\.png/);
  await expect(page.getByRole("list", { name: "Why classification matters" }).getByRole("listitem")).toHaveCount(4);

  await page.locator('[data-control-id="GAME-ACTION:3.1.2:select-kookaburra"]').click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:place-fungus"]').click();
  await expect(page.locator(".archive-feedback")).toContainText("conflicts with the record");
  await expect(page.locator(".archive-system-meter")).toContainText("0/12");

  await completeSorting(page);
  await expect(page.getByText("Twelve records ordered")).toBeVisible();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:start-identify"]').click();
  await expect(page.locator(".biodiversity-game")).toHaveAttribute("data-phase", "identify");

  await page.locator('[data-control-id="GAME-ACTION:3.1.2:identify-sunflower"]').click();
  await expect(page.locator(".archive-feedback")).toContainText("misses at least one scanner clue");
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:identify-paramecium"]').click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:compare-nutrition-route"]').click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:handover-name-shared-name"]').click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:handover-section-animals"]').click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:handover-evidence-recorded-features"]').click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.2:transmit"]').click();

  await expect(page.getByRole("heading", { name: "Chaos became a shared system." })).toBeVisible();
  await expect(page.locator(".archive-completion-wall .archive-portrait")).toHaveCount(12);
  await expect(page.getByRole("list", { name: "Why classification matters" })).toContainText("OrderonlineIdentifyonlineCompareonlineCommunicateonline");
  expect(errors()).toEqual([]);
});

test("3.1.2 remains keyboard-operable, contained and accessible at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/play/3-1-2");

  const specimen = page.locator('[data-control-id="GAME-ACTION:3.1.2:select-kookaburra"]');
  await specimen.focus();
  await expect(specimen).toBeFocused();
  await page.keyboard.press("Enter");
  const cabinet = page.locator('[data-control-id="GAME-ACTION:3.1.2:place-animal"]');
  await cabinet.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".archive-system-meter")).toContainText("1/12");

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  const smallestAction = await page.locator(".biodiversity-game button").evaluateAll((buttons) =>
    Math.min(...buttons.map((button) => button.getBoundingClientRect().height)),
  );
  expect(smallestAction).toBeGreaterThanOrEqual(44);

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical")).toEqual([]);
});
