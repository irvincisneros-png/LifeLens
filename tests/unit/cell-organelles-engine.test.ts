import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ORGANELLES,
  ORGANELLES_PROVENANCE_SHA256,
  assessFunctionMap,
  assessModelCorrection,
  createFunctionMapResponse,
  createModelCorrectionResponse,
} from "@/src/science/cells/organelles-engine";
import {
  createCellsEvidenceRecord,
  isValidCellsEvidenceRecord,
} from "@/src/science/cells/evidence-store";
describe("organelle function engine", () => {
  it("pins exact provenance bytes", () =>
    expect(
      createHash("sha256")
        .update(readFileSync("src/data/cell-organelles-provenance.json"))
        .digest("hex"),
    ).toBe(ORGANELLES_PROVENANCE_SHA256));
  it("requires every exact match", () => {
    const blank = Object.fromEntries(ORGANELLES.map((x) => [x.id, ""]));
    expect(assessFunctionMap({ matches: blank }).ok).toBe(false);
    const matches = Object.fromEntries(
      ORGANELLES.map((x) => [x.id, x.id]),
    ) as Parameters<typeof createFunctionMapResponse>[0];
    expect(assessFunctionMap(createFunctionMapResponse(matches)).ok).toBe(true);
  });
  it("rejects misconception polarity and worked support", () => {
    const good = {
      correction:
        "The selective cell membrane regulates movement. Cytoplasm is a region where many reactions occur. The nucleus contains DNA and gene information that helps regulate activities. Mitochondria are sites of respiration that transfer energy from food molecules. Chloroplasts use light in photosynthesis to build energy-rich substances.",
      limitation:
        "This introductory model is a summary of complex processes with many steps and does not prove microscope visibility.",
      supportUsed: "none" as const,
      workedExampleSeen: false,
    };
    expect(assessModelCorrection(good).ok).toBe(true);
    expect(
      assessModelCorrection({
        ...good,
        correction:
          "Mitochondria make energy. The nucleus is the brain. The membrane is impermeable. " +
          good.correction,
      }).ok,
    ).toBe(false);
    expect(
      assessModelCorrection({
        ...good,
        correction:
          "The selective cell membrane does not regulate movement. Cytoplasm is not a region where reactions occur. The nucleus has no DNA or gene information. Mitochondria are not sites of respiration and do not transfer energy from food molecules. Chloroplasts do not use light and photosynthesis does not happen there.",
      }).issues,
    ).toContain("contradiction");
    for (const falseClaim of [
      "No reactions occur in cytoplasm.",
      "The nucleus never contains DNA or gene information.",
      "Respiration never occurs in mitochondria and they transfer energy from food molecules.",
      "The nucleus contains neither DNA nor genes.",
      "Cytoplasm has zero reactions occurring.",
    ]) {
      expect(
        assessModelCorrection({
          ...good,
          correction: `${good.correction} ${falseClaim}`,
        }).issues,
      ).toContain("contradiction");
    }
    expect(
      assessModelCorrection({
        ...good,
        correction:
          "The selective cell membrane regulates movement. Cytoplasm is where reactions never occur. The nucleus contains DNA and gene information. Mitochondria carry out respiration and transfer energy from food molecules. Chloroplasts use light for photosynthesis.",
      }).issues,
    ).toContain("contradiction");
    expect(() =>
      createModelCorrectionResponse({ ...good, workedExampleSeen: true }),
    ).toThrow();
    expect(
      isValidCellsEvidenceRecord(
        createCellsEvidenceRecord(
          "model-correction",
          createModelCorrectionResponse(good),
        ),
      ),
    ).toBe(true);
  });
});
