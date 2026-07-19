import { expect, test } from "@playwright/test";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

test("Lake Illawarra route keeps the seven-step text evidence path and saves a survey plus independent report", async ({
  page,
}) => {
  test.setTimeout(60_000);
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/");
  await page
    .getByRole("link", { name: "Open Lake Illawarra investigation" })
    .click();
  await expect(page).toHaveURL(/\/habitat\/investigate$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "Habitat learning rhythm" })
      .getByRole("link"),
  ).toHaveCount(7);
  await expect(page.locator(".habitat-sources li")).toHaveCount(8);
  await expect(page.getByText(/atmospheric panorama above supplies no organism evidence/i)).toBeVisible();
  await expect(page.getByRole("img", { name: /grey mangrove teaching schematic/i })).toBeVisible();
  await page.getByRole("button", { name: /Creek bridges/i }).click();
  await page.getByRole("radio", { name: "Virtual quadrat" }).check();
  await expect(
    page.getByRole("heading", {
      name: /Virtual quadrat: Hooka and Mullet Creek bridges/i,
    }),
  ).toBeVisible();
  await page
    .getByLabel("Habitat organism inspection")
    .selectOption("shorebird-habitat");
  await expect(
    page.getByRole("heading", { name: "Little tern habitat context" }),
  ).toBeVisible();
  await expect(
    page.getByText(/never establishes that a little tern was seen/i),
  ).toBeVisible();
  await page.locator('[data-control-id="HAB-CONDITION:tide"]').check();
  await page.locator('[data-control-id="HAB-CONDITION:salinity"]').check();
  await page.locator('[data-control-id="HAB-CONDITION:soft-sediment"]').check();
  await page
    .locator('[data-control-id="HAB-OBSERVATION:mangrove-roots"]')
    .check();
  await page
    .locator('[data-control-id="HAB-OBSERVATION:saltmarsh-stems"]')
    .check();
  await page
    .getByLabel("Virtual observation method")
    .fill(
      "I would follow the declared Hooka Point to creek-bridge observation points, record the supplied conditions and features, and avoid treating an unobserved feature in one snapshot as habitat absence.",
    );
  await page.locator('[data-control-id="HAB-ORGANISM:temporary-id"]').fill("Plant A — mangrove form");
  await page.locator('[data-control-id="HAB-ORGANISM:structure"]').fill("The teaching schematic shows opposite leaves and upright pencil-like aerial root structures above sediment.");
  await page.locator('[data-control-id="HAB-ORGANISM:microhabitat"]').fill("The source record describes an intertidal estuary fringe with saline waterlogged mud.");
  await page.locator('[data-control-id="HAB-ORGANISM:conditions"]').fill("The supplied conditions include tidal water, salinity and soft sediment with low oxygen.");
  await page.locator('[data-control-id="HAB-ORGANISM:behaviour-form"]').fill("Root and leaf form is shown, but growth, gas exchange and movement are not directly observed.");
  await page.locator('[data-control-id="HAB-ORGANISM:adaptation"]').fill("The source evidence links mangrove aerial roots with waterlogged mud; the diagram only shows the named form.");
  await page.locator('[data-control-id="HAB-ORGANISM:uncertainty"]').fill("The record cannot prove this species was present at Hooka Point today; whether it occurs there requires field evidence.");
  await page.getByRole("button", { name: "Check survey" }).click();
  await expect(
    page.getByText("Checked and ready to save").first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Save checked survey" }).click();
  await page
    .locator('[data-control-id="HAB-REPORT:claim"]')
    .fill(
      "Mangrove aerial roots can help a mangrove in waterlogged estuarine mud rather than proving success for every individual.",
    );
  await page
    .locator('[data-control-id="HAB-REPORT:reasoning"]')
    .fill(
      "Mangrove aerial roots can support gas exchange when soft sediment is waterlogged and low in oxygen. This feature can help the mangrove function in oxygen-poor soft sediment, but it does not guarantee survival or show every root in the habitat.",
    );
  await page
    .locator('[data-control-id="HAB-REPORT:limitation"]')
    .fill(
      "This virtual snapshot cannot measure sediment oxygen, show seasonal variation or establish every mangrove feature in the field.",
    );
  await page.getByRole("button", { name: "Check complete report" }).click();
  await expect(
    page.getByText("Checked and ready to save").last(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Save checked report" }).click();
  await expect(
    page.getByText(/Saved anonymous Lake Illawarra report evidence/i),
  ).toBeVisible();
  await page
    .locator('[data-control-id="HAB-INVESTIGATION:aim"]')
    .fill(
      "Use the Lake Illawarra virtual source-record route to examine whether the supplied mangrove feature record is linked to a named environmental condition.",
    );
  await page
    .locator('[data-control-id="HAB-INVESTIGATION:hypothesis"]')
    .fill(
      "If the supplied mangrove aerial-root record is compared with the fixed source cards, then it will be linked with waterlogged mud or soft sediment in this deterministic model.",
    );
  await page
    .locator('[data-control-id="HAB-INVESTIGATION:iv"]')
    .fill(
      "The independent comparison category is the supplied feature record, especially the mangrove aerial-root record rather than a manipulated living organism.",
    );
  await page
    .locator('[data-control-id="HAB-INVESTIGATION:dv"]')
    .fill(
      "The dependent recorded outcome is whether the supplied record has a feature–condition link or association with a named condition.",
    );
  await page
    .locator('[data-control-id="HAB-INVESTIGATION:controls"]')
    .fill(
      "The same checked source version, declared Hooka Point to Mullet Creek route, route stations and qualitative evidence boundary remain fixed for every repeat.",
    );
  await page
    .locator('[data-control-id="HAB-INVESTIGATION:safety"]')
    .fill(
      "Any future fieldwork must stay in public-access areas under teacher supervision and follow school procedures; this virtual route does not replace fieldwork.",
    );
  await page
    .locator('[data-control-id="HAB-INVESTIGATION:pattern"]')
    .fill(
      "The qualitative source record pattern links mangrove aerial roots with waterlogged mud, but it is a source-record pattern and not an organism count, abundance measurement or causal proof.",
    );
  await page
    .locator('[data-control-id="HAB-INVESTIGATION:improvements"]')
    .fill(
      "A supervised field investigation could measure salinity and sediment oxygen, use repeated quadrats or transects, and replicate sampling across times and locations.",
    );
  await page
    .getByRole("button", { name: "Check complete investigation" })
    .click();
  await expect(
    page.getByText("Checked and ready to save").last(),
  ).toBeVisible();
  const csv = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download CSV" }).click();
  expect((await csv).suggestedFilename()).toMatch(
    /lake-illawarra-investigation\.csv$/,
  );
  const json = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download JSON" }).click();
  expect((await json).suggestedFilename()).toMatch(
    /lake-illawarra-investigation\.json$/,
  );
  await page
    .getByRole("button", { name: "Save complete investigation" })
    .click();
  await expect(
    page.getByText(
      /Saved anonymous Lake Illawarra complete investigation evidence/i,
    ),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "Habitat learning rhythm" })
    .getByRole("link", { name: "Connect" })
    .click();
  await expect(
    page.getByText(/3 validated habitat records saved locally/i),
  ).toBeVisible();
  await page.goto("/progress");
  await expect(page.getByText(/Organism survey IDs retained: Avicennia marina subsp\. australasica/i)).toBeVisible();
  expect(pageErrors()).toEqual([]);
});

test("worked example immediately clears report approval, locks saving, and the route remains usable by keyboard at phone width", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 760 });
  await page.goto("/habitat/investigate");
  const condition = page.locator('[data-control-id="HAB-CONDITION:tide"]');
  await condition.focus();
  await page.keyboard.press("Space");
  await expect(condition).toBeChecked();
  const prompt = page.getByRole("button", { name: "Show prompt" });
  const hint = page.getByRole("button", { name: "Show hint" });
  const worked = page.getByRole("button", {
    name: "Show practice-only example",
  });
  await page.getByRole("button", { name: "Check report draft" }).click();
  await page.getByRole("button", { name: "Check report draft" }).click();
  await page.getByRole("button", { name: "Check report draft" }).click();
  await expect(prompt).toBeDisabled();
  await expect(hint).toBeDisabled();
  await expect(worked).toBeDisabled();
  await page
    .locator('[data-control-id="HAB-REPORT:claim"]')
    .fill("incorrect but complete");
  await page
    .locator('[data-control-id="HAB-REPORT:reasoning"]')
    .fill("incorrect but complete");
  await page
    .locator('[data-control-id="HAB-REPORT:limitation"]')
    .fill("incorrect but complete");
  await page.getByRole("button", { name: "Check report draft" }).click();
  await page.getByRole("button", { name: "Check report draft" }).click();
  await page.getByRole("button", { name: "Check report draft" }).click();
  await expect(worked).toBeEnabled();
  await worked.focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByText(/Practice-only example — cannot be saved/i),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Save checked report" }),
  ).toBeDisabled();
  await page
    .getByRole("button", { name: "Reset for a fresh independent report" })
    .click();
  await expect(
    page.getByText(/Practice-only example — cannot be saved/i),
  ).toHaveCount(0);
});
