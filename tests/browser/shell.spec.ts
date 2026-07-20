import { expect, test } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test("skip link is first focusable and lands on main", async ({ page, browserName }) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/");
  await page.keyboard.press("Home");
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  const skip = page.getByRole("link", { name: "Skip to main content" });
  if (browserName === "webkit") await skip.focus();
  else await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  expect(pageErrors()).toEqual([]);
});

test("small-screen menu is labelled, keyboard operable and returns focus", async ({ page }) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/");
  const menu = page.locator('[data-control-id="SHELL-MENU"]');
  await menu.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Close navigation" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  const cells = page.getByRole("button", { name: /Cells/ });
  await cells.click();
  await expect(cells).toHaveAttribute("aria-expanded", "true");
  await expect(
    page
      .getByRole("navigation", { name: "Primary navigation" })
      .getByRole("link", { name: "Cell comparison", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  expect(pageErrors()).toEqual([]);
});

test("grouped navigation marks the current group and page", async ({ page }) => {
  await page.goto("/cells/compare");
  const cells = page.getByRole("button", { name: /Cells/ });
  await expect(cells).toHaveAttribute("aria-current", "true");
  await cells.click();
  await expect(page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "Cell comparison", exact: true })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await page.keyboard.press("Escape");
  await expect(cells).toBeFocused();
  await expect(cells).toHaveAttribute("aria-expanded", "false");
});

test("small-screen navigation traps focus and closes after selection", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 700 });
  await page.goto("/");
  const menu = page.locator('[data-control-id="SHELL-MENU"]');
  await menu.click();
  const teacher = page.getByRole("button", { name: /Teacher/ });
  await teacher.click();
  const teacherLink = page
    .getByRole("navigation", { name: "Primary navigation" })
    .getByRole("link", { name: "Teacher", exact: true });
  await teacherLink.focus();
  await page.keyboard.press("Tab");
  await expect(menu).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(teacherLink).toBeFocused();
  await teacherLink.click();
  await expect(page).toHaveURL(/\/teacher\?preset=onion-orient$/);
  await expect(page.getByRole("button", { name: "Open navigation" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
});

test("display preferences persist and change presentation attributes only", async ({ page }) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/");
  await page.locator("summary", { hasText: "Display preferences" }).click();
  await page.getByRole("checkbox", { name: "Reduce motion" }).check();
  await page.getByRole("checkbox", { name: "Use low graphics" }).check();
  await page.getByRole("combobox", { name: "Text size" }).selectOption("large");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
  await expect(page.locator("html")).toHaveAttribute("data-graphics", "low");
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "large");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-text-size", "large");
  expect(pageErrors()).toEqual([]);
});

test("storage failure falls back to session memory with an honest warning", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get: () => { throw new DOMException("blocked", "SecurityError"); },
    });
  });
  await page.goto("/");
  await expect(page.getByRole("alert")).toContainText("Session-only storage");
  await page.locator("summary", { hasText: "Display preferences" }).click();
  await page.getByRole("checkbox", { name: "Reduce motion" }).check();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "reduced");
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`layout has no page-level horizontal loss at ${width}px`, async ({ page }) => {
    const pageErrors = failOnUnexpectedPageErrors(page);
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/about", "/not-a-route"]) {
      await page.goto(path);
      // Vinext may replace the document context while resolving its 404 boundary,
      // especially in WebKit. Measure only after the user-visible route is stable.
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
    }
    expect(pageErrors()).toEqual([]);
  });
}

test("representative 200% zoom layout keeps controls reachable", async ({ page }) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.setViewportSize({ width: 768, height: 900 });
  await page.goto("/about");
  await page.evaluate(() => { document.body.style.zoom = "200%"; });
  await expect(page.getByRole("navigation", { name: "About sections" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Privacy", exact: true })).toBeVisible();
  expect(pageErrors()).toEqual([]);
});
