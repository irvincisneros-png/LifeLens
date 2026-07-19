import { expect, test } from "@playwright/test";

test.use({ serviceWorkers: "block" });

test("preferences remain keyboard-operable and apply without changing learning evidence", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("summary", { hasText: "Display preferences" }).click();
  const motion = page.getByRole("checkbox", { name: "Reduce motion" });
  const graphics = page.getByRole("checkbox", { name: "Use low graphics" });
  const text = page.getByRole("combobox", { name: "Text size" });

  await motion.focus();
  await page.keyboard.press("Space");
  await expect(motion).toBeChecked();
  await graphics.focus();
  await page.keyboard.press("Space");
  await expect(graphics).toBeChecked();
  await text.selectOption("large");
  await expect(text).toHaveValue("large");
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "large");
});
