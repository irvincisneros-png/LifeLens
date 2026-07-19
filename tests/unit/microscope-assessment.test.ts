import { describe, expect, it } from "vitest";
import { microscopeSlides } from "@/src/data/microscope-assets";
import { validateCer, validateCheckAnswer } from "@/src/assessment/microscope-assessment";
import { createEvidenceRecord, outcomeStatus, validateDrawing, validateInvestigation, validateObservation } from "@/src/investigations/microscope-evidence";

describe("microscope assessment false positives", () => {
  it("accepts equivalent magnification notation and rejects malformed/wrong-unit/impossible responses", () => {
    for (const answer of ["400", "400×", "400 x", 400]) expect(validateCheckAnswer("magnification-40", answer).correct).toBe(true);
    for (const answer of ["", " ", "400 µm", "40", "50", "10+40=50", "Infinity", null]) {
      expect(validateCheckAnswer("magnification-40", answer).correct).toBe(false);
    }
    expect(validateCheckAnswer("magnification-40", "50").feedback).toMatch(/added/);
  });

  it("explains every resolution distractor", () => {
    expect(validateCheckAnswer("resolution-limit", "The image becomes larger without revealing new reliable detail").correct).toBe(true);
    expect(validateCheckAnswer("resolution-limit", "New organelles always become visible").feedback).toMatch(/cannot reveal organelles/);
    expect(validateCheckAnswer("resolution-limit", "The field of view becomes wider").feedback).toMatch(/narrower/);
  });

  it("requires a scientific CER and rejects named misconceptions", () => {
    expect(validateCer({ claim: "more magnification always shows more detail", evidence: "field of view", reasoning: "because objective" }).valid).toBe(false);
    expect(validateCer({
      claim: "Increasing objective power reduced the field of view without guaranteeing new detail.",
      evidence: "At 40× objective and 400× total magnification, the field of view was 180 µm.",
      reasoning: "This supports the claim because magnification enlarges the view while source resolution still limits detail.",
    }).valid).toBe(true);
  });
});

describe("microscope investigation and drawing evidence", () => {
  it("blocks empty and oversized observations", () => {
    expect(validateObservation("")).not.toHaveLength(0);
    expect(validateObservation("a".repeat(2001))).not.toHaveLength(0);
    expect(validateObservation("I observed repeated cell boundaries and recorded uncertainty.")).toHaveLength(0);
  });

  it("requires complete investigation, safety and model limitation fields", () => {
    const valid = {
      question: "How do visible cell forms differ across reviewed images?",
      aim: "Compare visible structures in four specimen groups.",
      hypothesis: "The reviewed images will show different cell arrangements.",
      independentVariable: "Selected specimen group",
      dependentVariable: "Visible features recorded",
      controlledVariables: "Objective, illumination and observation method",
      method: "Centre, focus and record the supported visible features for each slide.",
      safety: "Follow teacher instructions, carry a real microscope with two hands and begin at low power.",
      conclusion: "The reviewed images showed different outlines and arrangements.",
      limitation: "This virtual model uses source images with different resolution and mostly no calibration.",
    };
    expect(validateInvestigation(valid)).toHaveLength(0);
    expect(validateInvestigation({ ...valid, safety: "be safe", limitation: "none" }).length).toBeGreaterThan(0);
  });

  it("accepts visual or structured drawing evidence but only observable labels", () => {
    const slide = microscopeSlides[4];
    const base = {
      title: "Paramecium bursaria observation",
      slideId: slide.id,
      magnification: "40×",
      labels: ["Whole-cell forms"],
      annotation: "Several whole-cell forms are visible.",
      uncertainty: "No source scale bar is provided.",
      outlinePoints: [],
      structuredFeatures: ["Whole-cell forms"],
    };
    expect(validateDrawing(base, slide)).toHaveLength(0);
    expect(validateDrawing({ ...base, labels: ["mitochondria"] }, slide)).not.toHaveLength(0);
    expect(validateDrawing({ ...base, labels: [], structuredFeatures: [], title: "" }, slide).length).toBeGreaterThan(0);
  });

  it("never marks an outcome secure from one evidence point", () => {
    const observation = createEvidenceRecord({ outcome: "3.2.5", kind: "observation", response: { text: "Repeated cell boundaries were visible in the reviewed image." }, slideId: "one" });
    expect(outcomeStatus([observation], "3.2.5")).toBe("developing");
    const records = [
      observation,
      createEvidenceRecord({ outcome: "3.2.5", kind: "observation", response: { text: "Separate irregular cell outlines were visible in the reviewed image." }, slideId: "two" }),
      createEvidenceRecord({ outcome: "3.2.5", kind: "check", response: { questionId: "magnification-40", answer: "400×" } }),
      createEvidenceRecord({ outcome: "3.2.5", kind: "explanation", response: {
        claim: "Increasing objective power reduces the field of view without guaranteeing new detail.",
        evidence: "At 40× objective and 400× total magnification, the field of view was 180 µm.",
        reasoning: "This supports the claim because field of view narrows inversely while source resolution still limits captured detail.",
      } }),
      createEvidenceRecord({ outcome: "3.2.5", kind: "investigation", response: {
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
      } }),
    ];
    expect(outcomeStatus(records, "3.2.5")).toBe("secure");
  });
});
