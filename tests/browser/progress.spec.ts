import { expect, test } from "@playwright/test";
import { exportProgressBundle } from "@/src/progress/evidence";
import {
  LIVING_CASES,
  createCaseSortEvidenceResponse,
  createCerEvidenceResponse,
} from "@/src/science/living/evidence-engine";
import { createLivingEvidenceRecord } from "@/src/science/living/evidence-store";
import { exposedControls } from "../../src/app/control-manifest";

test.use({ serviceWorkers: "block" });

test("progress control manifest matches runtime controls", async ({ page }) => {
  await page.goto("/progress");
  const expected = exposedControls
    .filter((entry) => entry.route === "/progress")
    .map((entry) => entry.controlId)
    .sort();
  const actual = await page
    .locator("main [data-control-id]")
    .evaluateAll((elements) =>
      elements
        .map((element) => element.getAttribute("data-control-id")!)
        .sort(),
    );
  expect(actual).toEqual(expected);
});

const legacyProgressV1 = JSON.stringify({
  schema: "lifelens.progress-evidence-export",
  version: 1,
  exportedAt: "2026-07-17T00:00:00.000Z",
  anonymous: true,
  bundles: {
    microscope: {
      schema: "lifelens.microscope-evidence-export",
      version: 1,
      exportedAt: "2026-07-17T00:00:00.000Z",
      anonymous: true,
      records: [],
    },
    classification: {
      schema: "lifelens.classification-evidence",
      version: 2,
      applicationVersion: "1.0.0-stage.3",
      updatedAt: "2026-07-17T00:00:00.000Z",
      records: [],
    },
  },
});

const livingSort = createLivingEvidenceRecord(
  "case-sort",
  createCaseSortEvidenceResponse(
    LIVING_CASES.map((item) => ({
      caseId: item.id,
      classification: item.classification,
    })),
  ),
  new Date("2026-07-17T01:00:00.000Z"),
);
const livingCer = createLivingEvidenceRecord(
  "cer",
  createCerEvidenceResponse({
    caseId: "live-coral-colony",
    classification: "living",
    claim: "This qualified live coral colony is living.",
    evidenceIds: ["coral-polyps", "coral-waste"],
    reasoning:
      "The living polyps are organised as animal cells, and waste removal shows coordinated life processes; therefore the observations together support the claim.",
    limitation:
      "One characteristic alone is not enough to decide whether something is living.",
    supportUsed: "none",
    workedExampleSeen: false,
  }),
  new Date("2026-07-17T01:01:00.000Z"),
);
const asLegacyV2 = (text: string) => {
  const value = JSON.parse(text);
  value.version = 2;
  delete value.bundles.cells;
  delete value.bundles.preparedSlides;
  delete value.bundles.dossier;
  return JSON.stringify(value);
};
const livingProgressV2Payload = asLegacyV2(
  exportProgressBundle(
    {
      microscope: [],
      classification: [],
      living: [livingSort, livingCer],
      cells: [],
    },
    new Date("2026-07-17T01:02:00.000Z"),
  ),
);
const emptyProgressV2 = asLegacyV2(
  exportProgressBundle(
    { microscope: [], classification: [], living: [], cells: [] },
    new Date("2026-07-17T01:03:00.000Z"),
  ),
);

const legacyPurpose = JSON.stringify([
  {
    id: "purpose-comparison-abcd1234",
    schema: "lifelens.classification-purpose-evidence",
    version: 1,
    outcome: "3.1.2",
    kind: "comparison",
    createdAt: "2026-07-17T00:00:00.000Z",
    response: {
      criterion: "card-records-wings",
      labels: {
        matches: "Records wings",
        doesNotMatch: "Does not record wings",
      },
      assignments: {
        kookaburra: "matches",
        "brown-snake": "does-not-match",
        "blue-tongue": "does-not-match",
        wombat: "does-not-match",
      },
      investigationChoice: "different-criteria",
    },
  },
]);

test("progress limits itself to released outcomes and supports keyboard detail/filter/reset controls", async ({
  page,
}) => {
  await page.goto("/progress");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Progress from released activities",
  );
  await expect(page.locator(".progress-card")).toHaveCount(18);
  await page.getByLabel("Show status").selectOption("secure");
  await expect(page.locator(".progress-card")).toHaveCount(0);
  await page.getByRole("button", { name: "Reset progress view" }).click();
  await expect(page.locator(".progress-card")).toHaveCount(18);
  const detail = page.getByText("How this status is decided").first();
  await detail.focus();
  await page.keyboard.press("Enter");
  await expect(detail.locator("..")).toHaveAttribute("open", "");
  await page.getByRole("button", { name: "Reset import preview" }).click();
  await expect(
    page.getByText(/Submitted evidence and progress view are unchanged/i),
  ).toBeVisible();
});

test("v2 migration and v5 six-family export, reload and replace round-trip living status", async ({
  page,
}) => {
  await page.goto("/progress");
  const input = page.getByLabel("Choose anonymous LifeLens evidence file");
  await input.setInputFiles({
    name: "anonymous-progress-v2.json",
    mimeType: "application/json",
    buffer: Buffer.from(livingProgressV2Payload),
  });
  const dialog = page.getByRole("dialog", {
    name: "Choose how to apply anonymous evidence",
  });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(
    "0 microscope, 0 classification, 2 living-things, 0 cells, 0 prepared-slide and 0 dossier records",
  );
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(page.getByText(/Merged anonymous evidence/i)).toHaveCount(0);

  await input.setInputFiles({
    name: "anonymous-progress-v2.json",
    mimeType: "application/json",
    buffer: Buffer.from(livingProgressV2Payload),
  });
  await dialog.getByRole("button", { name: "Confirm merge import" }).click();
  const living = page
    .locator(".progress-card")
    .filter({ hasText: "Evidence for living things" });
  await expect(living).toContainText("secure");
  await expect(living).toContainText("2 validated evidence records");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export anonymous progress" }).click();
  const download = await downloadPromise;
  const stream = await download.createReadStream();
  let exported = "";
  for await (const chunk of stream) exported += chunk.toString();
  expect(JSON.parse(exported)).toMatchObject({
    version: 5,
    bundles: {
      microscope: { records: [] },
      classification: { records: [] },
      living: {
        records: expect.arrayContaining([
          expect.objectContaining({ outcome: "3.1.1", kind: "case-sort" }),
          expect.objectContaining({ outcome: "3.1.1", kind: "cer" }),
        ]),
      },
      cells: { records: [] },
      preparedSlides: { records: [] },
      dossier: { records: [] },
    },
  });
  await page.reload();
  await expect(
    page
      .locator(".progress-card")
      .filter({ hasText: "Evidence for living things" }),
  ).toContainText("secure");
  await input.setInputFiles({
    name: "anonymous-progress-empty-v2.json",
    mimeType: "application/json",
    buffer: Buffer.from(emptyProgressV2),
  });
  await dialog.getByLabel(/Replace submitted LifeLens evidence/i).check();
  await expect(dialog).toContainText(
    "0 microscope, 0 classification, 0 living-things, 0 cells, 0 prepared-slide and 0 dossier records",
  );
  await dialog.getByRole("button", { name: "Confirm replace import" }).click();
  await expect(
    page
      .locator(".progress-card")
      .filter({ hasText: "Evidence for living things" }),
  ).toContainText("not attempted");
});

test("explicit v1 progress migration supplies an empty living family", async ({
  page,
}) => {
  await page.goto("/progress");
  const input = page.getByLabel("Choose anonymous LifeLens evidence file");
  await input.setInputFiles({
    name: "anonymous-progress-v1.json",
    mimeType: "application/json",
    buffer: Buffer.from(legacyProgressV1),
  });
  const dialog = page.getByRole("dialog", {
    name: "Choose how to apply anonymous evidence",
  });
  await expect(dialog).toContainText("0 validated living-things records found");
  await dialog.getByRole("button", { name: "Confirm merge import" }).click();
  await expect(page.locator(".progress-message")).toContainText(
    /complete progress-v1 bundle/i,
  );
  await expect(
    page
      .locator(".progress-card")
      .filter({ hasText: "Evidence for living things" }),
  ).toContainText("not attempted");
});

test("oversize imports and print/export failures remain honest", async ({
  page,
}) => {
  await page.goto("/progress");
  const input = page.getByLabel("Choose anonymous LifeLens evidence file");
  await input.setInputFiles({
    name: "too-large.json",
    mimeType: "application/json",
    buffer: Buffer.alloc(2 * 1024 * 1024 + 1),
  });
  await expect(
    page.getByText(/larger than the 2 MB safety limit/i),
  ).toBeVisible();
  await page.evaluate(() => {
    URL.createObjectURL = (() => {
      throw new Error("forced");
    }) as typeof URL.createObjectURL;
    window.print = (() => {
      throw new Error("forced");
    }) as typeof window.print;
  });
  await page.getByRole("button", { name: "Export anonymous progress" }).click();
  await expect(page.getByText(/Export could not start/i)).toBeVisible();
  await page.getByRole("button", { name: "Print progress summary" }).click();
  await expect(page.getByText(/Print did not open/i)).toBeVisible();
});

test("legacy purpose evidence migrates before aggregation and failed deletion keeps evidence honest", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(
    (legacy) =>
      localStorage.setItem(
        "lifelens:v1:classification-purpose-evidence",
        legacy,
      ),
    legacyPurpose,
  );
  await page.goto("/progress");
  const purpose = page
    .locator(".progress-card")
    .filter({ hasText: "Why classification?" });
  await expect(purpose).toContainText("developing");
  await expect(purpose).toContainText("1 validated evidence record");
  await expect
    .poll(() =>
      page.evaluate(() =>
        localStorage.getItem("lifelens:v2:classification-evidence"),
      ),
    )
    .not.toBeNull();
  await page.evaluate(() => {
    Storage.prototype.removeItem = () => {
      throw new Error("forced deletion failure");
    };
  });
  await page
    .getByRole("button", { name: "Delete submitted LifeLens evidence" })
    .click();
  await expect(
    page.getByRole("button", { name: "Keep evidence" }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Delete evidence now" }).click();
  await expect(
    page.getByText(/Evidence was not changed safely.*Reload and export/i),
  ).toBeVisible();
  await expect(purpose).toContainText("1 validated evidence record");
});

test("memory fallback accepts a validated import without claiming persistent storage", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      configurable: true,
      get: () => {
        throw new Error("local unavailable");
      },
    });
    Object.defineProperty(window, "sessionStorage", {
      configurable: true,
      get: () => {
        throw new Error("session unavailable");
      },
    });
  });
  await page.goto("/progress");
  await expect(page.getByText(/Browser storage is unavailable/i)).toBeVisible();
  const input = page.getByLabel("Choose anonymous LifeLens evidence file");
  await input.setInputFiles({
    name: "anonymous-progress.json",
    mimeType: "application/json",
    buffer: Buffer.from(emptyProgressV2),
  });
  await page
    .getByRole("dialog", { name: "Choose how to apply anonymous evidence" })
    .getByRole("button", { name: "Confirm merge import" })
    .click();
  await expect(page.locator(".progress-message")).toContainText(
    /Evidence is retained only while this tab stays open/i,
  );
  expect(errors).toEqual([]);
});
