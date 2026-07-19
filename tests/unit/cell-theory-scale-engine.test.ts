import { describe, expect, it } from "vitest";
import { CELL_SCALE_IDS, assessScaleOrder, assessTheoryExplanation, createScaleOrderResponse, createTheoryExplanationResponse, isScaleOrderResponse, isTheoryExplanationResponse } from "@/src/science/cells/theory-scale-engine";

const valid = {
  statements: {
    "organisms-made-of-cells": "Living organisms are made from one or more cells, including both single-celled and multicellular organisms.",
    "cell-basic-unit": "Cells are the basic units of structure and function because living processes happen in cells that form the organism.",
    "cells-from-cells": "New cells form when pre-existing cells divide, so cells do not appear spontaneously from non-living material.",
  },
  limitation: "This simplified scale model is not a measurement and different types of cells can have very different sizes.",
  supportUsed: "none" as const,
  workedExampleSeen: false,
};

describe("cell theory and scale engine", () => {
  it("accepts only the declared containment order", () => {
    expect(assessScaleOrder({ order: CELL_SCALE_IDS }).ok).toBe(true);
    expect(isScaleOrderResponse(createScaleOrderResponse(CELL_SCALE_IDS))).toBe(true);
    expect(assessScaleOrder({ order: ["organism", "cell", "tissue", "mitochondrion"] })).toMatchObject({ ok: false, issues: ["structure"] });
  });
  it("requires all three statements in independent, misconception-resistant language and a limit", () => {
    expect(assessTheoryExplanation(valid)).toEqual({ ok: true, valid: true, issues: [], messages: [] });
    expect(isTheoryExplanationResponse(createTheoryExplanationResponse(valid))).toBe(true);
    expect(assessTheoryExplanation({ ...valid, statements: { ...valid.statements, "organisms-made-of-cells": "Every living organism is only one cell and is therefore alive forever with no exceptions." } })).toMatchObject({ ok: false, issues: expect.arrayContaining(["organisms-made-of-cells-meaning"]) });
    expect(assessTheoryExplanation({ ...valid, statements: { ...valid.statements, "cells-from-cells": "Cells appear spontaneously from nothing after enough time, so pre-existing cells are not important." } })).toMatchObject({ ok: false, issues: expect.arrayContaining(["cells-from-cells-meaning"]) });
    expect(assessTheoryExplanation({ ...valid, statements: { ...valid.statements, "cells-from-cells": "New cells have nothing to do with divided cells, although both phrases are included in this long response." } })).toMatchObject({ ok: false, issues: expect.arrayContaining(["cells-from-cells-meaning"]) });
    expect(assessTheoryExplanation({ ...valid, limitation: "This scale model provides an exact perfect measurement for every cell and organism shown." })).toMatchObject({ ok: false, issues: expect.arrayContaining(["limitation"]) });
    expect(assessTheoryExplanation({ ...valid, workedExampleSeen: true })).toMatchObject({ ok: false, issues: expect.arrayContaining(["worked-example"]) });
  });
  it("rejects forged structures without throwing", () => {
    expect(() => isTheoryExplanationResponse({ ...createTheoryExplanationResponse(valid), passed: true })).not.toThrow();
    expect(isTheoryExplanationResponse({ ...createTheoryExplanationResponse(valid), passed: true })).toBe(false);
  });
});
