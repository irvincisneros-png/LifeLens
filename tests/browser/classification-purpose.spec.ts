import { expect, test } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

async function completeGrouping(page: import("@playwright/test").Page) {
  await page.getByRole("radio", { name: /the card records wings/i }).check();
  await page.getByLabel(/Temporary name for “Card records wings”/i).fill("records wings");
  await page.getByLabel(/Temporary name for “Card does not record wings”/i).fill("does not record wings");
  await page.getByRole("group", { name: /Place Laughing kookaburra/i }).getByLabel(/Card records wings/i).check();
  for (const name of ["Eastern brown snake", "Eastern blue-tongue lizard", "Common wombat"]) {
    await page.getByRole("group", { name: new RegExp(`Place ${name}`, "i") }).getByLabel(/Card does not record wings/i).check();
  }
}

async function saveComparison(page: import("@playwright/test").Page) {
  await completeGrouping(page);
  await page.getByRole("radio", { name: /same collection can form different groups/i }).check();
  await page.getByRole("button", { name: "Save comparison record" }).click();
}

async function keyboardActivate(page: import("@playwright/test").Page, locator: ReturnType<import("@playwright/test").Page["locator"]>, key = "Space") {
  await locator.focus();
  await page.keyboard.press(key);
}

test("purpose route completes the Orient-to-Connect rhythm and saves separate valid evidence", async ({ page }) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/classify/purpose");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Why use classification");
  const rhythm = page.getByRole("navigation", { name: "Classification learning steps" });
  for (const step of ["Orient", "Learn", "Explore", "Investigate", "Check", "Explain", "Connect"]) await expect(rhythm.getByRole("link", { name: step })).toBeVisible();
  await completeGrouping(page);
  await page.getByRole("button", { name: "Check provisional grouping" }).click();
  await expect(page.getByText(/consistent provisional grouping/i)).toBeVisible();
  await page.getByRole("radio", { name: /same collection can form different groups/i }).check();
  await page.getByRole("button", { name: "Save comparison record" }).click();
  await expect(page.getByText(/Comparison record saved anonymously/i)).toBeVisible();
  for (const label of ["Organise the diversity", "Identify organisms", "Communicate clearly", "Compare records"]) await page.getByLabel(new RegExp(label, "i")).check();
  await page.locator('[data-control-id="CLS-PURPOSE-EXPLAIN:claim"]').selectOption("shared-system");
  await page.getByLabel(/Evidence from the curator comparison/i).fill("The criterion changed, so the collection made different groups.");
  await page.getByLabel("Reasoning").fill("Shared names and criteria organise records, identify organisms and communicate findings.");
  await page.getByRole("button", { name: "Save explanation evidence" }).click();
  await expect(page.getByText(/Independently assessed explanation evidence saved anonymously/i)).toBeVisible();
  await page.getByRole("radio", { name: /Use shared evidence-based criteria/i }).check();
  await page.getByRole("button", { name: "Check connection" }).click();
  await expect(page.getByText(/Correct. Shared evidence-based names/i)).toBeVisible();
  expect(pageErrors()).toEqual([]);
});

test("generic, copied-markup and incomplete explanation responses never save evidence", async ({ page }) => {
  await page.goto("/classify/purpose");
  await page.locator('[data-control-id="CLS-PURPOSE-EXPLAIN:claim"]').selectOption("shared-system");
  await page.getByLabel(/Evidence from the curator comparison/i).fill("<p>criterion group</p>");
  await page.getByLabel("Reasoning").fill("Classification puts things in groups.");
  await page.getByRole("button", { name: "Save explanation evidence" }).click();
  await expect(page.getByText(/Empty, copied markup and one-word responses do not count/i)).toBeVisible();
  await expect(page.getByText(/put things in groups.*not enough/i)).toBeVisible();
  await expect(page.getByText(/Saved explanation records: 0/i)).toBeVisible();
});

test("negated keyword-rich explanation never saves evidence", async ({ page }) => {
  await page.goto("/classify/purpose");
  for (const label of ["Organise the diversity", "Identify organisms", "Communicate clearly", "Compare records"]) await page.getByLabel(new RegExp(label, "i")).check();
  await page.locator('[data-control-id="CLS-PURPOSE-EXPLAIN:claim"]').selectOption("shared-system");
  await page.getByLabel(/Evidence from the curator comparison/i).fill("The criterion does not change a group, and groups are unrelated.");
  await page.getByLabel("Reasoning").fill("Classification cannot organise, identify or communicate anything at all.");
  await page.getByRole("button", { name: "Save explanation evidence" }).click();
  await expect(page.getByText(/comparison evidence contradicts the activity/i)).toBeVisible();
  await expect(page.getByText(/Statements that they cannot, do not, or never help are contradictions/i)).toBeVisible();
  await expect(page.getByText(/Saved explanation records: 0/i)).toBeVisible();
});

test("keyboard-only path saves comparison and explanation evidence, then reset preserves it", async ({ page }) => {
  await page.goto("/classify/purpose");
  await keyboardActivate(page, page.locator('[data-control-id="CLS-CRITERION:card-records-wings"]'));
  for (const [id, value] of [["CLS-CRITERION:matching-label", "records wings"], ["CLS-CRITERION:other-label", "does not record wings"]] as const) {
    const input = page.locator(`[data-control-id="${id}"]`);
    await input.focus();
    await page.keyboard.type(value);
  }
  await keyboardActivate(page, page.locator('[data-control-id="CLS-ASSIGN:kookaburra:matches"]'));
  for (const id of ["brown-snake", "blue-tongue", "wombat"]) await keyboardActivate(page, page.locator(`[data-control-id="CLS-ASSIGN:${id}:other"]`));
  await keyboardActivate(page, page.locator('[data-control-id="CLS-COMPARE-GROUPS:different-criteria"]'));
  await keyboardActivate(page, page.locator('[data-control-id="CLS-COMPARE-GROUPS:save"]'));
  await expect(page.getByText(/Comparison record saved anonymously/i)).toBeVisible();
  for (const id of ["organise", "identify", "communicate", "compare"]) await keyboardActivate(page, page.locator(`[data-control-id="CLS-PURPOSE-CHECK:${id}"]`));
  await page.locator('[data-control-id="CLS-PURPOSE-EXPLAIN:claim"]').focus();
  await page.keyboard.press("KeyC");
  await expect(page.locator('[data-control-id="CLS-PURPOSE-EXPLAIN:claim"]')).toHaveValue("shared-system");
  for (const [id, value] of [
    ["CLS-PURPOSE-EXPLAIN:evidence", "The criterion changed, so the collection made different groups."],
    ["CLS-PURPOSE-EXPLAIN:reasoning", "Shared names and criteria organise records, identify organisms and communicate findings."],
  ] as const) {
    await page.locator(`[data-control-id="${id}"]`).focus();
    await page.keyboard.type(value);
  }
  await keyboardActivate(page, page.locator('[data-control-id="CLS-PURPOSE-EXPLAIN:save"]'));
  await expect(page.getByText(/Independently assessed explanation evidence saved anonymously/i)).toBeVisible();
  await keyboardActivate(page, page.locator('[data-control-id="CLS-PURPOSE-RESET"]'));
  await expect(page.getByText(/Previously saved comparison and explanation evidence was preserved/i)).toBeVisible();
  await expect(page.getByText(/Saved comparison records: 1.*Saved explanation records: 1/i)).toBeVisible();
  await expect(page.locator('[data-control-id="CLS-CRITERION:card-records-wings"]')).not.toBeChecked();
});

test("saved purpose evidence persists after reload and a duplicate or stale save is refused", async ({ page }) => {
  await page.goto("/classify/purpose");
  await saveComparison(page);
  await page.getByRole("button", { name: "Save comparison record" }).click();
  await expect(page.getByText(/comparison evidence is already saved/i)).toBeVisible();
  await expect(page.getByText(/Saved comparison records: 1/i)).toBeVisible();
  await page.getByLabel(/Temporary name for “Card records wings”/i).fill("group one");
  await page.getByRole("button", { name: "Save comparison record" }).click();
  await expect(page.getByText(/first group name must positively state/i)).toBeVisible();
  await expect(page.getByText(/Saved comparison records: 1/i)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/Saved comparison records: 1/i)).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(window.localStorage.getItem("lifelens:v2:classification-evidence") ?? "null")?.schema)).toBe("lifelens.classification-evidence");
});

test("strict legacy purpose evidence is retained when the shared store writes a new record", async ({ page }) => {
  await page.addInitScript(() => window.localStorage.setItem("lifelens:v1:classification-purpose-evidence", JSON.stringify([{
    id: "purpose-comparison-12345678", schema: "lifelens.classification-purpose-evidence", version: 1, outcome: "3.1.2", kind: "comparison", createdAt: "2026-07-17T00:00:00.000Z",
    response: { criterion: "card-records-wings", labels: { matches: "Records wings", doesNotMatch: "Does not record wings" }, assignments: { kookaburra: "matches", "brown-snake": "does-not-match", "blue-tongue": "does-not-match", wombat: "does-not-match" }, investigationChoice: "different-criteria" },
  }])));
  await page.goto("/classify/purpose");
  await expect(page.getByText(/Earlier purpose evidence was safely migrated/i)).toBeVisible();
  await expect(page.getByText(/Saved comparison records: 1/i)).toBeVisible();
  for (const label of ["Organise the diversity", "Identify organisms", "Communicate clearly", "Compare records"]) await page.getByLabel(new RegExp(label, "i")).check();
  await page.locator('[data-control-id="CLS-PURPOSE-EXPLAIN:claim"]').selectOption("shared-system");
  await page.getByLabel(/Evidence from the curator comparison/i).fill("The criterion changed, so the collection made different groups.");
  await page.getByLabel("Reasoning").fill("Shared names and criteria organise records, identify organisms and communicate findings.");
  await page.getByRole("button", { name: "Save explanation evidence" }).click();
  await expect(page.getByText(/explanation evidence saved anonymously/i)).toBeVisible();
  await expect.poll(() => page.evaluate(() => JSON.parse(window.localStorage.getItem("lifelens:v2:classification-evidence") ?? "null")?.records?.length)).toBe(2);
});

test("export starts only with evidence and reports failure honestly", async ({ page }) => {
  await page.goto("/classify/purpose");
  await expect(page.getByRole("button", { name: "Export anonymous classification evidence" })).toBeDisabled();
  await saveComparison(page);
  const download = page.waitForEvent("download");
  await keyboardActivate(page, page.getByRole("button", { name: "Export anonymous classification evidence" }), "Enter");
  expect((await download).suggestedFilename()).toBe("lifelens-classification-purpose-evidence.json");
});

test("storage fallbacks name the actual retention tier", async ({ browser }) => {
  const sessionContext = await browser.newContext();
  const sessionPage = await sessionContext.newPage();
  await sessionPage.addInitScript(() => Object.defineProperty(window, "localStorage", { configurable: true, get: () => ({ getItem: () => null, setItem: () => { throw new Error("local unavailable"); } }) }));
  await sessionPage.goto("/classify/purpose");
  await saveComparison(sessionPage);
  await expect(sessionPage.locator("p.storage-warning")).toContainText(/browser session only/i);
  await sessionContext.close();

  const memoryContext = await browser.newContext();
  const memoryPage = await memoryContext.newPage();
  await memoryPage.addInitScript(() => {
    const unavailable = { getItem: () => null, setItem: () => { throw new Error("storage unavailable"); } };
    Object.defineProperty(window, "localStorage", { configurable: true, get: () => unavailable });
    Object.defineProperty(window, "sessionStorage", { configurable: true, get: () => unavailable });
  });
  await memoryPage.goto("/classify/purpose");
  await saveComparison(memoryPage);
  await expect(memoryPage.locator("p.storage-warning")).toContainText(/while this tab stays open/i);
  await memoryContext.close();
});

test("export failure keeps evidence and does not claim a download", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(URL, "createObjectURL", { configurable: true, value: () => { throw new Error("download blocked"); } }));
  await page.goto("/classify/purpose");
  await saveComparison(page);
  await page.getByRole("button", { name: "Export anonymous classification evidence" }).click();
  await expect(page.getByText(/download did not start/i)).toBeVisible();
  await expect(page.getByText(/Saved comparison records: 1/i)).toBeVisible();
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`purpose route has no page-level horizontal loss at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/classify/purpose");
    const dimensions = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
    await expect(page.getByRole("button", { name: "Reset this activity" })).toBeVisible();
  });
}
