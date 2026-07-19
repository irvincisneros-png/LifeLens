import { expect, test } from "@playwright/test";

test("fifty repeated route transitions do not show unbounded Chromium heap growth", async ({ page, context, browserName }) => {
  test.skip(browserName !== "chromium", "Chromium CDP supplies the nominated repeat-route heap baseline.");
  const cdp = await context.newCDPSession(page);
  await cdp.send("Performance.enable");
  await page.goto("/");
  await cdp.send("HeapProfiler.collectGarbage");
  const baseline = (await cdp.send("Performance.getMetrics")).metrics.find((metric) => metric.name === "JSHeapUsedSize")?.value ?? 0;
  const routes = ["/", "/about", "/progress", "/cells/compare", "/classify/keys"];
  for (let index = 0; index < 50; index += 1) {
    await page.goto(routes[index % routes.length]!);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  await cdp.send("HeapProfiler.collectGarbage");
  const finalHeap = (await cdp.send("Performance.getMetrics")).metrics.find((metric) => metric.name === "JSHeapUsedSize")?.value ?? 0;
  expect(finalHeap - baseline).toBeLessThan(20 * 1024 * 1024);
  expect(await page.locator("body *").count()).toBeLessThan(3000);
});
