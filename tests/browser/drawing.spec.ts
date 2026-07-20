import { expect, test, type Page } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

async function completeStructuredDrawing(page: Page, url = "/microscope/drawing?fixture=canvas-off") {
  await page.goto(url);
  await page.getByRole("textbox", { name: "Scientific drawing title" }).fill("Paramecium scientific drawing");
  await page.getByRole("button", { name: "Add structured feature" }).click();
  await page.getByRole("button", { name: "Add observable label" }).click();
  await page.getByRole("textbox", { name: "Observation annotation" }).fill("Several whole-cell forms are visible in the reviewed source.");
  await page.getByRole("textbox", { name: "Uncertainty or source limitation" }).fill("The source has no calibrated scale and its resolution limits fine detail.");
  await page.getByRole("button", { name: "Submit scientific drawing" }).click();
  await expect(page.locator(".scope-notice")).toContainText("Valid anonymous drawing evidence retained");
}

test("drawing route is linked, deep-links, exposes teacher tools and keeps classification absent", async ({ page }) => {
  const errors = failOnUnexpectedPageErrors(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Open scientific drawing" }).click();
  await expect(page).toHaveURL(/\/microscope\/drawing$/);
  await expect(page).toHaveTitle("Scientific drawing | LifeLens");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Draw what the evidence supports");
  await expect(page.locator('a[href^="/teacher"]')).toHaveCount(1);
  await expect(page.locator('main a[href^="/classify"]')).toHaveCount(0);
  expect(errors()).toEqual([]);
});

test("structured non-visual equivalent uses the same validator and gates comparison", async ({ page }) => {
  await page.goto("/microscope/drawing?fixture=canvas-off");
  await expect(page.getByRole("img", { name: /Authentic reviewed microscope source for Paramecium/i })).toBeVisible();
  await expect(page.getByText("Visual canvas unavailable")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Show reviewed comparison overlay" })).toHaveCount(0);
  await page.getByRole("button", { name: "Submit scientific drawing" }).click();
  await expect(page.getByRole("alert")).toContainText("specific scientific drawing title");
  await page.getByRole("textbox", { name: "Scientific drawing title" }).fill("Paramecium scientific drawing");
  await page.getByRole("button", { name: "Add structured feature" }).click();
  await page.getByRole("button", { name: "Add observable label" }).click();
  await page.getByRole("textbox", { name: "Observation annotation" }).fill("Several whole-cell forms are visible in the reviewed source.");
  await page.getByRole("textbox", { name: "Uncertainty or source limitation" }).fill("The source has no calibrated scale and its resolution limits fine detail.");
  await page.getByRole("button", { name: "Submit scientific drawing" }).click();
  const overlay = page.getByRole("checkbox", { name: "Show reviewed comparison overlay" });
  await expect(overlay).toBeVisible();
  await overlay.check();
  await expect(page.getByText(/provided as text rather than a visual overlay/i)).toBeVisible();
  await expect(page.getByRole("heading", { name: "1 submitted drawing record" })).toBeVisible();
  await page.getByRole("button", { name: "Submit scientific drawing" }).click();
  await expect(page.locator(".scope-notice")).toContainText("unchanged scientific drawing is already submitted");
  await expect(page.getByRole("heading", { name: "1 submitted drawing record" })).toBeVisible();
});

test("pointer and keyboard outline paths share bounded coordinates", async ({ page }) => {
  await page.goto("/microscope/drawing");
  const canvas = page.getByRole("img", { name: /Scientific drawing canvas/ });
  await canvas.scrollIntoViewIfNeeded();
  const box = await canvas.boundingBox();
  expect(box).not.toBeNull();
  if (!box) return;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.getByRole("row", { name: /Outline/ })).toContainText("1 ordered point");
  await expect(page.getByText(/Cursor X 50%, Y 50%/)).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset drawing activity" }).click();
  await canvas.focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("row", { name: /Outline/ })).toContainText("1 ordered point");
  await expect(page.getByText(/Cursor X 50%, Y 50%/)).toBeVisible();
});

test("visible drawing controls change state through their bounded paths", async ({ page }) => {
  await page.goto("/microscope/drawing");
  const canvas = page.getByRole("img", { name: /Scientific drawing canvas/ });
  await canvas.scrollIntoViewIfNeeded();
  await page.getByRole("radio", { name: "label", exact: true }).check();
  await canvas.focus();
  await page.keyboard.press("Home");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Add non-crossing label" }).click();
  await expect(page.getByRole("row", { name: /Observable labels/ })).toContainText("Whole-cell forms");
  await page.getByRole("radio", { name: "outline", exact: true }).check();
  await canvas.focus();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("row", { name: /Outline/ })).toContainText("1 ordered point");
  await page.getByRole("radio", { name: "erase", exact: true }).check();
  await canvas.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("row", { name: /Outline/ })).toContainText("0 ordered points");

  await page.goto("/microscope/drawing?fixture=canvas-off");
  const specimen = page.getByLabel("Reviewed single-celled specimen");
  await specimen.selectOption("mic-nanoflagellate-scale");
  await expect(page.getByRole("heading", { name: /Observe Nanoflagellate scale practice/ })).toBeVisible();
  await specimen.selectOption("mic-paramecium");
  await page.getByRole("button", { name: "Add structured feature" }).click();
  await page.getByRole("button", { name: "Add observable label" }).click();
  const remove = page.getByRole("button", { name: "Remove Whole-cell forms" });
  await remove.first().click();
  await expect(page.getByText("None recorded.").first()).toBeVisible();
  await page.getByRole("button", { name: "Remove Whole-cell forms" }).click();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export anonymous evidence" }).click();
  await downloadPromise;
  await page.evaluate(() => { window.print = () => undefined; });
  await page.getByRole("button", { name: "Print scientific drawing" }).click();
  await expect(page.locator(".scope-notice")).toContainText("Print dialogue opened");
});

test("calibrated scale is offered only for the calibrated reviewed source", async ({ page }) => {
  await page.goto("/microscope/drawing?canvas=off&slide=mic-paramecium");
  await expect(page.getByText(/No calibrated scale is available/)).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /Use source-supported 5 µm scale/ })).toHaveCount(0);
  await page.goto("/microscope/drawing?canvas=off&slide=mic-nanoflagellate-scale");
  const scale = page.getByRole("checkbox", { name: /Use source-supported 5 µm scale/ });
  await scale.check();
  await expect(page.getByLabel("Total magnification")).toBeDisabled();
  await expect(page.getByRole("row", { name: /Reference/ })).toContainText("5 µm");
});

test("missing reviewed overlay uses source-backed text and no decorative substitute", async ({ page }) => {
  await page.goto("/microscope/drawing?canvas=off&asset=error&reference=error");
  await expect(page.getByRole("alert").filter({ hasText: "Selected reviewed source image unavailable" })).toBeVisible();
  await completeStructuredDrawing(page, "/microscope/drawing?canvas=off&asset=error&reference=error");
  await page.getByRole("checkbox", { name: "Show reviewed comparison overlay" }).check();
  await expect(page.getByRole("alert").filter({ hasText: "Reviewed comparison image unavailable" })).toBeVisible();
  await expect(page.getByRole("alert").filter({ hasText: "Reviewed comparison image unavailable" }).getByText(/No decorative substitute/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Source-backed text comparison" })).toBeVisible();
});

test("storage failure retains drawing in memory with honest export guidance", async ({ page }) => {
  await page.addInitScript(() => {
    const fail = () => { throw new DOMException("forced storage failure", "QuotaExceededError"); };
    for (const name of ["localStorage", "sessionStorage"] as const) {
      Object.defineProperty(window, name, { configurable: true, get: () => ({ getItem: fail, setItem: fail, removeItem: fail }) });
    }
  });
  await completeStructuredDrawing(page);
  await expect(page.getByRole("alert").filter({ hasText: /Browser storage is unavailable/ })).toContainText(/tab stays open/i);
  await expect(page.getByRole("button", { name: "Export anonymous evidence" })).toBeEnabled();
  await expect(page.getByRole("heading", { name: "1 submitted drawing record" })).toBeVisible();
});

test("view/activity/evidence resets preserve only their declared scopes", async ({ page }) => {
  test.setTimeout(60_000);
  await completeStructuredDrawing(page);
  const title = page.getByRole("textbox", { name: "Scientific drawing title" });
  await page.getByRole("checkbox", { name: "Show reviewed comparison overlay" }).check();
  await page.getByRole("button", { name: "Reset drawing view" }).click();
  await expect(title).toHaveValue("Paramecium scientific drawing");
  await expect(page.getByRole("checkbox", { name: "Show reviewed comparison overlay" })).not.toBeChecked();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reset drawing activity" }).click();
  await expect(title).toHaveValue("");
  await expect(page.getByRole("checkbox", { name: "Show reviewed comparison overlay" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "1 submitted drawing record" })).toBeVisible();
  page.once("dialog", (dialog) => dialog.dismiss());
  await page.getByRole("button", { name: "Delete submitted microscope evidence" }).click();
  await expect(page.getByRole("heading", { name: "1 submitted drawing record" })).toBeVisible();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Delete submitted microscope evidence" }).click();
  await expect(page.getByRole("heading", { name: "0 submitted drawing records" })).toBeVisible();
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`drawing keeps all essential actions available without page-level horizontal loss at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/microscope/drawing?fixture=canvas-off");
    const dimensions = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
    await expect(page.getByRole("button", { name: "Submit scientific drawing" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Print scientific drawing" })).toBeVisible();
  });
}

test("drawing remains usable at a 200% text presentation", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 900 });
  await page.goto("/microscope/drawing?fixture=canvas-off");
  await page.evaluate(() => { document.documentElement.style.fontSize = "200%"; });
  const dimensions = await page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
  await expect(page.getByRole("button", { name: "Submit scientific drawing" })).toBeVisible();
});
