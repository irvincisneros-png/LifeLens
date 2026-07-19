import { describe, expect, it } from "vitest";
import {
  MASTERY_QUESTION_BANK,
  gradeMasteryAnswer,
  validateMasteryBank,
} from "@/src/assessment/mastery-question-bank";

describe("fixed local-only Mastery Challenge bank", () => {
  it("has at least fifty unique, provenance-pinned deterministic templates across required representations", () => {
    expect(validateMasteryBank(MASTERY_QUESTION_BANK)).toEqual([]);
    expect(MASTERY_QUESTION_BANK.templates.length).toBeGreaterThanOrEqual(50);
    expect(
      new Set(MASTERY_QUESTION_BANK.templates.map((item) => item.id)).size,
    ).toBe(MASTERY_QUESTION_BANK.templates.length);
    expect(
      MASTERY_QUESTION_BANK.templates.some((item) => item.outcome === "3.1.7"),
    ).toBe(false);
    for (const item of MASTERY_QUESTION_BANK.templates) {
      expect(item.provenance.route).toMatch(/^\//);
      expect(item.help.worked.length).toBeGreaterThan(12);
      expect(item.scope.excluded).toMatch(/3\.1\.7/);
    }
  });

  it("pins a real semantic evidence artefact to every visual, data, variable and explanation representation", () => {
    const expectedVisualTypes = {
      "diagram-description": "diagram",
      "data-interpretation": "table",
      "variable-selection": "variables",
      "short-explanation": "explanation",
    } as const;
    for (const item of MASTERY_QUESTION_BANK.templates) {
      if (!(item.representation in expectedVisualTypes)) continue;
      expect(item.representationArtifact, item.id).toMatchObject({
        visualType:
          expectedVisualTypes[
            item.representation as keyof typeof expectedVisualTypes
          ],
      });
      expect(item.representationArtifact?.entries.length, item.id).toBeGreaterThanOrEqual(2);
      expect(item.representationArtifact?.summary.length, item.id).toBeGreaterThan(24);
    }
  });

  it("accepts only exact declared local answers and rejects partial, conflicting and reordered responses", () => {
    for (const item of MASTERY_QUESTION_BANK.templates) {
      const accepted = item.answerKind === "text" ? [item.correct[0]!] : item.correct;
      expect(gradeMasteryAnswer(item, accepted).correct, item.id).toBe(true);
      expect(
        gradeMasteryAnswer(item, [...item.correct, "invented extra"]).correct,
      ).toBe(false);
      expect(gradeMasteryAnswer(item, []).correct).toBe(false);
    }
    const ordered = MASTERY_QUESTION_BANK.templates.find(
      (item) => item.answerKind === "order",
    )!;
    expect(
      gradeMasteryAnswer(ordered, [...ordered.correct].reverse()).correct,
    ).toBe(false);
  });

  it("rejects tampered templates, deferred cultural content and a short bank", () => {
    const hostile = structuredClone(MASTERY_QUESTION_BANK) as unknown as {
      templates: Array<Record<string, unknown>>;
    };
    hostile.templates[0]!.outcome = "3.1.7";
    hostile.templates.length = 49;
    hostile.templates[1]!.provenance = { sourceId: 1 };
    hostile.templates[1]!.representationArtifact = { visualType: "table" };
    expect(validateMasteryBank(hostile).join(" ")).toMatch(
      /50|3\.1\.7|provenance|representation artifact/i,
    );
  });
});
