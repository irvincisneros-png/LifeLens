import { describe, expect, it } from "vitest";
import {
  FEATURE_DETECTIVE_ROUNDS,
  HABITAT_GAME_ROUNDS,
  LIFE_SIGNAL_CASES,
  TAXONOMY_RANKS,
  curatorChoiceIsCorrect,
  featureDetectiveChoiceIsCorrect,
  habitatDecisionIsCorrect,
  lifeSignalChoiceIsCorrect,
  nextTaxonomyRank,
} from "@/src/games/living/outcome-games-living";
import { CURATED_MATRIX } from "@/src/science/classification/compare-engine";
import { PURPOSE_SPECIMENS } from "@/src/science/classification/purpose-engine";

describe("Living World outcome game logic", () => {
  it("uses released living-case classifications, including the sole boundary case", () => {
    expect(LIFE_SIGNAL_CASES).toHaveLength(4);
    for (const item of LIFE_SIGNAL_CASES) {
      expect(lifeSignalChoiceIsCorrect(item.id, item.classification)).toBe(true);
    }
    expect(LIFE_SIGNAL_CASES.filter((item) => item.boundary).map((item) => item.id)).toEqual(["virus"]);
  });

  it("changes a collection grouping only when the declared card criterion changes", () => {
    for (const specimen of PURPOSE_SPECIMENS) {
      expect(curatorChoiceIsCorrect(specimen.id, "card-records-wings", specimen.matches["card-records-wings"])).toBe(true);
      expect(curatorChoiceIsCorrect(specimen.id, "card-records-hair", specimen.matches["card-records-hair"])).toBe(true);
    }
  });

  it("builds the exact seven-rank order", () => {
    const built: (typeof TAXONOMY_RANKS)[number][] = [];
    for (const rank of TAXONOMY_RANKS) {
      expect(nextTaxonomyRank(built)).toBe(rank);
      built.push(rank);
    }
    expect(nextTaxonomyRank(built)).toBeUndefined();
  });

  it("keeps observation, inference, uncertainty and unknown distinct", () => {
    for (const round of FEATURE_DETECTIVE_ROUNDS) {
      expect(featureDetectiveChoiceIsCorrect(round.specimenId, round.featureId, CURATED_MATRIX[round.specimenId][round.featureId])).toBe(true);
    }
    expect(CURATED_MATRIX["eastern-brown-snake"]["visible-limbs"]).toBe("unknown/not visible");
  });

  it("allows only the released habitat evidence boundary", () => {
    expect(HABITAT_GAME_ROUNDS).toHaveLength(3);
    expect(habitatDecisionIsCorrect(0, "supported-mechanism")).toBe(true);
    expect(habitatDecisionIsCorrect(1, "context-only")).toBe(true);
    expect(habitatDecisionIsCorrect(2, "context-only")).toBe(true);
    expect(HABITAT_GAME_ROUNDS.every((round) => round.choices.some((choice) => choice.id === "teleology"))).toBe(true);
  });
});
