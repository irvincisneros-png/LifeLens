import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { exposedControls, isDeclaredAddedNodeControlId } from "../../src/app/control-manifest";

test("dichotomous key interpreter supports keyboard repair and save", async ({ page }) => {
  await page.goto("/classify/keys");
  await expect(page.getByRole("heading", { name: /trace and build/i })).toBeVisible();
  await page.locator('[data-control-id="KEY-SET:blue-tongue"]').click();
  await page.getByLabel(/the supplied record describes body scales/i).press("Space");
  await page.getByLabel(/the supplied record describes no limbs/i).press("Space");
  await expect(page.getByRole("alert")).toContainText(/four side limbs/i);
  await page.getByRole("button", { name: /backtrack and repair/i }).click();
  await expect(page.getByLabel(/the supplied record describes no limbs/i)).toBeFocused();
  await page.getByLabel(/the supplied record describes four side limbs/i).press("Space");
  await expect(page.locator(".scope-notice")).toContainText(/path complete/i);
  await page.getByRole("button", { name: /save checked path/i }).click();
  await expect(page.locator(".scope-notice")).toContainText(/saved anonymously/i);
  await page.getByRole("button", { name: /restart path/i }).press("Enter");
  await expect(page.getByLabel(/the supplied record describes hair\/fur/i)).toBeFocused();
});

test("feature viewer zooms and compares without replacing the semantic evidence", async ({ page }) => {
  await page.goto("/classify/keys");
  await page.getByLabel("Focus specimen").selectOption("kangaroo");
  await page.getByLabel("Comparison specimen").selectOption("blue-tongue");
  await page.getByRole("button", { name: "Zoom in" }).click();
  await expect(page.getByText("1.5× schematic zoom")).toBeVisible();
  const table = page.getByRole("table", { name: "Semantic equivalent of the zoomed comparison" });
  await expect(table).toContainText("Eastern grey kangaroo");
  await expect(table).toContainText("Eastern blue-tongue lizard");
  await expect(table).toContainText("four side limbs in the supplied record");
  await expect(page.getByText(/Zoom changes only the schematic display/)).toBeVisible();
});

test("key control manifest exactly covers initial builder IDs and declared added-node IDs", async ({ page }) => {
  await page.goto("/classify/keys");
  const manifestIds = new Set(exposedControls.filter((control) => control.route === "/classify/keys").map((control) => control.controlId));
  const initialBuilderIds = await page.locator('[data-control-id^="KEY-BUILDER-"]').evaluateAll((elements) => elements.map((element) => element.getAttribute("data-control-id")!));
  expect(new Set(initialBuilderIds)).toEqual(new Set([...manifestIds].filter((id) => id.startsWith("KEY-BUILDER-"))));
  expect(initialBuilderIds).toContain("KEY-BUILDER-DELETE:mammal-legs");
  expect(initialBuilderIds).toContain("KEY-BUILDER-DELETE:reptile-limbs");
  expect(initialBuilderIds).toContain("KEY-BUILDER-RESET");
  expect(initialBuilderIds).not.toContain("KEY-BUILDER-EDIT:start-first:value");
  await page.getByRole("button", { name: /add structured node/i }).click();
  const addedIds = await page.locator('[data-control-id*="node-4"]').evaluateAll((elements) => elements.map((element) => element.getAttribute("data-control-id")!));
  expect(addedIds).toHaveLength(8);
  expect(addedIds.every(isDeclaredAddedNodeControlId)).toBe(true);
});

test("builder stale state, repair, validation, save, reset and export paths are truthful", async ({ page }) => {
  await page.goto("/classify/keys");
  const save = page.getByRole("button", { name: /save valid key graph/i });
  const exportButton = page.getByRole("button", { name: /export anonymous classification evidence/i });
  await expect(exportButton).toBeDisabled();
  await page.locator('[data-control-id="KEY-BUILDER-EDIT:start-hair:target"]').selectOption("specimen:wombat");
  await expect(save).toBeDisabled();
  await page.getByRole("button", { name: /validate graph structure/i }).click();
  await expect(page.getByRole("alert")).toContainText(/resolves|does not resolve/i);
  await page.getByRole("button", { name: /reset builder/i }).click();
  await page.getByRole("button", { name: /add structured node/i }).click();
  await expect(save).toBeDisabled();
  await page.getByRole("button", { name: /validate graph structure/i }).click();
  await expect(page.getByRole("alert")).toContainText(/unreachable|exactly one terminal/i);
  await page.getByRole("button", { name: /run all declared specimens/i }).click();
  await expect(save).toBeDisabled();
  await page.getByRole("button", { name: /reset builder/i }).click();
  await page.getByRole("button", { name: /run all declared specimens/i }).click();
  await expect(save).toBeEnabled();
  await save.click();
  await expect(page.locator(".scope-notice")).toContainText(/saved anonymously|already saved/i);
  await expect(exportButton).toBeEnabled();
  const download = page.waitForEvent("download");
  await exportButton.click();
  expect((await download).suggestedFilename()).toBe("lifelens-classification-evidence.json");
});

test("key builder validates, deletes a branch and blocks a stale save", async ({ page }) => {
  await page.goto("/classify/keys");
  const save = page.getByRole("button", { name: /save valid key graph/i });
  await expect(save).toBeEnabled();
  await page.getByRole("button", { name: /delete node mammal-legs/i }).click();
  await expect(save).toBeDisabled();
  await page.getByRole("button", { name: /run all declared specimens/i }).click();
  await expect(page.getByRole("alert")).toContainText(/does not exist|unresolved/i);
  await page.getByRole("button", { name: /reset builder/i }).click();
  await page.getByRole("button", { name: /validate graph structure/i }).click();
  await expect(save).toBeEnabled();
});

test("key route is keyboard-safe at narrow and zoomed layouts", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/classify/keys");
  await expect(page.getByRole("heading", { name: /trace and build/i })).toBeVisible();
  for (const width of [320, 375, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await expect(page.getByRole("button", { name: /run all declared specimens/i })).toBeVisible();
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate(() => { document.body.style.zoom = "2"; });
  await expect(page.getByRole("button", { name: /run all declared specimens/i })).toBeVisible();
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations).toEqual([]);
});
