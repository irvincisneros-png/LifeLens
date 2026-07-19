import { expect, test } from "@playwright/test";
import { CELL_HIERARCHIES } from "@/src/science/cells/organisation-engine";
test.use({ serviceWorkers: "block" });
test("organisation is blank first and keeps mature red blood cells out of chains", async ({
  page,
}) => {
  await page.goto("/cells/organisation");
  await expect(
    page
      .getByRole("navigation", {
        name: "Cellular-organisation learning rhythm",
      })
      .getByRole("link"),
  ).toHaveCount(7);
  await expect(page.getByLabel("Organisation case")).not.toHaveValue(
    "mature-rbc",
  );
  const item = CELL_HIERARCHIES[0]!;
  await page.getByLabel("Organisation case").selectOption(item.caseId);
  for (let index = 0; index < 5; index += 1)
    await page
      .getByLabel(
        `${["Cell", "Tissue", "Organ", "Organ system", "Organism"][index]} in organisation chain`,
      )
      .selectOption(item.chain[index]!);
  await page
    .getByLabel("Explain the levels and a boundary")
    .fill(
      "A specialised cell belongs to a tissue of similar cells. That tissue contributes to an organ such as the brain, root, leaf, stem or biceps. Organs work in an organ system, and systems contribute to a human or flowering-plant organism. An organelle is inside a cell, while a tissue is not an organ.",
    );
  await page.getByRole("button", { name: "Check organisation chain" }).click();
  await expect(
    page.getByRole("button", { name: "Save checked chain" }),
  ).toBeEnabled();
});

test("organisation explorer zooms through a declared chain with native controls", async ({
  page,
}) => {
  await page.goto("/cells/organisation");
  const explorer = page.locator(".organisation-zoom");
  await expect(explorer).toContainText(/Cell:\s*skeletal muscle fibre/i);
  await page.getByRole("button", { name: "Zoom out one level" }).click();
  await expect(explorer).toContainText(/Tissue:\s*skeletal muscle tissue/i);
  await page
    .getByRole("button", { name: "Reset organisation explorer" })
    .click();
  await expect(explorer).toContainText(/Cell:\s*skeletal muscle fibre/i);
});
