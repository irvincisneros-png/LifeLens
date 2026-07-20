import { expect, test } from "@playwright/test";
import { learningMapModulePaths } from "../../src/app/route-manifest";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test("only complete routes are linked and deferred paths are real not-found pages", async ({
  page,
}) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "See the evidence",
  );
  await expect(
    page
      .getByRole("region", { name: "Choose where to begin" })
      .getByTestId("released-module-count"),
  ).toHaveText(`${learningMapModulePaths.length} modules`);
  await expect(page.locator(".learning-map .pathway-card")).toHaveCount(6);
  for (const path of learningMapModulePaths) {
    await expect(page.locator(`.learning-map a[href="${path}"]`)).toHaveCount(1);
  }
  await expect(
    page
      .getByRole("navigation", { name: "Primary navigation" })
      .getByRole("button"),
  ).toHaveCount(6);
  await expect(
    page
      .getByRole("navigation", { name: "Primary navigation" })
      .locator("a[href]"),
  ).toHaveCount(23);
  await expect(page.locator('a[href="/play"]')).toHaveCount(2);
  await expect(page.locator('a[href^="/microscope/drawing"]')).toHaveCount(1);
  await expect(page.locator('a[href="/classify/purpose"]')).toHaveCount(2);
  await expect(page.locator('a[href="/classify/compare"]')).toHaveCount(2);
  await expect(page.locator('a[href="/classify/keys"]')).toHaveCount(2);
  await expect(page.locator('a[href="/classify/taxonomy"]')).toHaveCount(2);
  await expect(page.locator('a[href="/living/evidence"]')).toHaveCount(2);
  await expect(page.locator('a[href="/habitat/investigate"]')).toHaveCount(2);
  await expect(page.locator('a[href="/cells/compare"]')).toHaveCount(2);
  await expect(page.locator('a[href="/cells/organelles"]')).toHaveCount(2);
  await expect(page.locator('a[href="/cells/processes"]')).toHaveCount(2);
  await expect(page.locator('a[href="/cells/specialisation"]')).toHaveCount(2);
  await expect(page.locator('a[href="/cells/organisation"]')).toHaveCount(2);
  await expect(
    page.locator('a[href="/investigations/prepared-slides"]'),
  ).toHaveCount(2);
  await expect(page.locator('a[href="/dossier"]')).toHaveCount(2);
  await expect(page.locator('a[href="/practice"]')).toHaveCount(2);
  await expect(page.locator('a[href="/mastery"]')).toHaveCount(2);
  await expect(page.locator('a[href="/explore"]')).toHaveCount(2);

  const response = await page.goto("/classify");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "not part of LifeLens",
  );
  await expect(page.getByText(/coming soon/i)).toHaveCount(0);
  expect(pageErrors()).toEqual([]);
});

test("living-things, classification and anonymous progress routes refresh", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await page.goto("/living/evidence");
  await expect(page).toHaveTitle("Evidence for living things | LifeLens");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Decide from a body of evidence",
  );
  await page.goto("/habitat/investigate");
  await expect(page).toHaveTitle(
    "Lake Illawarra habitat investigation | LifeLens",
  );
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Investigate adaptations at Lake Illawarra",
  );
  await page.goto("/classify/purpose");
  await expect(page).toHaveTitle("Why use classification? | LifeLens");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Why use classification",
  );
  await page.goto("/cells/compare");
  await expect(page).toHaveTitle("Compare plant and animal cells | LifeLens");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Compare plant and animal cell models",
  );
  await page.goto("/cells/organelles");
  await expect(page).toHaveTitle("Organelle functions | LifeLens");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Connect organelles with their functions",
  );
  await page.goto("/cells/processes");
  await expect(page).toHaveTitle("Photosynthesis and respiration | LifeLens");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Link photosynthesis and cellular respiration",
  );
  await page.goto("/cells/specialisation");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "How specialised cells support a function",
  );
  await page.goto("/cells/organisation");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "From specialised cell to organism",
  );
  await page.goto("/investigations/prepared-slides");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Teacher-supervised prepared slides",
  );
  await page.goto("/dossier");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Eastern grey kangaroo organism dossier",
  );
  await page.goto("/practice");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Practice science ideas",
  );
  await page.goto("/mastery");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Mastery challenge",
  );
  await page.goto("/explore");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Explore released science ideas",
  );
  await page.goto("/classify/compare");
  await expect(page).toHaveTitle("Compare structural features | LifeLens");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Compare structural features",
  );
  await page.goto("/classify/keys");
  await expect(
    page.getByRole("heading", { name: /trace and build a dichotomous key/i }),
  ).toBeVisible();
  await page.goto("/classify/taxonomy");
  await expect(page).toHaveTitle("Taxonomy and scientific names | LifeLens");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Trace a hierarchy",
  );
  await page.goto("/progress");
  await expect(page).toHaveTitle("Anonymous progress | LifeLens");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Progress from released activities",
  );
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Progress from released activities",
  );
});

test("primary navigation, refresh, back and forward preserve route state", async ({
  page,
}) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/");
  const primaryNavigation = page.getByRole("navigation", {
    name: "Primary navigation",
  });
  await primaryNavigation.getByRole("button", { name: "Play & study" }).click();
  await primaryNavigation.getByRole("link", { name: "About", exact: true }).click();
  await expect(page).toHaveURL(/\/about$/);
  await expect(page).toHaveTitle("About | LifeLens");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/about$/);
  expect(pageErrors()).toEqual([]);
});

test("stable About anchors deep-link, focus and survive refresh", async ({
  page,
}) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  for (const section of [
    "sources",
    "limitations",
    "accessibility",
    "privacy",
  ]) {
    await page.goto(`/about#${section}`);
    await expect(page.locator(`#${section}`)).toBeFocused();
    await page.reload();
    await expect(page.locator(`#${section}`)).toBeFocused();
  }

  await page.goto("/about#unknown-section");
  await expect(page.locator(".anchor-message")).toContainText("does not exist");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  expect(pageErrors()).toEqual([]);
});

test("missing static assets return a real 404", async ({ request }) => {
  const response = await request.get("/missing-stage-one-asset.png");
  expect(response.status()).toBe(404);
  expect(response.headers()["content-type"] ?? "").not.toContain("text/html");
});

test("recoverable route error keeps a retry and safe home path", async ({
  page,
}) => {
  await page.goto("/?fixture=route-error");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "did not load correctly",
  );
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await page.getByRole("link", { name: "Return to learning map" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "See the evidence",
  );
});
