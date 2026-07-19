import { expect, test } from "@playwright/test";

test("records a five-run useful-interaction and network baseline", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "One nominated Chromium baseline avoids treating cross-browser variance as a release metric.");
  const durations: number[] = [];
  let largestTransfer = 0;
  let totalTransfer = 0;

  for (let run = 0; run < 5; run += 1) {
    await page.goto("/", { waitUntil: "load" });
    await expect(page.getByRole("link", { name: "How LifeLens works" })).toBeEnabled();
    const metric = await page.evaluate(() => {
      const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;
      const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
      return {
        loadMs: navigation.loadEventEnd - navigation.startTime,
        transfers: resources.map((resource) => resource.transferSize),
      };
    });
    durations.push(metric.loadMs);
    largestTransfer = Math.max(largestTransfer, ...metric.transfers);
    totalTransfer = Math.max(totalTransfer, metric.transfers.reduce((sum, size) => sum + size, 0));
  }

  const sorted = [...durations].sort((a, b) => a - b);
  const medianMs = sorted[2] ?? Number.POSITIVE_INFINITY;
  console.log(JSON.stringify({ medianUsefulInteractionMs: medianMs, durations, totalTransfer, largestTransfer }));
  expect(medianMs).toBeLessThan(3000);
  expect(largestTransfer).toBeLessThan(2 * 1024 * 1024);
});
