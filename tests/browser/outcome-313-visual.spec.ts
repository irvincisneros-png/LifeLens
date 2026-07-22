import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

const ranks = ["kingdom", "phylum", "class", "order", "family", "genus", "species"] as const;
const values = ["Animalia", "Chordata", "Mammalia", "Diprotodontia", "Macropodidae", "Macropus", "Macropus giganteus"] as const;

async function buildRankLens(page: Page) {
  for (const rank of ranks) await page.locator(`[data-control-id="GAME-ACTION:3.1.3:rank-${rank}"]`).click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:start-path"]').click();
}

test("3.1.3 visually narrows four animals through seven ranks and forges a binomial", async ({ page }) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.goto("/play/3-1-3");

  await expect(page.getByRole("heading", { level: 1, name: "Taxonomy Lens: Kangaroo ID" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Full syllabus outcome 3.1.3" })).toContainText("kingdom, phylum, class, order, family, genus and species");
  await expect(page.locator(".taxonomy-specimen-deck .taxonomy-portrait")).toHaveCount(4);
  await expect(page.locator(".taxonomy-portrait").first()).toHaveCSS("background-image", /taxonomy-atlas-v1\.png/);
  await expect(page.locator(".taxonomy-nest li")).toHaveCount(7);

  await page.locator('[data-control-id="GAME-ACTION:3.1.3:rank-species"]').click();
  await expect(page.locator(".taxonomy-feedback")).toContainText("cannot fit there");
  await expect(page.locator('.taxonomy-nest li[data-built="true"]')).toHaveCount(0);

  await buildRankLens(page);
  await expect(page.locator(".taxonomy-game")).toHaveAttribute("data-phase", "path");
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:path-kingdom-animalia"]').click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:path-phylum-chordata"]').click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:path-class-reptilia"]').click();
  await expect(page.locator(".taxonomy-feedback")).toContainText("closes the target route");
  await expect(page.locator('.taxonomy-route li[data-complete="true"]')).toHaveCount(2);
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:path-class-mammalia"]').click();
  await expect(page.locator('.taxonomy-branch-strip article[data-branched="true"]')).toHaveCount(2);

  for (const [index, value] of values.entries()) {
    if (index <= 2) continue;
    const rank = ranks[index];
    const slug = value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    await page.locator(`[data-control-id="GAME-ACTION:3.1.3:path-${rank}-${slug}"]`).click();
  }
  await expect(page.locator('.taxonomy-branch-strip article[data-branched="true"]')).toHaveCount(3);
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:start-name"]').click();

  await page.locator('[data-control-id="GAME-ACTION:3.1.3:name-lowercase-genus"]').click();
  await expect(page.locator(".taxonomy-feedback")).toContainText("uppercase letter");
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:name-genus"]').click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:name-uppercase-epithet"]').click();
  await expect(page.locator(".taxonomy-feedback")).toContainText("stays lowercase");
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:name-epithet"]').click();
  await page.locator('[data-control-id="GAME-ACTION:3.1.3:stamp-name"]').click();

  await expect(page.getByRole("heading", { name: "Seven nested ranks. One precise species name." })).toBeVisible();
  await expect(page.getByRole("list", { name: "Completed seven-rank classification" }).getByRole("listitem")).toHaveCount(7);
  await expect(page.locator(".taxonomy-completion-identity i")).toHaveText("Macropus giganteus");
  expect(errors()).toEqual([]);
});

test("3.1.3 is keyboard-operable, accessible and contained at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/play/3-1-3");

  const kingdom = page.locator('[data-control-id="GAME-ACTION:3.1.3:rank-kingdom"]');
  await kingdom.focus();
  await expect(kingdom).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator('.taxonomy-nest li[data-built="true"]')).toHaveCount(1);

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
  const smallestAction = await page.locator(".taxonomy-game button").evaluateAll((buttons) => Math.min(...buttons.map((button) => button.getBoundingClientRect().height)));
  expect(smallestAction).toBeGreaterThanOrEqual(44);

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical")).toEqual([]);
});
