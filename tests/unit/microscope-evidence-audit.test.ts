import { describe, expect, it } from "vitest";
import { microscopeSlides } from "@/src/data/microscope-assets";
import {
  createEvidenceRecord,
  outcomeStatus,
  validateDrawing,
  validateInvestigation,
  validateObservation,
} from "@/src/investigations/microscope-evidence";

const completeInvestigation = {
  question: "How do observed cell forms differ between selected reviewed slides?",
  aim: "Compare visible structures across several reviewed specimen slides.",
  hypothesis: "Selected slides will show different visible cell arrangements.",
  independentVariable: "Selected reviewed specimen group",
  dependentVariable: "Visible feature observations recorded",
  controlledVariables: "Objective, illumination, focus method and observation table.",
  method: "Centre each specimen, focus it and record only reviewed visible features.",
  safety: "Follow teacher instructions, use two hands and start a real microscope at low power.",
  conclusion: "The observed specimens had different outlines and visible arrangements.",
  limitation: "This source-image model has resolution limits and does not replace a real microscope.",
} as const;

describe("microscope evidence strict-boundary audit", () => {
  it("returns actionable validation feedback for malformed imported observation/investigation values", () => {
    expect(() => validateObservation(null as never)).not.toThrow();
    expect(validateObservation(null as never)).not.toHaveLength(0);

    const incomplete = { ...completeInvestigation, method: null } as unknown as typeof completeInvestigation;
    expect(() => validateInvestigation(incomplete)).not.toThrow();
    expect(validateInvestigation(incomplete)).not.toHaveLength(0);
  });

  it("uses Unicode character count rather than UTF-16 code units for the 2,000-character observation limit", () => {
    expect(validateObservation("🔬".repeat(2000))).toHaveLength(0);
    expect(validateObservation("🔬".repeat(2001))).not.toHaveLength(0);
  });

  it("applies observable-only rules and finite drawing coordinates to the structured non-visual alternative", () => {
    const slide = microscopeSlides[4];
    const allowedLabel = slide.visibleFeatures.find((feature) => feature.evidence === "observed")?.label;
    expect(allowedLabel).toBeTruthy();
    const drawing = {
      title: "Reviewed single-celled specimen drawing",
      slideId: slide.id,
      magnification: "40×",
      labels: [allowedLabel ?? ""],
      annotation: "A supported whole-cell form is visible in the reviewed source.",
      uncertainty: "This source has a stated resolution and calibration limitation.",
      outlinePoints: [],
      structuredFeatures: ["mitochondria"],
    };
    expect(validateDrawing(drawing, slide)).not.toHaveLength(0);

    expect(validateDrawing({
      ...drawing,
      structuredFeatures: [allowedLabel ?? ""],
      outlinePoints: [{ x: Number.NaN, y: Infinity }, { x: -1, y: 2 }, { x: 0, y: 0 }, { x: 1, y: 1 }],
    }, slide)).not.toHaveLength(0);
  });

  it("does not let invented empty responses become secure evidence", () => {
    const records = [
      createEvidenceRecord({ outcome: "3.2.5", kind: "observation", response: {}, slideId: "plant" }),
      createEvidenceRecord({ outcome: "3.2.5", kind: "observation", response: {}, slideId: "animal" }),
      createEvidenceRecord({ outcome: "3.2.5", kind: "check", response: {} }),
      createEvidenceRecord({ outcome: "3.2.5", kind: "explanation", response: {} }),
      createEvidenceRecord({ outcome: "3.2.5", kind: "investigation", response: {} }),
    ];
    expect(outcomeStatus(records, "3.2.5")).toBe("developing");
  });
});
