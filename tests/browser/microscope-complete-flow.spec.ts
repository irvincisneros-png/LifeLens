import { expect, test, type Locator, type Page } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

async function keyActivate(locator: Locator): Promise<void> {
  await locator.focus();
  await locator.press("Enter");
}

async function keyReplace(locator: Locator, value: string): Promise<void> {
  await locator.focus();
  await locator.press("ControlOrMeta+A");
  await locator.pressSequentially(value);
}

async function addKeyboardObservation(page: Page, text: string): Promise<void> {
  await keyReplace(page.getByLabel(/Observation for /), text);
  await keyActivate(page.getByRole("button", { name: "Add observation to results table" }));
}

async function createTwoSlideInvestigationWithKeyboard(page: Page): Promise<void> {
  await addKeyboardObservation(page, "Repeated adjoining cell boundaries are visible in this reviewed source image.");
  const slide = page.getByLabel("Specimen slide");
  // Native-select arrow-key behaviour is exercised independently below. This
  // helper keeps the end-to-end evidence and persistence checks independent
  // from that one control's regression result.
  await slide.selectOption("mic-cheek-cells");
  await expect(page.getByLabel(/Observation for /)).toHaveAccessibleName(/Human cheek epithelial cells/);
  await addKeyboardObservation(page, "A distinct rounded cell outline is visible in this second reviewed source image.");
  await keyReplace(page.getByLabel("Conclusion", { exact: true }), "The two reviewed slides show different visible cell forms and arrangements.");
  await keyActivate(page.getByRole("button", { name: "Save investigation evidence" }));
}

test("keyboard-operated Orient-to-Connect flow saves distinct-slide evidence and reaches secure status", async ({ page }) => {
  test.setTimeout(60_000);
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/microscope");

  // The complete rhythm is navigable and activated without a pointer.
  const nav = page.getByRole("navigation", { name: "Microscope learning steps" });
  for (const step of ["Orient", "Learn", "Explore", "Investigate", "Check", "Explain", "Connect"]) {
    await keyActivate(nav.getByRole("link", { name: new RegExp(`${step}$`) }));
    await expect(page).toHaveURL(new RegExp(`#${step.toLowerCase()}$`));
  }

  // Exercise the non-pointer microscope controls before recording observations.
  const stageMap = page.getByRole("button", { name: /Specimen stage map/ });
  await stageMap.focus();
  await stageMap.press("Home");
  await page.getByRole("radio", { name: "10×", exact: true }).focus();
  await page.keyboard.press("Space");
  await page.getByRole("button", { name: "Fine focus higher" }).focus();
  await page.keyboard.press("Enter");
  await page.getByRole("slider", { name: "Illumination" }).focus();
  await page.keyboard.press("End");
  await expect(page.getByRole("row", { name: "Illumination / contrast" })).toContainText("100%");

  await createTwoSlideInvestigationWithKeyboard(page);
  await expect(page.getByText("Investigation evidence saved locally on this device and remains anonymous.")).toBeVisible();

  const numericQuestion = page.locator(".question-card").first();
  await keyReplace(numericQuestion.getByLabel("Answer"), "400×");
  await keyActivate(numericQuestion.getByRole("button", { name: "Check answer 1" }));
  await expect(numericQuestion.getByRole("status")).toContainText("Correct");

  const resolutionAnswer = page.getByRole("radio", { name: "The image becomes larger without revealing new reliable detail" });
  await resolutionAnswer.focus();
  await page.keyboard.press("Space");
  await keyActivate(page.getByRole("button", { name: "Check answer 2" }));

  await keyReplace(page.getByRole("textbox", { name: "Claim", exact: true }), "As objective magnification increases, the field of view becomes narrower.");
  await keyReplace(page.getByRole("textbox", { name: "Evidence", exact: true }), "At 4× objective the recorded field of view was 1000 µm; at 40× total magnification the field of view was 100 µm.");
  await keyReplace(page.getByRole("textbox", { name: "Reasoning", exact: true }), "This shows the inverse relationship because higher objective magnification makes the observed field of view smaller.");
  await keyActivate(page.getByRole("button", { name: "Save explanation evidence" }));

  await page.getByRole("radio", { name: /SEM uses electrons and different preparation\/resolution/ }).focus();
  await page.keyboard.press("Space");
  await keyActivate(page.getByRole("button", { name: "Check connection" }));
  await expect(page.getByText(/Correct\. The SEM uses electrons/)).toBeVisible();
  await expect(page.getByText(/Outcome 3\.2\.5 status:/)).toContainText("secure");

  const saved = await page.evaluate(() => JSON.parse(window.localStorage.getItem("lifelens:v1:microscope-evidence") ?? "[]"));
  expect(saved).toHaveLength(6);
  expect(saved.filter((record: { kind: string }) => record.kind === "observation").map((record: { slideId: string }) => record.slideId)).toEqual(expect.arrayContaining(["mic-onion-epidermis", "mic-cheek-cells"]));
  expect(pageErrors()).toEqual([]);
});

test("the native specimen select changes slides with keyboard arrows", async ({ page }) => {
  await page.goto("/microscope");
  const slide = page.getByLabel("Specimen slide");
  await slide.focus();
  await page.keyboard.press("ArrowDown");
  await expect(slide).toHaveValue("mic-cheek-cells");
  await expect(page.getByLabel(/Observation for /)).toHaveAccessibleName(/Human cheek epithelial cells/);
});

test("stage-map pointer and keyboard routes use the same bounded coordinates", async ({ page }) => {
  await page.goto("/microscope");
  const stateRow = page.getByRole("row", { name: "Stage" });
  const stageMap = page.getByRole("button", { name: /Specimen stage map/ });

  await stageMap.focus();
  await stageMap.press("ArrowRight");
  const keyboardState = await stateRow.textContent();
  expect(keyboardState).toMatch(/X 41%, Y 42%/);

  await keyActivate(page.getByRole("button", { name: "Reset microscope view" }));
  await stageMap.scrollIntoViewIfNeeded();
  const box = await stageMap.boundingBox();
  if (!box) throw new Error("The pointer stage map has no rendered box.");
  await page.mouse.click(box.x + box.width * 0.41, box.y + box.height * 0.42);
  await expect(stateRow).toHaveText(keyboardState ?? "");
});

test("duplicate unsaved observations are blocked with an actionable error", async ({ page }) => {
  await page.goto("/microscope");
  const duplicate = "A reviewed onion cell boundary is visible in the source image.";
  await addKeyboardObservation(page, duplicate);
  await addKeyboardObservation(page, duplicate);

  // The Stage 2 control contract promises an add/edit/duplicate/error path:
  // a second identical unsaved row must not masquerade as a second observation.
  await expect(page.locator(".results-table tbody tr")).toHaveCount(1);
  await expect(page.getByText(/duplicate/i)).toBeVisible();
});

test("targeted help use is retained on the resulting correct check evidence", async ({ page }) => {
  await page.goto("/microscope");
  const question = page.locator(".question-card").first();
  await keyReplace(question.getByLabel("Answer"), "50");
  await keyActivate(question.getByRole("button", { name: "Check answer 1" }));
  await keyActivate(question.getByRole("button", { name: "Show a targeted hint" }));
  await keyReplace(question.getByLabel("Answer"), "400×");
  await keyActivate(question.getByRole("button", { name: "Check answer 1" }));

  const saved = await page.evaluate(() => JSON.parse(window.localStorage.getItem("lifelens:v1:microscope-evidence") ?? "[]"));
  const check = saved.find((record: { kind: string }) => record.kind === "check");
  expect(check).toMatchObject({ helpUsed: ["hint"] });
});

test("a total storage failure is honest, preserves session activity, and never calls memory-only evidence locally saved", async ({ page }) => {
  await page.addInitScript(() => {
    const originalSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function setItem(key: string, value: string): void {
      if (key.startsWith("lifelens:v1:microscope-evidence")) {
        throw new DOMException("Storage unavailable", "QuotaExceededError");
      }
      originalSetItem.call(this, key, value);
    };
  });
  await page.goto("/microscope");
  await createTwoSlideInvestigationWithKeyboard(page);
  await expect(page.getByRole("alert")).toContainText(/retained only while this tab stays open/i);
  await expect(page.getByText(/Investigation evidence saved locally/i)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /submitted records/i })).toContainText("3 submitted records");
});

test("export and print failures retain evidence and expose the copyable fallback", async ({ page }) => {
  await page.addInitScript(() => {
    URL.createObjectURL = () => { throw new Error("download blocked"); };
    window.print = () => { throw new Error("print blocked"); };
  });
  await page.goto("/microscope");
  await keyActivate(page.getByRole("button", { name: "Export anonymous evidence" }));
  await expect(page.getByText(/Export could not start; use the copyable summary/i)).toBeVisible();
  await keyActivate(page.getByRole("button", { name: "Print investigation" }));
  await expect(page.getByText("Print did not open.", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Copyable evidence summary")).toHaveValue("No submitted evidence yet.");
});

test("activity reset confirmation preserves submitted evidence and clears only unsubmitted work", async ({ page }) => {
  await page.goto("/microscope");
  await createTwoSlideInvestigationWithKeyboard(page);
  await expect(page.getByRole("heading", { name: /submitted records/i })).toContainText("3 submitted records");
  await keyReplace(page.getByLabel(/Observation for /), "This draft must be cleared without deleting evidence.");
  page.once("dialog", (dialog) => dialog.accept());
  await keyActivate(page.getByRole("button", { name: "Reset this activity" }));
  await expect(page.getByLabel(/Observation for /)).toHaveValue("");
  await expect(page.getByRole("heading", { name: /submitted records/i })).toContainText("3 submitted records");
  await expect(page.getByText(/Submitted evidence was preserved/i)).toBeVisible();
});
