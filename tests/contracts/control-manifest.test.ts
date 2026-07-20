import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  exposedControls,
  stageFiveCellCompareInventoryFamilies,
  stageFiveCellProcessesInventoryFamilies,
  stageFiveCellSpecialisationInventoryFamilies,
  stageFiveCellOrganisationInventoryFamilies,
  stageFivePreparedSlidesInventoryFamilies,
  stageFiveDossierInventoryFamilies,
  stageFiveCellTheoryInventoryFamilies,
  stageFiveOrganellesInventoryFamilies,
  stageFourHabitatInventoryFamilies,
  stageFourLivingInventoryFamilies,
  stageFourTaxonomyInventoryFamilies,
  stageOneInventoryFamilies,
  stageSixExploreInventoryFamilies,
  stageSixPracticeInventoryFamilies,
  stageSixMasteryInventoryFamilies,
  stageSixTeacherBoardInventoryFamilies,
  stageSixGameInventoryFamilies,
  stageThreeCompareInventoryFamilies,
  stageThreeKeyInventoryFamilies,
  stageThreeProgressInventoryFamilies,
  stageThreePurposeInventoryFamilies,
  stageTwoDrawingInventoryFamilies,
  stageTwoMicroscopeInventoryFamilies,
  stageTwoTeacherInventoryFamilies,
} from "@/src/app/control-manifest";

describe("exposed control contract", () => {
  it("has unique runtime IDs and complete keyboard/effect/browser mappings", () => {
    expect(
      new Set(exposedControls.map((control) => control.controlId)).size,
    ).toBe(exposedControls.length);
    for (const control of exposedControls) {
      expect(control.accessibleName.trim()).not.toBe("");
      expect(control.effect.trim()).not.toBe("");
      expect(control.handler.trim()).not.toBe("");
      expect(control.keyboard.trim()).not.toBe("");
      expect(control.browserTest).toMatch(/\.spec\.ts:/);
      expect(control.nonVisualPath).toBe(true);
    }
  });

  it("points every declared browser-test reference at an executable local browser spec", () => {
    for (const control of exposedControls) {
      const [fileName, reference] = control.browserTest.split(":", 2);
      expect(fileName, `${control.controlId} has no browser spec filename`).toMatch(
        /^[a-z0-9-]+\.spec\.ts$/,
      );
      expect(reference?.trim(), `${control.controlId} has no browser test reference`).not.toBe("");
      const testPath = join(process.cwd(), "tests", "browser", fileName!);
      const source = readFileSync(testPath, "utf8");
      expect(source, `${control.controlId} points at a missing browser test`).toMatch(
        /\btest(?:\.(?:skip|fixme|only))?\s*\(/,
      );
    }
  });

  it("matches every released Stage 1–5 family in the authoritative inventory", () => {
    const inventory = readFileSync(
      join(process.cwd(), "CONTROL_INVENTORY.md"),
      "utf8",
    );
    const manifestFamilies = new Set(
      exposedControls.map((control) => control.familyId),
    );
    const expected = [
      ...stageOneInventoryFamilies,
      ...stageTwoMicroscopeInventoryFamilies,
      ...stageTwoDrawingInventoryFamilies,
      ...stageTwoTeacherInventoryFamilies,
      ...stageThreePurposeInventoryFamilies,
      ...stageThreeCompareInventoryFamilies,
      ...stageThreeKeyInventoryFamilies,
      ...stageThreeProgressInventoryFamilies,
      ...stageFourTaxonomyInventoryFamilies,
      ...stageFourLivingInventoryFamilies,
      ...stageFourHabitatInventoryFamilies,
      ...stageFiveCellTheoryInventoryFamilies,
      ...stageFiveCellCompareInventoryFamilies,
      ...stageFiveOrganellesInventoryFamilies,
      ...stageFiveCellProcessesInventoryFamilies,
      ...stageFiveCellSpecialisationInventoryFamilies,
      ...stageFiveCellOrganisationInventoryFamilies,
      ...stageFivePreparedSlidesInventoryFamilies,
      ...stageFiveDossierInventoryFamilies,
      ...stageSixPracticeInventoryFamilies,
      ...stageSixMasteryInventoryFamilies,
      ...stageSixExploreInventoryFamilies,
      ...stageSixTeacherBoardInventoryFamilies,
      ...stageSixGameInventoryFamilies,
    ];
    expect([...manifestFamilies].sort()).toEqual([...new Set(expected)].sort());
    for (const family of expected) {
      expect(inventory).toContain(`\`${family}\``);
    }
  });

  it("contains completed bounded classification, cells and anonymous progress controls without deferred domains", () => {
    const ids = exposedControls.map((control) => control.controlId).join(" ");
    expect(ids).toMatch(/MIC-/);
    expect(ids).toMatch(/MIC-DRAW/);
    expect(ids).toMatch(/MIC-TEACHER/);
    expect(ids).toMatch(/CLS-PURPOSE/);
    expect(ids).toMatch(/KEY-/);
    expect(ids).toMatch(/PROGRESS-FILTER/);
    expect(ids).toMatch(/TAXONOMY-/);
    expect(ids).toMatch(/LIVE-/);
    expect(ids).toMatch(/HAB-/);
    expect(ids).toMatch(/CELL-/);
    expect(ids).not.toMatch(/CULT-|TEACHER-GLOBAL/);
  });
});
