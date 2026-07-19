import { expect, test } from "@playwright/test";
import { exposedControls } from "../../src/app/control-manifest";
test.use({ serviceWorkers: "block" });

test("prepared-slide route records a complete scaffold only for teacher review", async ({
  page,
}) => {
  await page.goto("/investigations/prepared-slides");
  await expect(
    page
      .getByRole("navigation", {
        name: "Prepared-slide practical record steps",
      })
      .getByRole("link"),
  ).toHaveCount(7);
  await expect(page.getByText(/never awards secure status/i)).toBeVisible();
  await page.getByLabel("Local group label").fill("Wednesday practical group");
  await page.getByLabel("Session label").fill("Set B session");
  await page
    .getByLabel("Locally supplied procedure reference")
    .fill("Practical card PS-2");
  await page
    .getByLabel("Aim")
    .fill("Compare visible organisation in the two prepared-slide categories.");
  await page
    .getByLabel("Variable being compared")
    .fill("Visible tissue organisation");
  await page
    .getByLabel("Conditions kept consistent")
    .fill("Same locally set viewing conditions where possible");
  await page
    .getByLabel("High-level method record")
    .fill(
      "Record observations from the two released categories using the local sequence.",
    );
  await page
    .getByLabel("High-level safety record")
    .fill(
      "Follow the locally supplied school safety directions for the microscope and prepared slides.",
    );
  for (const label of [
    "Animal epithelial prepared slide",
    "Plant conducting-tissue prepared section",
  ]) {
    const group = page.getByRole("group", { name: label }).first();
    await group.getByLabel("Magnification or approved scale").fill("100×");
    await group
      .getByLabel("Observation")
      .fill(
        label.startsWith("Animal")
          ? "A sheet of cells with visible boundaries and darker internal regions was observed."
          : "Tube-like spaces and thicker walls were visible in a repeating tissue pattern.",
      );
  }
  for (const label of [
    "Animal epithelial prepared slide",
    "Plant conducting-tissue prepared section",
  ]) {
    const group = page.getByRole("group", { name: label }).last();
    await group.getByLabel("Drawing title").fill(`${label} drawing`);
    await group.getByLabel("Magnification or approved scale").fill("100×");
    await group.getByRole("checkbox").nth(0).check();
    await group.getByRole("checkbox").nth(1).check();
    await group
      .getByLabel("Drawing note")
      .fill("A structured drawing note records selected visible features.");
  }
  await page
    .getByLabel("Visible similarity or difference")
    .fill(
      "Both preparations showed repeated cells, whereas the plant section showed tube-like spaces.",
    );
  await page
    .getByLabel("Comparison limitations")
    .fill(
      "This comparison is limited to the viewed prepared sections and fields.",
    );
  await page
    .getByLabel("What do your recorded observations suggest?")
    .fill(
      "The recorded observations suggest different visible tissue patterns.",
    );
  await page
    .getByLabel("Conclusion limitations")
    .fill(
      "This conclusion is limited to these prepared-slide views and recorded conditions.",
    );
  await page.getByRole("button", { name: "Record for teacher review" }).click();
  await expect(
    page.getByText(/Recorded — awaiting external teacher review/i),
  ).toBeVisible();
});

test("route controls", async ({ page }) => {
  await page.goto("/investigations/prepared-slides");
  const expected = exposedControls
    .filter((entry) => entry.route === "/investigations/prepared-slides")
    .map((entry) => entry.controlId)
    .sort();
  const actual = await page
    .locator("main [data-control-id]")
    .evaluateAll((elements) =>
      elements
        .map((element) => element.getAttribute("data-control-id")!)
        .sort(),
    );
  expect(actual.filter((id) => !id.startsWith("CONTEXT-LINK:"))).toEqual(
    expected,
  );
  expect(
    actual
      .filter((id) => id.startsWith("CONTEXT-LINK:"))
      .every((id) =>
        exposedControls.some(
          (entry) => entry.familyId === id.split(":", 1)[0],
        ),
      ),
  ).toBe(true);

  const boundary = page.locator(
    '[data-control-id="PREP-SLIDES:safety-boundary"]',
  );
  await boundary.getByText("High-level safety boundary").click();
  await expect(boundary).toHaveAttribute("open", "");

  const visibility = page.locator(
    '[data-control-id="PREP-SLIDES:visibility-animal-epithelial"]',
  );
  await visibility.selectOption("uncertain");
  await expect(visibility).toHaveValue("uncertain");

  page.once("dialog", (dialog) => dialog.dismiss());
  await page.locator('[data-control-id="PREP-SLIDES:delete-saved"]').click();
});
