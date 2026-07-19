import { expect, test } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

async function completeComparison(page: import("@playwright/test").Page) {
  const states = [
    ["common-wombat", "hair-fur", "observed"], ["common-wombat", "body-scales", "unknown/not visible"], ["common-wombat", "visible-limbs", "observed"], ["common-wombat", "comparison-criterion", "classification decision"],
    ["eastern-grey-kangaroo", "hair-fur", "inferred"], ["eastern-grey-kangaroo", "body-scales", "unknown/not visible"], ["eastern-grey-kangaroo", "visible-limbs", "observed"], ["eastern-grey-kangaroo", "comparison-criterion", "classification decision"],
    ["eastern-brown-snake", "hair-fur", "unknown/not visible"], ["eastern-brown-snake", "body-scales", "observed"], ["eastern-brown-snake", "visible-limbs", "unknown/not visible"], ["eastern-brown-snake", "comparison-criterion", "classification decision"],
    ["eastern-blue-tongue", "hair-fur", "unknown/not visible"], ["eastern-blue-tongue", "body-scales", "observed"], ["eastern-blue-tongue", "visible-limbs", "uncertain"], ["eastern-blue-tongue", "comparison-criterion", "classification decision"],
  ] as const;
  for (const [specimen, feature, state] of states) await page.locator(`[data-control-id="CLS-FEATURE-CELL:${specimen}:${feature}"]`).selectOption(state);
  await page.locator('[data-control-id="CLS-SPECIMEN:group-1"]').selectOption("mammals");
  await page.locator('[data-control-id="CLS-SPECIMEN:feature-1"]').selectOption("hair-fur");
  await page.locator('[data-control-id="CLS-SPECIMEN:group-2"]').selectOption("reptiles");
  await page.locator('[data-control-id="CLS-SPECIMEN:feature-2"]').selectOption("body-scales");
  await page.locator('[data-control-id="CLS-SPECIMEN:between-supported"]').check();
  await page.locator('[data-control-id="CLS-MATRIX-SUBMIT:conclusion"]').fill("Within the teaching groups the records show similar features, and between the groups the body-covering evidence is different.");
  await page.locator('[data-control-id="CLS-MATRIX-SUBMIT:uncertainty"]').fill("Unknown or not visible observations remain a limit and do not establish absence.");
}

test("structural comparison provides a keyboard-operable Orient-to-Connect matrix and rejects unsupported evidence", async ({ page }) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/classify/compare");
  const rhythm = page.getByRole("navigation", { name: "Structural comparison learning steps" });
  for (const step of ["Orient", "Learn", "Explore", "Investigate", "Check", "Explain", "Connect"]) await expect(rhythm.getByRole("link", { name: step })).toBeVisible();
  await page.locator('[data-control-id="CLS-FEATURE-CELL:common-wombat:hair-fur"]').selectOption("unknown/not visible");
  await page.getByRole("button", { name: "Check evidence matrix" }).click();
  await expect(page.getByText(/Unknown\/not visible never means absent/i)).toBeVisible();
  await expect(page.getByRole("button", { name: "Reset this comparison" })).toBeVisible();
  expect(pageErrors()).toEqual([]);
});

test("structural comparison includes sourced animal and plant breadth with the same semantic content", async ({ page }) => {
  await page.goto("/classify/compare");
  await expect(page.getByRole("heading", { name: "Structural breadth: selected animal and plant forms" })).toBeVisible();
  const table = page.getByRole("table", { name: "Semantic equivalent of the structural-breadth diagrams" });
  await expect(table).toContainText("Mammals · vertebrates");
  await expect(table).toContainText("Arthropods · invertebrates");
  await expect(table).toContainText("Flowering plants");
  await expect(table).toContainText("Ferns");
  await expect(page.getByText(/Each diagram is a simplified teaching schematic/)).toBeVisible();
});

test("unknown structural evidence cannot be rewritten as an absence claim", async ({ page }) => {
  await page.goto("/classify/compare");
  await page.locator('[data-control-id="CLS-FEATURE-CELL:common-wombat:body-scales"]').selectOption("unknown/not visible");
  await page.locator('[data-control-id="CLS-FEATURE-CELL:eastern-brown-snake:visible-limbs"]').selectOption("unknown/not visible");
  await page.locator('[data-control-id="CLS-FEATURE-CELL:eastern-brown-snake:hair-fur"]').selectOption("unknown/not visible");
  await page.locator('[data-control-id="CLS-MATRIX-SUBMIT:conclusion"]').fill("Within groups have similarities and between groups have differences because the snake has no limbs and wombats have no scales.");
  await page.locator('[data-control-id="CLS-MATRIX-SUBMIT:uncertainty"]').fill("Hair is absent from snakes, although unknown observations are a limit.");
  await page.getByRole("button", { name: "Check complete comparison" }).click();
  await expect(page.getByText(/unknown\/not visible in this evidence, so it cannot be claimed absent/i).first()).toBeVisible();
});

test("does-not-have, legless and missing variants are rejected against unknown matrix cells", async ({ page }) => {
  await page.goto("/classify/compare");
  await page.locator('[data-control-id="CLS-FEATURE-CELL:common-wombat:body-scales"]').selectOption("unknown/not visible");
  await page.locator('[data-control-id="CLS-FEATURE-CELL:eastern-brown-snake:visible-limbs"]').selectOption("unknown/not visible");
  await page.locator('[data-control-id="CLS-MATRIX-SUBMIT:conclusion"]').fill("Within groups have similar features and between groups have differences: the snake does not have limbs, is legless, and scales are missing from wombats.");
  await page.locator('[data-control-id="CLS-MATRIX-SUBMIT:uncertainty"]').fill("Unknown or not visible observations remain a limit.");
  await page.getByRole("button", { name: "Check complete comparison" }).click();
  await expect(page.getByText(/Eastern brown snake: limbs visible.*cannot be claimed absent/i)).toBeVisible();
  await expect(page.getByText(/Common wombat: body scales.*cannot be claimed absent/i)).toBeVisible();
});

for (const width of [640, 1280]) {
  test(`comparison route has no page-level horizontal loss at representative ${width}px at 200% zoom`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/classify/compare");
    await page.evaluate(() => { document.body.style.zoom = "2"; });
    const dimensions = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
  });
}

test("keyboard save, reset and export preserve a complete structural-comparison record", async ({ page }) => {
  await page.goto("/classify/compare");
  await completeComparison(page);
  const save = page.getByRole("button", { name: "Save structural-comparison record" });
  await save.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/Structural-comparison record saved anonymously/i)).toBeVisible();
  const download = page.waitForEvent("download");
  const exportButton = page.getByRole("button", { name: "Export anonymous classification evidence" });
  await exportButton.focus();
  await page.keyboard.press("Enter");
  expect((await download).suggestedFilename()).toBe("lifelens-classification-evidence.json");
  const reset = page.getByRole("button", { name: "Reset this comparison" });
  await reset.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText(/Saved structural-comparison records: 1/i)).toBeVisible();
  await expect(page.locator('[data-control-id="CLS-FEATURE-CELL:common-wombat:hair-fur"]')).toHaveValue("");
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`comparison route has no page-level horizontal loss at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/classify/compare");
    const dimensions = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
  });
}
