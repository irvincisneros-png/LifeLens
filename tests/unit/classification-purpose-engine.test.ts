import { describe, expect, it } from "vitest";
import {
  CLASSIFICATION_BENEFITS,
  validateBenefits,
  validateConnection,
  validateInvestigation,
  validateProvisionalGrouping,
  validatePurposeExplanation,
  isPurposeEvidenceRecord,
  purposeEvidenceFingerprint,
} from "@/src/science/classification/purpose-engine";

const validAssignments = {
  kookaburra: "matches",
  "brown-snake": "does-not-match",
  "blue-tongue": "does-not-match",
  wombat: "does-not-match",
} as const;

const validExplanation = {
  claim: "shared-system" as const,
  evidence: "The curator changed the criterion, so the collection formed different groups.",
  reasoning: "Shared criteria and names organise records, identify organisms and communicate findings between teams.",
};

describe("classification purpose engine", () => {
  it("sorts only from explicit card-record evidence and never treats omitted organism features as absence", () => {
    expect(validateProvisionalGrouping("card-records-wings", validAssignments, { matches: "records wings", doesNotMatch: "does not record wings" })).toMatchObject({ valid: true });
    const incomplete = validateProvisionalGrouping("card-records-wings", { kookaburra: "matches" }, { matches: "records wings", doesNotMatch: "other" });
    expect(incomplete.valid).toBe(false);
    expect(incomplete.feedback.join(" ")).toMatch(/Place Eastern brown snake/i);
  });

  it("rejects ambiguous or markup group labels and mismatched observations", () => {
    expect(validateProvisionalGrouping("card-records-wings", validAssignments, { matches: "<b>wings</b>", doesNotMatch: "other" }).valid).toBe(false);
    expect(validateProvisionalGrouping("card-records-wings", validAssignments, { matches: "group one", doesNotMatch: "group two" }).valid).toBe(false);
    expect(validateProvisionalGrouping("card-records-wings", validAssignments, { matches: "does not record wings", doesNotMatch: "records wings" }).valid).toBe(false);
    expect(validateProvisionalGrouping("card-records-wings", { ...validAssignments, wombat: "matches" }, { matches: "records wings", doesNotMatch: "other" }).valid).toBe(false);
  });

  it("requires a complete, exact purpose check and explains the curator comparison", () => {
    expect(validateBenefits(CLASSIFICATION_BENEFITS).valid).toBe(true);
    expect(validateBenefits(["organise", "identify", "compare"]).valid).toBe(false);
    expect(validateBenefits(["organise", "organise"] as never).valid).toBe(false);
    expect(validateInvestigation("different-criteria").valid).toBe(true);
    expect(validateInvestigation("one-is-wrong").valid).toBe(false);
    expect(validateConnection("shared-labels").valid).toBe(true);
    expect(validateConnection("colour-order").valid).toBe(false);
  });

  it("accepts an independently reasoned explanation and rejects known false positives", () => {
    expect(validatePurposeExplanation(validExplanation).valid).toBe(true);
    const falsePositives = [
      { claim: "", evidence: "", reasoning: "" },
      { claim: "shared-system", evidence: "<p>criterion group</p>", reasoning: "organise identify communicate" },
      { claim: "shared-system", evidence: "The criterion changed a group.", reasoning: "Classification puts things in groups." },
      { claim: "shared-system", evidence: "The criterion changed a group.", reasoning: "It helps us organise records." },
      { claim: "shared-system", evidence: "The criterion does not change a group, and groups are unrelated.", reasoning: "Classification cannot organise, identify or communicate anything at all." },
      { claim: "fixed-boxes", evidence: validExplanation.evidence, reasoning: validExplanation.reasoning },
    ] as const;
    for (const response of falsePositives) expect(validatePurposeExplanation(response).valid).toBe(false);
  });

  it("strictly validates kind-specific stored records and canonicalises harmless duplicate variants", () => {
    const comparison = {
      id: "purpose-comparison-12345678",
      schema: "lifelens.classification-purpose-evidence" as const,
      version: 1 as const,
      outcome: "3.1.2" as const,
      kind: "comparison" as const,
      createdAt: "2026-07-17T00:00:00.000Z",
      response: { criterion: "card-records-wings" as const, labels: { matches: "Records wings", doesNotMatch: "Does not record wings" }, assignments: validAssignments, investigationChoice: "different-criteria" as const },
    };
    expect(isPurposeEvidenceRecord(comparison)).toBe(true);
    expect(isPurposeEvidenceRecord({ ...comparison, response: { ...comparison.response, bonus: true } })).toBe(false);
    expect(isPurposeEvidenceRecord({ ...comparison, kind: "explanation" })).toBe(false);
    const sameMeaning = { ...comparison.response, labels: { matches: "  records   WINGS ", doesNotMatch: "does NOT record wings" } };
    expect(purposeEvidenceFingerprint("comparison", comparison.response)).toBe(purposeEvidenceFingerprint("comparison", sameMeaning));
  });
});
