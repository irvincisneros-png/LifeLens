import { expect, test } from "@playwright/test";
import { exposedControls } from "../../src/app/control-manifest";
import { teacherRouteBoardEntries } from "../../src/teacher/released-route-board";
import { failOnUnexpectedPageErrors } from "./test-helpers";

test.use({ serviceWorkers: "block" });

test("teacher route board exactly exposes released, student-data-free route controls", async ({
  page,
}) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/teacher");

  await expect(
    page.getByRole("heading", { name: "Open a released student route" }),
  ).toBeVisible();
  const expected = exposedControls
    .filter(
      (entry) =>
        entry.route === "/teacher" &&
        entry.controlId.startsWith("TEACHER-BOARD-"),
    )
    .map((entry) => entry.controlId)
    .sort();
  const actual = await page
    .locator("[data-control-id^='TEACHER-BOARD-']")
    .evaluateAll((items) =>
      items.map((item) => item.getAttribute("data-control-id")!).sort(),
    );
  expect(actual).toEqual(expected);

  for (const entry of teacherRouteBoardEntries) {
    const link = page.getByRole("link", { name: `Open ${entry.label}` });
    await expect(link).toHaveAttribute("href", entry.path);
    expect(await link.getAttribute("href")).not.toMatch(
      /student|answer|progress|observation|3\.1\.7|cultural/i,
    );
  }
  await expect(
    page.getByText(/3\.1\.7 is not listed, linked or substituted/i),
  ).toBeVisible();
  await expect(
    page.getByText(/teacher toolkit is local-only/i),
  ).toBeVisible();
  expect(pageErrors()).toEqual([]);
});

test("teacher route board filters its native select and does not create an unpublished route", async ({
  page,
}) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/teacher");

  const filter = page.getByLabel("Route topic");
  await filter.focus();
  await filter.selectOption("Cells");
  await expect(filter).toHaveValue("Cells");
  await expect(
    page.getByRole("link", { name: "Open Cell theory and scale" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Open Taxonomy" })).toHaveCount(
    0,
  );
  await expect(page.locator(".teacher-route-board-note")).toContainText(
    "6 released routes shown",
  );
  expect(pageErrors()).toEqual([]);
});

test("teacher route board does not access Version 1 evidence or practice storage", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const observedReads: string[] = [];
    Object.defineProperty(window, "__teacherProtectedStorageReads", {
      configurable: true,
      value: observedReads,
    });
    const recordEvidenceRead = (original: Storage["getItem"]) =>
      function record(this: Storage, key: string) {
        if (
          key.startsWith("lifelens:v1:") &&
          /(practice|evidence|progress)/i.test(key)
        )
          observedReads.push(key);
        return original.call(this, key);
      };
    Storage.prototype.getItem = recordEvidenceRead(Storage.prototype.getItem);
  });
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/teacher");
  await expect(
    page.getByRole("heading", { name: "Open a released student route" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        (window as Window & { __teacherProtectedStorageReads?: string[] })
          .__teacherProtectedStorageReads ?? [],
    ),
  ).toEqual([]);
  expect(pageErrors()).toEqual([]);
});

for (const preset of [
  ["onion-orient", "Onion epidermis", false],
  ["onion-labels", "Onion epidermis", false],
  ["scale-practice", "Nanoflagellate scale practice", true],
  ["model-limits", "E. coli — SEM reference", true],
] as const) {
  test(`teacher configured ${preset[0]} preset is a data-free deep link`, async ({
    page,
  }) => {
    const pageErrors = failOnUnexpectedPageErrors(page);
    await page.goto(`/teacher?preset=${preset[0]}`);

    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Send students straight to today's science game",
    );
    await expect(page.getByRole("heading", { name: preset[1] })).toBeVisible();
    await expect(
      page.getByRole("link", { name: `/teacher?preset=${preset[0]}` }),
    ).toHaveAttribute("href", `/teacher?preset=${preset[0]}`);
    await expect(
      page.getByRole("heading", { name: "Suggested answer" }),
    ).toHaveCount(preset[2] ? 1 : 0);
    await expect(page.getByRole("button", { name: /pause|step/i })).toHaveCount(
      0,
    );
    expect(pageErrors()).toEqual([]);
  });
}

test("teacher controls change all presentational layers by keyboard and reset without touching route-board state", async ({
  page,
}) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/teacher?preset=model-limits");

  const layoutContract = exposedControls.find(
    (entry) => entry.controlId === "MIC-TEACHER-MODE",
  );
  expect(layoutContract).toBeDefined();
  await expect(
    page.getByRole("button", { name: layoutContract!.accessibleName }),
  ).toBeVisible();

  for (const name of [
    "Show labels",
    "Show values",
    "Show annotations",
    "Show suggested answers",
    "Show model limitations",
  ]) {
    const control = page.getByRole("checkbox", { name });
    await control.focus();
    await page.keyboard.press("Space");
    await expect(control).not.toBeChecked();
  }
  await expect(
    page.getByRole("heading", { name: "Visible labels" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Values and source context" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Teacher annotations" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Suggested answer" }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Model limitations" }),
  ).toHaveCount(0);

  const compact = page.getByRole("button", {
    name: "Presentation layout",
  });
  await compact.focus();
  await page.keyboard.press("Enter");
  await expect(
    page
      .getByLabel("Current presentation state")
      .getByText("Compact", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Reset presentation" }).press("Enter");
  await expect(page).toHaveURL(/\/teacher\?preset=onion-orient$/);
  await expect(
    page
      .getByLabel("Current presentation state")
      .getByText("Large", { exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Route topic")).toHaveValue(
    "All released topics",
  );
  expect(pageErrors()).toEqual([]);
});

test("teacher toolkit exposes local assignment prompts, a printable sheet and confirmed resets", async ({
  page,
}) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/teacher");

  await page.getByLabel("Assignment preset").selectOption("habitat-report");
  await expect(page).toHaveURL(/assignment=habitat-report/);
  await expect(
    page.getByRole("link", { name: "/teacher?assignment=habitat-report" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Open Habitat: Explain report" }),
  ).toHaveAttribute("href", "/habitat/investigate#explain");
  await expect(
    page.getByRole("heading", {
      name: "Lake Illawarra adaptation report sheet",
    }),
  ).toBeVisible();
  await expect(page.getByText("3.2.11", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Reset teacher tools" }).click();
  await expect(page.getByRole("dialog")).toContainText("Reset teacher tools?");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);

  await page.getByRole("button", { name: "Reset all LifeLens data" }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "Delete all LifeLens browser data?",
  );
  await page.getByRole("button", { name: "Cancel" }).click();
  expect(pageErrors()).toEqual([]);
});

test("teacher route safely defaults malformed presets and keeps source provenance in its image fallback", async ({
  page,
}) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/teacher?preset=unknown");
  await expect(page.getByRole("alert")).toContainText("not recognised");
  await expect(page).toHaveURL(/\/teacher\?preset=onion-orient$/);

  await page.goto("/teacher?fixture=asset-error");
  await expect(page.getByRole("alert")).toContainText(
    "Specimen image unavailable",
  );
  await expect(page.getByText(/No decorative substitute/)).toBeVisible();
  await expect(page.getByText("Source record", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Onion Epidermis Cells W\.M\./ }),
  ).toHaveAttribute("href", /wikimedia\.org/);
  await expect(
    page.getByText(
      /Cell identity and visible-feature wording require teacher review/,
    ),
  ).toBeVisible();
  expect(pageErrors()).toEqual([]);
});

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`teacher presentation has no page-level horizontal loss at ${width}px`, async ({
    page,
  }) => {
    const pageErrors = failOnUnexpectedPageErrors(page);
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/teacher?preset=scale-practice");
    const dimensions = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(
      dimensions.clientWidth + 1,
    );
    await expect(
      page.getByRole("button", { name: "Reset presentation" }),
    ).toBeVisible();
    expect(pageErrors()).toEqual([]);
  });
}

test("teacher print keeps route briefings and selected teaching content but omits controls", async ({
  page,
}) => {
  const pageErrors = failOnUnexpectedPageErrors(page);
  await page.goto("/teacher?preset=scale-practice");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".teacher-controls")).toBeHidden();
  await expect(page.locator(".teacher-board-filter")).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Open a released student route" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Suggested answer" }),
  ).toBeVisible();
  expect(pageErrors()).toEqual([]);
});
