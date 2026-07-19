import { expect, test } from "@playwright/test";
import { exposedControls } from "../../src/app/control-manifest";

test.use({ serviceWorkers: "block" });

test("route controls", async ({ page }) => {
  await page.goto("/dossier");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /Eastern grey kangaroo organism dossier/i,
  );
  await expect(
    page.getByText(/Human science\/content review is pending/i),
  ).toBeVisible();
  await expect(page.getByText(/Source-scope map, not an organism image/i)).toBeVisible();
  await expect(page.getByText(/Diagram provenance/i)).toBeVisible();

  const expected = exposedControls
    .filter((entry) => entry.route === "/dossier")
    .map((entry) => entry.controlId)
    .sort();
  const actual = await page
    .locator("main [data-control-id]")
    .evaluateAll((elements) =>
      elements
        .map((element) => element.getAttribute("data-control-id")!)
        .sort(),
    );
  expect(actual.filter((id) => !id.startsWith("CONTEXT-LINK:"))).toEqual(
    expected,
  );
  expect(
    actual
      .filter((id) => id.startsWith("CONTEXT-LINK:"))
      .every((id) =>
        exposedControls.some(
          (entry) => entry.familyId === id.split(":", 1)[0],
        ),
      ),
  ).toBe(true);

  await page.setViewportSize({ width: 320, height: 900 });
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    )
    .toBe(true);
});

test("rejects unrelated filler and preserves teacher-review-only semantics", async ({
  page,
}) => {
  await page.goto("/dossier");
  for (const textarea of await page.getByRole("textbox").all()) {
    await textarea.fill(
      "Clouds and pencils are unrelated words repeated only to make this response long enough for a superficial length check.",
    );
  }
  for (const checkbox of await page.getByRole("checkbox").all())
    await checkbox.check();
  await page.getByRole("button", { name: "Check dossier" }).click();
  await expect(
    page.getByRole("button", { name: "Save anonymous dossier evidence" }),
  ).toBeDisabled();
  await expect(page.getByText(/secure/i)).toHaveCount(0);
});

test("storage fallback never claims persistent saving", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get: () => {
        throw new Error("forced local failure");
      },
    });
    Object.defineProperty(window, "sessionStorage", {
      configurable: true,
      get: () => {
        throw new Error("forced session failure");
      },
    });
  });
  await page.goto("/dossier");
  await expect(page.getByText(/Browser storage is unavailable/i)).toBeVisible();
  await expect(page.getByText(/saved locally/i)).toHaveCount(0);
});

test("valid source-scoped dossier saves only teacher-review evidence and exports", async ({
  page,
}) => {
  await page.goto("/dossier");
  const reasoning: Record<string, string> = {
    "Cellular organisation":
      "General biology explains that an animal is organised from cells; this is not a direct observation of one eastern grey kangaroo.",
    "Energy use":
      "The organism-specific source describes a herbivorous diet, so food provides material and energy for the animal's activities.",
    Response:
      "The organism-specific behaviour account says kangaroos rest in shade and later graze, describing a response to daily conditions.",
    "Growth and development":
      "The organism-specific source describes a joey developing in the pouch and becoming independent as it grows.",
    "Reproduction and life cycle":
      "The species account describes breeding, mating and a newborn joey, which are stages in its reproduction and life cycle.",
    "Waste removal":
      "Mammal-general biology says mammals convert ammonia to urea for waste removal; this is not a direct observation of this species.",
    Regulation:
      "Mammal-general homeostasis describes regulation of internal conditions; this is not a direct observation of an eastern grey kangaroo.",
    Movement:
      "The organism-specific source describes hopping movement and leg tendons, while movement remains only one category of living evidence.",
  };
  for (const [label, text] of Object.entries(reasoning))
    await page.getByLabel(`${label} reasoning`).fill(text);
  await page
    .getByLabel("Animal cell and respiration connection")
    .fill(
      "Animal bodies are made from eukaryotic cells, and cellular respiration in cells transfers energy from food molecules for activities. This is general biology context, not a direct observation of the cells of one eastern grey kangaroo, so it connects rather than proves a species-specific measurement.",
    );
  await page
    .getByLabel("Cell connection limitation")
    .fill(
      "This is a general-biology connection, not direct observation of an individual kangaroo or a measurement of its cells.",
    );
  await page
    .getByLabel("Habitat and adaptation explanation")
    .fill(
      "The Australian Museum describes habitats from semi-arid mallee scrub through woodland, farmland with remnant vegetation and forest, with a tendency to favour denser scrub and forest. In fast hopping, leg tendons act like sprung ropes and help propel the animal with minimum effort; this links the stated feature, fast-movement condition and mechanism without claiming intention.",
    );
  await page
    .getByLabel("Habitat adaptation limitation")
    .fill(
      "The source does not measure tendon force, energy cost or speed for one individual kangaroo in a particular habitat, so this mechanism remains limited.",
    );
  await page
    .getByLabel("Final dossier synthesis")
    .fill(
      "Eastern grey kangaroos are classified as Macropus giganteus in the Australian Faunal Directory, while the Australian Museum supplies organism-specific habitat, diet, development and tendon-movement evidence. OpenStax gives mammal-general and general-biology context for regulation, nitrogenous waste and respiration. Together these sources support several living characteristics, but the general sources do not directly observe this species and the habitat source cannot measure every individual, so the conclusion remains uncertain at that individual level.",
    );
  for (const name of [
    "Eastern Grey Kangaroo",
    "Australian Faunal Directory",
    "Homeostasis",
    "Glycolysis",
  ]) {
    await page.getByRole("checkbox", { name: new RegExp(name, "i") }).check();
  }
  await page.getByRole("button", { name: "Check dossier" }).click();
  await expect(
    page.getByRole("button", { name: "Save anonymous dossier evidence" }),
  ).toBeEnabled();
  await page
    .getByRole("button", { name: "Save anonymous dossier evidence" })
    .click();
  await expect(page.locator(".progress-message")).toContainText(
    /saved locally/i,
  );

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export dossier evidence" }).click();
  await downloadPromise;
  await page.goto("/progress");
  await expect(
    page
      .locator(".progress-card")
      .filter({ hasText: "Eastern grey kangaroo organism dossier" }),
  ).toContainText("teacher review required");
});
