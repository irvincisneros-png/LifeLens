import { describe, expect, it } from "vitest";
import { validateCheckAnswer } from "@/src/assessment/microscope-assessment";
import { assessTheoryExplanation } from "@/src/science/cells/theory-scale-engine";
import { assessComparisonExplanation } from "@/src/science/cells/compare-engine";
import { assessModelCorrection } from "@/src/science/cells/organelles-engine";
import { assessProcessCorrection } from "@/src/science/cells/processes-engine";
import { assessSpecialisationExplanation } from "@/src/science/cells/specialisation-engine";
import { assessReport } from "@/src/science/habitat/illawarra-engine";

const support = { supportUsed: "none" as const, workedExampleSeen: false };

describe("attempt-gate validator contract", () => {
  it("rejects empty, whitespace-only and markup submissions, while retaining complete wrong attempts", () => {
    expect(validateCheckAnswer("magnification-40", "").valid).toBe(false);
    expect(validateCheckAnswer("magnification-40", "not a number").valid).toBe(false);
    expect(validateCheckAnswer("magnification-40", "50")).toMatchObject({ valid: true, correct: false });

    const theory = { statements: { "organisms-made-of-cells": "incorrect but complete", "cell-basic-unit": "incorrect but complete", "cells-from-cells": "incorrect but complete" }, limitation: "incorrect but complete", ...support };
    expect(assessTheoryExplanation({ ...theory, limitation: "   " }).valid).toBe(false);
    expect(assessTheoryExplanation({ ...theory, limitation: "<b>wrong</b>" }).valid).toBe(false);
    expect(assessTheoryExplanation(theory)).toMatchObject({ ok: false, valid: true });

    const comparison = { explanation: "incorrect but complete", limitation: "incorrect but complete", ...support };
    expect(assessComparisonExplanation({ ...comparison, explanation: " " }).valid).toBe(false);
    expect(assessComparisonExplanation({ ...comparison, explanation: "**wrong**" }).valid).toBe(false);
    expect(assessComparisonExplanation(comparison)).toMatchObject({ ok: false, valid: true });

    const organelles = { correction: "incorrect but complete", limitation: "incorrect but complete", ...support };
    expect(assessModelCorrection({ ...organelles, correction: "" }).valid).toBe(false);
    expect(assessModelCorrection({ ...organelles, correction: "[wrong](https://example.test)" }).valid).toBe(false);
    expect(assessModelCorrection(organelles)).toMatchObject({ ok: false, valid: true });

    const processes = { explanation: "incorrect but complete", limitation: "incorrect but complete", ...support };
    expect(assessProcessCorrection({ ...processes, limitation: "\t" }).valid).toBe(false);
    expect(assessProcessCorrection({ ...processes, limitation: "<i>wrong</i>" }).valid).toBe(false);
    expect(assessProcessCorrection(processes)).toMatchObject({ ok: false, valid: true });

    const specialisation = { caseId: "root-hair-cell", explanation: "incorrect but complete", divisionOfLabour: "incorrect but complete", limitation: "incorrect but complete", ...support } as const;
    expect(assessSpecialisationExplanation({ ...specialisation, divisionOfLabour: " " }).valid).toBe(false);
    expect(assessSpecialisationExplanation({ ...specialisation, limitation: "<em>wrong</em>" }).valid).toBe(false);
    expect(assessSpecialisationExplanation(specialisation)).toMatchObject({ ok: false, valid: true });

    const report = { site: "hooka-point-mullet-creek", observationId: "mangrove-roots", factorId: "soft-sediment", claim: "incorrect but complete", reasoning: "incorrect but complete", limitation: "incorrect but complete", ...support } as const;
    expect(assessReport({ ...report, claim: " " }).valid).toBe(false);
    expect(assessReport({ ...report, reasoning: "<span>wrong</span>" }).valid).toBe(false);
    expect(assessReport(report)).toMatchObject({ ok: false, valid: true });
  });
});
