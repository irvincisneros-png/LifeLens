import { describe, expect, it } from "vitest";
import {
  CELL_MODELS,
  MODEL_STRUCTURE_DETAILS,
  modelFor,
  modelIncludes,
} from "@/src/science/cells/model-explorer";

describe("bounded cell-model explorer data", () => {
  it("keeps source-scoped plant, animal, fungal and bacterial comparison boundaries", () => {
    expect(CELL_MODELS.map((model) => model.id)).toEqual([
      "plant",
      "animal",
      "fungal",
      "bacterial",
    ]);
    expect(modelIncludes("plant", "chloroplast")).toBe(true);
    expect(modelIncludes("animal", "chloroplast")).toBe(false);
    expect(modelIncludes("fungal", "chloroplast")).toBe(false);
    expect(modelIncludes("bacterial", "nucleus")).toBe(false);
    expect(modelIncludes("bacterial", "dna-region")).toBe(true);
    expect(modelFor("bacterial").note).toMatch(/no membrane-bound nucleus/i);
  });

  it("does not encode the prohibited mitochondria-make-energy shortcut", () => {
    expect(MODEL_STRUCTURE_DETAILS.mitochondria.function).toMatch(
      /respiration/i,
    );
    expect(MODEL_STRUCTURE_DETAILS.mitochondria.function).not.toMatch(
      /make energy/i,
    );
  });
});
