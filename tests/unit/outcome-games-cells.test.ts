import { describe, expect, it } from "vitest";
import { assessScaleOrder } from "@/src/science/cells/theory-scale-engine";
import { CELL_STRUCTURES } from "@/src/science/cells/compare-engine";
import { SPECIALISED_CELLS } from "@/src/science/cells/specialisation-engine";
import {
  CELL_COMPARISON_STRUCTURES,
  CELL_COMPARISON_SORT_TOKENS,
  CELL_PROCESS_DECISIONS,
  CELL_PROCESS_MODELS,
  CELLS_GAME_CODES,
  COMMON_CELL_STRUCTURES,
  INITIAL_SCALE_ORDER,
  SPECIALIST_FEATURE_OPTIONS,
  SPECIALIST_JOB_OPTIONS,
  featureLabel,
  isCellsGameCode,
  moveItem,
} from "@/src/games/cells/outcome-games";

describe("cells outcome mini-game models", () => {
  it("covers exactly the eight released cell outcomes with no deferred code", () => {
    expect(CELLS_GAME_CODES).toEqual([
      "3.2.1", "3.2.2", "3.2.3", "3.2.4", "3.2.6", "3.2.8", "3.2.9", "3.2.10",
    ]);
    expect(CELLS_GAME_CODES.every(isCellsGameCode)).toBe(true);
    expect(isCellsGameCode("3.1.7")).toBe(false);
  });

  it("starts the scale model unsolved and retains the released containment target", () => {
    expect(assessScaleOrder({ order: INITIAL_SCALE_ORDER }).ok).toBe(false);
    expect(assessScaleOrder({ order: ["organism", "tissue", "cell", "mitochondrion"] }).ok).toBe(true);
  });

  it("moves visual order cards without mutating the source or crossing an edge", () => {
    const source = ["a", "b", "c"] as const;
    expect(moveItem(source, 1, -1)).toEqual(["b", "a", "c"]);
    expect(source).toEqual(["a", "b", "c"]);
    expect(moveItem(source, 0, -1)).toBe(source);
  });

  it("derives docking and scan boards from the reviewed structure register", () => {
    expect(COMMON_CELL_STRUCTURES).toEqual(
      CELL_STRUCTURES.filter((item) => item.occurrence === "both"),
    );
    expect(CELL_COMPARISON_STRUCTURES).toEqual(CELL_STRUCTURES);
    expect(CELL_COMPARISON_SORT_TOKENS.filter((token) => token.zone === "unsupported")).toEqual([
      expect.objectContaining({ id: "ribosome-outside-register", label: "Ribosome" }),
    ]);
    expect(CELL_COMPARISON_SORT_TOKENS.filter((token) => token.zone === "shared")).toHaveLength(COMMON_CELL_STRUCTURES.length);
  });

  it("keeps the two process routes and all specialist cells inside released science data", () => {
    expect(CELL_PROCESS_MODELS.map((process) => process.id)).toEqual(["photosynthesis", "cellular-respiration"]);
    expect(CELL_PROCESS_MODELS.every((process) => process.inputs.length > 0 && process.outputs.length > 0)).toBe(true);
    expect(CELL_PROCESS_DECISIONS.map((process) => process.energy)).toEqual([
      "light to chemical stores", "food molecules to cell activities",
    ]);
    expect(CELL_PROCESS_DECISIONS.every((process) => process.inputOptions.some((option) => option === process.inputs) && process.outputOptions.some((option) => option === process.outputs) && process.energyOptions.some((option) => option === process.energy))).toBe(true);
    expect(SPECIALISED_CELLS).toHaveLength(6);
    expect(SPECIALIST_JOB_OPTIONS.map((job) => job.id)).toEqual(SPECIALISED_CELLS.map((cell) => cell.id));
    expect(SPECIALIST_FEATURE_OPTIONS.every((optionSet) => {
      const cell = SPECIALISED_CELLS.find((candidate) => candidate.id === optionSet.cellId)!;
      return optionSet.options.includes(cell.featureId);
    })).toBe(true);
    expect(featureLabel(SPECIALISED_CELLS[0]!.featureId)).toBe(SPECIALISED_CELLS[0]!.feature);
  });
});
