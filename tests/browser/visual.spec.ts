import { expect, test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`captures Stage 1 routes at ${width}px`, async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "The nominated Chromium visual matrix is supplemented by Chrome/WebKit layout assertions.");
    await page.setViewportSize({ width, height: 900 });
    for (const [name, path] of [["home", "/"], ["living-evidence", "/living/evidence"], ["about", "/about"], ["not-found", "/unknown"]] as const) {
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const visualDirectory = join(process.cwd(), "docs", "stage-1", "visual");
      mkdirSync(visualDirectory, { recursive: true });
      await page.screenshot({
        path: join(visualDirectory, `stage-1-${name}-${width}.png`),
        fullPage: true,
      });
    }
  });
}
