import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { releasedOutcomeCatalogue } from "../../src/outcomes/catalogue";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

const accessibilityPaths = [
  "/",
  "/about",
  "/play",
  "/microscope",
  "/microscope/drawing?fixture=canvas-off",
  "/living/evidence",
  "/habitat/investigate",
  "/cells/theory-scale",
  "/cells/compare",
  "/cells/organelles",
  "/cells/processes",
  "/cells/specialisation",
  "/cells/organisation",
  "/investigations/prepared-slides",
  "/dossier",
  "/practice",
  "/mastery",
  "/explore",
  "/classify/purpose",
  "/classify/compare",
  "/classify/keys",
  "/classify/taxonomy",
  "/progress",
  "/teacher",
  "/teacher?preset=scale-practice",
  "/teacher?preset=unknown",
  "/teacher?fixture=asset-error",
  "/unknown-stage-route",
] as const;

for (const path of [...accessibilityPaths, ...releasedOutcomeCatalogue.map((outcome) => outcome.playPath)]) {
  test(`has no serious or critical automated accessibility findings on ${path}`, async ({
    page,
  }) => {
    test.setTimeout(60_000);
    const pageErrors = failOnUnexpectedPageErrors(page);
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();
    const blocking = results.violations.filter(
      (violation) =>
        violation.impact === "serious" || violation.impact === "critical",
    );
    expect(blocking).toEqual([]);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator(".site-header")).toHaveCount(1);
    await expect(page.locator(".site-footer")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    expect(pageErrors()).toEqual([]);
  });
}

test("focus indicators remain visibly styled", async ({
  page,
  browserName,
}) => {
  await page.goto("/");
  await page.evaluate(() =>
    (document.activeElement as HTMLElement | null)?.blur(),
  );
  const skip = page.getByRole("link", { name: "Skip to main content" });
  if (browserName === "webkit") await skip.focus();
  else await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  const outline = await skip.evaluate(
    (element) => getComputedStyle(element).outlineStyle,
  );
  expect(outline).not.toBe("none");
});
