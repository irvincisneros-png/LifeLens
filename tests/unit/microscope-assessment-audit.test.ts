import { describe, expect, it } from "vitest";
import { microscopeQuestions, validateCer, validateCheckAnswer } from "@/src/assessment/microscope-assessment";

describe("microscope assessment strict-boundary audit", () => {
  it("rejects oversized numeric answers instead of treating an unbounded payload as a correct response", () => {
    const oversizedEquivalent = `400.${"0".repeat(2_001)}×`;
    expect(validateCheckAnswer("magnification-40", oversizedEquivalent)).toMatchObject({
      valid: false,
      correct: false,
    });
  });

  it("requires field-of-view and magnification evidence in the evidence field, not keyword padding elsewhere", () => {
    const result = validateCer({
      claim: "Magnification and field of view are words here, but this does not state a testable result.",
      evidence: "This deliberately contains enough filler characters but no recorded microscope-state evidence.",
      reasoning: "This supports the claim because field of view and objective are scientific words.",
    });
    expect(result.valid).toBe(false);
    expect(result.feedback.join(" ")).toMatch(/evidence/i);
  });

  it("declares a validated answer and per-distractor explanation in every released question record", () => {
    for (const question of microscopeQuestions) {
      const record = question as unknown as Record<string, unknown>;
      expect(record.answer).toBeDefined();
      expect(record.help).toMatchObject({ prompt: expect.any(String), hint: expect.any(String), worked: expect.any(String) });
      if (Array.isArray(record.options)) {
        for (const option of record.options) {
          expect(option).toMatchObject({ label: expect.any(String), feedback: expect.any(String) });
        }
      }
    }
  });
});
