import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CELL_PROCESSES_PROVENANCE_SHA256, assessProcessCorrection, assessProcessMap, createProcessCorrectionResponse, createProcessMapResponse, emptyProcessMap } from "@/src/science/cells/processes-engine";
import { createCellsEvidenceRecord, isValidCellsEvidenceRecord } from "@/src/science/cells/evidence-store";

const good = {
  explanation: "Photosynthesis occurs in chloroplasts: carbon dioxide and water are rearranged into glucose and oxygen, while light energy is transferred into chemical energy stored in energy-rich substances. Cellular respiration occurs in mitochondria: glucose and oxygen are rearranged into carbon dioxide and water, while chemical energy from food molecules is transferred for cell activities. Plant cells carry out both photosynthesis and respiration. Animal cells respire but do not photosynthesise. Mitochondria do not make energy, and plants do not get food from soil.",
  limitation: "This simplified conceptual overview omits the many biochemical reaction steps and is not physically to scale.",
  supportUsed: "none" as const,
  workedExampleSeen: false,
};

describe("cell-process engine", () => {
  it("pins the exact provenance bytes", () => expect(createHash("sha256").update(readFileSync("src/data/cell-processes-provenance.json")).digest("hex")).toBe(CELL_PROCESSES_PROVENANCE_SHA256));
  it("requires the complete deterministic mapping", () => {
    expect(assessProcessMap({ mapping: emptyProcessMap() }).ok).toBe(false);
    const mapping = {
      photosynthesis: { location: "chloroplasts", matterInputs: "carbon dioxide + water", matterOutputs: "glucose + oxygen", energyTransfer: "light to chemical stores", plant: "yes", animal: "no" },
      "cellular-respiration": { location: "mitochondria", matterInputs: "glucose + oxygen", matterOutputs: "carbon dioxide + water", energyTransfer: "food molecules to cell activities", plant: "yes", animal: "yes" },
    } as const;
    expect(assessProcessMap({ mapping }).ok).toBe(true);
    expect(isValidCellsEvidenceRecord(createCellsEvidenceRecord("process-map", createProcessMapResponse(mapping)))).toBe(true);
    expect(assessProcessMap({ mapping: { ...mapping, photosynthesis: { ...mapping.photosynthesis, energyTransfer: "energy is created" } } }).issues).toContain("photosynthesis:energyTransfer");
  });
  it("accepts explicit misconception corrections without polarity false positives", () => {
    expect(assessProcessCorrection(good).ok).toBe(true);
    expect(isValidCellsEvidenceRecord(createCellsEvidenceRecord("process-correction", createProcessCorrectionResponse(good)))).toBe(true);
  });
  it("rejects positive misconceptions, missing plant respiration and worked support", () => {
    expect(assessProcessCorrection({ ...good, explanation: good.explanation.replace("Mitochondria do not make energy", "Mitochondria make energy") }).issues).toContain("misconception");
    expect(assessProcessCorrection({ ...good, explanation: good.explanation.replace("Plant cells carry out both photosynthesis and respiration.", "Plant cells photosynthesise.") }).issues).toContain("plants-both");
    expect(() => createProcessCorrectionResponse({ ...good, workedExampleSeen: true })).toThrow();
  });
  it("rejects reversed matter direction and misconception synonyms", () => {
    const reversedPhotosynthesis = good.explanation.replace("carbon dioxide and water are rearranged into glucose and oxygen", "glucose and oxygen are rearranged into carbon dioxide and water");
    const reversedRespiration = good.explanation.replace("glucose and oxygen are rearranged into carbon dioxide and water", "carbon dioxide and water are rearranged into glucose and oxygen");
    expect(assessProcessCorrection({ ...good, explanation: reversedPhotosynthesis }).issues).toContain("photosynthesis");
    expect(assessProcessCorrection({ ...good, explanation: reversedRespiration }).issues).toContain("respiration");
    expect(assessProcessCorrection({ ...good, explanation: good.explanation.replace("Mitochondria do not make energy", "Mitochondria generate energy") }).issues).toContain("misconception");
    expect(assessProcessCorrection({ ...good, explanation: good.explanation.replace("plants do not get food from soil", "soil supplies food to plants") }).issues).toContain("misconception");
  });
  it("accepts accurate process ideas distributed across adjacent sentences", () => {
    const explanation = "Photosynthesis occurs in chloroplasts. It uses carbon dioxide and water to make glucose and oxygen. Light energy is transferred to chemical stores. Cellular respiration occurs in mitochondria. It uses glucose and oxygen to produce carbon dioxide and water. Energy from food molecules is transferred for cell activities. Plants photosynthesise. They also respire. Animals respire. They do not photosynthesise. Mitochondria do not make energy. Plants do not get food from soil.";
    expect(assessProcessCorrection({ ...good, explanation }).ok).toBe(true);
  });
  it("rejects negated process direction claims", () => {
    const negatedPhotosynthesis = good.explanation.replace("carbon dioxide and water are rearranged into glucose and oxygen", "carbon dioxide and water are not rearranged into glucose and oxygen");
    const negatedRespiration = good.explanation.replace("glucose and oxygen are rearranged into carbon dioxide and water", "glucose and oxygen are never rearranged into carbon dioxide and water");
    expect(assessProcessCorrection({ ...good, explanation: negatedPhotosynthesis }).issues).toContain("photosynthesis");
    expect(assessProcessCorrection({ ...good, explanation: negatedRespiration }).issues).toContain("respiration");
    expect(assessProcessCorrection({ ...good, explanation: good.explanation.replace("are rearranged into glucose and oxygen", "fail to form glucose and oxygen") }).issues).toContain("photosynthesis");
    expect(assessProcessCorrection({ ...good, explanation: good.explanation.replace("light energy is transferred", "light energy fails to transfer") }).issues).toContain("photosynthesis");
  });
  it("accepts common accurate reaction-direction wording", () => {
    const converted = good.explanation.replace("carbon dioxide and water are rearranged into glucose and oxygen", "carbon dioxide and water are converted to glucose and oxygen");
    const yielding = converted.replace("glucose and oxygen are rearranged into carbon dioxide and water", "glucose reacts with oxygen, yielding carbon dioxide and water");
    expect(assessProcessCorrection({ ...good, explanation: yielding }).ok).toBe(true);
  });
  it("rejects unknown fields and tampered evidence", () => {
    expect(assessProcessCorrection({ ...good, extra: true }).ok).toBe(false);
    const response = createProcessCorrectionResponse(good);
    expect(isValidCellsEvidenceRecord({ ...createCellsEvidenceRecord("process-correction", response), response: { ...response, provenanceSha256: "tampered" } })).toBe(false);
  });
});
