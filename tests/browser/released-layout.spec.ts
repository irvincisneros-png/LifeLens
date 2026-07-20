import { expect, test } from "@playwright/test";
import { exposedRoutes } from "../../src/app/route-manifest";
import { failOnUnexpectedPageErrors } from "./test-helpers";

// Offline behaviour has its own service-worker-enabled suite. Blocking workers
// here keeps rapid cross-route layout traversal focused on page behaviour and
// avoids WebKit racing a registration against a cancelled navigation.
test.use({ serviceWorkers: "block" });

test("every released route is free of unexpected page, console and request failures", async ({
  page,
}) => {
  const errors = failOnUnexpectedPageErrors(page);
  for (const route of exposedRoutes) {
    await page.goto(route.path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  expect(errors()).toEqual([]);
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`every released route keeps page content reachable at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const route of exposedRoutes) {
      await page.goto(route.path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        client: document.documentElement.clientWidth,
        scroll: document.documentElement.scrollWidth,
      }));
      expect(dimensions.scroll, route.path).toBeLessThanOrEqual(
        dimensions.client,
      );
    }
  });
}

for (const width of [640, 1280]) {
  test(`every released route remains reachable at representative 200% layout ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const route of exposedRoutes) {
      await page.goto(route.path);
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "200%";
      });
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(
        await page.evaluate(
          () =>
            document.documentElement.scrollWidth <=
            document.documentElement.clientWidth,
        ),
        route.path,
      ).toBe(true);
    }
  });
}

test("the shared mobile header remains reachable at a 160px CSS viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 160, height: 900 });
  await page.goto("/practice");
  await expect(
    page.getByRole("button", { name: "Open navigation" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth <=
        document.documentElement.clientWidth,
    ),
  ).toBe(true);
});
