import { expect, test } from "@playwright/test";
import { exposedControls } from "../../src/app/control-manifest";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

const kangarooPath = {
  kingdom: "Animalia", phylum: "Chordata", class: "Mammalia", order: "Diprotodontia",
  family: "Macropodidae", genus: "Macropus", species: "Macropus giganteus",
} as const;

test("taxonomy route exposes exact sourced hierarchy, naming guidance and controls", async ({ page }) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/classify/taxonomy");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Trace a hierarchy");
  await expect(page.getByText("Kingdom → phylum → class → order → family → genus → species")).toBeVisible();
  await expect(page.getByText(/Human science review is pending/i)).toBeVisible();
  await expect(page.locator(".trace-card li")).toHaveCount(7);
  await expect(page.locator(".trace-card")).toContainText("Macropus giganteus");
  await expect(page.locator(".hierarchy-card details")).not.toHaveCount(0);
  await expect(page.locator('a[href="https://biodiversity.org.au/afd/taxa/Macropus_giganteus"]')).toBeVisible();
  const renderedControlIds = await page
    .locator("main [data-control-id]")
    .evaluateAll((controls) =>
      controls.map((control) => control.getAttribute("data-control-id")),
    );
  const manifestControlIds = new Set(
    exposedControls.map((control) => control.controlId),
  );
  const manifestFamilies = new Set(
    exposedControls.map((control) => control.familyId),
  );
  expect(renderedControlIds).not.toHaveLength(0);
  expect(
    renderedControlIds.filter(
      (controlId) =>
        controlId === null ||
        (!manifestControlIds.has(controlId) &&
          !manifestFamilies.has(controlId.split(":", 1)[0]!)),
    ),
  ).toEqual([]);
  await page.getByLabel("Second organism for taxonomy comparison").selectOption("common-wombat");
  await expect(page.getByText(/lowest shared required rank at order/i)).toBeVisible();
  await expect(page.getByText(/first different required rank is family/i)).toBeVisible();
  expect(pageErrors()).toEqual([]);
});

test("misconceptions cannot save and a corrected exact path persists with replayable history", async ({ page }) => {
  await page.goto("/classify/taxonomy");
  await page.getByLabel("Full scientific name").fill("Eastern grey kangaroo");
  await page.getByRole("button", { name: "Check complete path and name" }).click();
  await expect(page.getByText(/common name is not a binomial/i)).toBeVisible();
  await expect(page.getByRole("button", { name: "Save checked taxonomy evidence" })).toBeDisabled();
  await expect(page.locator(".correction-history")).toContainText("common-name misconception corrected");

  for (const [rank, value] of Object.entries(kangarooPath)) await page.getByLabel(`${rank[0]!.toUpperCase()}${rank.slice(1)} rank`).selectOption(value);
  await page.getByLabel("Full scientific name").fill("Macropus giganteus");
  await page.getByRole("button", { name: "Check complete path and name" }).click();
  await expect(page.getByText("Checked and valid")).toBeVisible();
  await expect(page.locator(".taxonomy-feedback i")).toHaveText("Macropus giganteus");
  await page.getByRole("button", { name: "Save checked taxonomy evidence" }).click();
  await expect(page.getByText(/Saved anonymous taxonomy evidence/i)).toBeVisible();
  await expect(page.getByText("1 validated taxonomy record saved locally.")).toBeVisible();
  const stored = await page.evaluate(() => localStorage.getItem("lifelens:v2:classification-evidence"));
  expect(stored).toContain('"outcome":"3.1.3"');
  expect(stored).toContain('"name-common-name"');
  await page.reload();
  await expect(page.getByText("1 validated taxonomy record saved locally.")).toBeVisible();
  await page.getByRole("button", { name: "Delete saved taxonomy evidence" }).click();
  await expect(page.getByRole("button", { name: "Keep taxonomy evidence" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByText("1 validated taxonomy record saved locally.")).toBeVisible();
  await page.getByRole("button", { name: "Delete saved taxonomy evidence" }).click();
  await page.getByRole("button", { name: "Delete taxonomy evidence now" }).click();
  await expect(page.getByText(/Deleted 1 saved taxonomy record/i)).toBeVisible();
  await expect(page.getByText("0 validated taxonomy records saved locally.")).toBeVisible();
});

test("draft reset has a distinct unsaved scope", async ({ page }) => {
  await page.goto("/classify/taxonomy");
  await page.getByLabel("Kingdom rank").selectOption("Animalia");
  await page.getByLabel("Full scientific name").fill("giganteus");
  await page.getByRole("button", { name: "Reset unsaved taxonomy work" }).click();
  await expect(page.getByLabel("Kingdom rank")).toHaveValue("");
  await expect(page.getByLabel("Full scientific name")).toHaveValue("");
  await expect(page.getByText(/Saved evidence is unchanged/i)).toBeVisible();
  await expect(page.getByRole("button", { name: "Delete saved taxonomy evidence" })).toBeDisabled();
});

test("session evidence is not claimed deleted when its durable rewrite fails", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { configurable: true, get: () => { throw new Error("local unavailable"); } });
  });
  await page.goto("/classify/taxonomy");
  for (const [rank, value] of Object.entries(kangarooPath)) await page.getByLabel(`${rank[0]!.toUpperCase()}${rank.slice(1)} rank`).selectOption(value);
  await page.getByLabel("Full scientific name").fill("Macropus giganteus");
  await page.getByRole("button", { name: "Check complete path and name" }).click();
  await page.getByRole("button", { name: "Save checked taxonomy evidence" }).click();
  await expect(page.locator(".progress-message")).toContainText(/browser session/i);
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      if (key.includes("classification-evidence")) throw new Error("forced session rewrite failure");
      return original.call(this, key, value);
    };
  });
  await page.getByRole("button", { name: "Delete saved taxonomy evidence" }).click();
  await page.getByRole("button", { name: "Delete taxonomy evidence now" }).click();
  await expect(page.getByText(/reachable LifeLens stores|reconciled across reachable/i)).toBeVisible();
  await expect(page.getByText("1 validated taxonomy record saved locally.")).toBeVisible();
});

for (const width of [320, 375, 768, 1440]) {
  test(`taxonomy remains usable without horizontal overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/classify/taxonomy");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1)).toBe(true);
    await page.getByLabel("Use common wombat").focus();
    await expect(page.getByLabel("Use common wombat")).toBeFocused();
  });
}
