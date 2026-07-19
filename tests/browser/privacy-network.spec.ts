import { expect, test } from "@playwright/test";
import { exposedRoutes } from "../../src/app/route-manifest";

test.use({ serviceWorkers: "block" });

test("released routes make no third-party requests and retain restrictive headers", async ({
  page,
}) => {
  const external = new Set<string>();
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.origin !== "http://127.0.0.1:4173") external.add(url.origin);
  });

  for (const route of exposedRoutes) {
    const response = await page.goto(route.path);
    expect(response?.ok(), route.path).toBe(true);
    const csp = response?.headers()["content-security-policy"] ?? "";
    expect(csp).toContain("default-src 'self'");
    expect(csp).toContain("connect-src 'self'");
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(response?.headers()["permissions-policy"]).toContain("camera=()");
  }

  expect([...external]).toEqual([]);
});
