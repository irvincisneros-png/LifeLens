import { expect, test } from "@playwright/test";
import { SPECIALISED_CELLS } from "@/src/science/cells/specialisation-engine";
test.use({ serviceWorkers: "block" });
test("specialisation requires a checked map and preserves the prepared-slide boundary", async ({ page }) => { await page.goto("/cells/specialisation"); await expect(page.getByRole("navigation", { name: "Specialised-cell learning rhythm" }).getByRole("link")).toHaveCount(7); for (const cell of SPECIALISED_CELLS) await page.getByLabel(`${cell.label} feature`).selectOption(cell.featureId); await page.getByRole("button", { name: "Check feature links" }).click(); await expect(page.getByRole("button", { name: "Save 3.2.8 feature map" })).toBeEnabled(); await expect(page.getByRole("link", { name: /teacher-supervised practical record/i })).toHaveAttribute("href", "/investigations/prepared-slides"); });

test("empty specialisation drafts do not advance attempt-gated support", async ({
  page,
}) => {
  await page.goto("/cells/specialisation#check");
  const check = page.getByRole("button", { name: "Check explanation draft" });
  const prompt = page.getByRole("button", { name: "Show prompt" });
  const hint = page.getByRole("button", { name: "Show hint" });
  const worked = page.getByRole("button", {
    name: "Show practice-only example",
  });
  await check.click();
  await check.click();
  await check.click();
  await expect(prompt).toBeDisabled();
  await expect(hint).toBeDisabled();
  await expect(worked).toBeDisabled();
});
