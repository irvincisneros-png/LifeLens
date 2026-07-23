import { describe, expect, it } from "vitest";
import {
  BUTTON_ASSORTMENT,
  BUTTON_SORT_CRITERIA,
  CANDY_ASSORTMENT,
  CANDY_SORT_ROUNDS,
  CLASSIFICATION_GAME_BENEFITS,
  CURATOR_HANDOVER_OPTIONS,
  FEATURE_DETECTIVE_ROUNDS,
  HABITAT_GAME_ROUNDS,
  HABITAT_ROUTE_MISSIONS,
  LIFE_SIGNAL_CASES,
  LIVING_SORT_ROUNDS,
  LIVING_SORT_SPECIMENS,
  MRS_GREN_STATIONS,
  STRUCTURAL_COMPARISON_MISSIONS,
  TAXONOMY_NAME_TOKENS,
  TAXONOMY_PATH_STEPS,
  TAXONOMY_RANK_BANK,
  TAXONOMY_RANKS,
  TAXONOMY_SPECIMENS,
  buttonCriteriaAreUseful,
  candySortChoiceIsCorrect,
  classificationBenefitsAreCorrect,
  curatorHandoverIsClear,
  curatorChoiceIsCorrect,
  featureDetectiveChoiceIsCorrect,
  habitatDecisionIsCorrect,
  habitatRouteChoiceIsCorrect,
  lifeSignalChoiceIsCorrect,
  lifeSignalEvidenceReady,
  livingSortChoiceIsCorrect,
  mrsGrenChoiceIsCorrect,
  nextTaxonomyRank,
  structuralComparisonChoiceIsCorrect,
  taxonomyNameTokenIsCorrect,
  taxonomyPathChoiceIsCorrect,
} from "@/src/games/living/outcome-games-living";
import { CURATED_MATRIX } from "@/src/science/classification/compare-engine";
import { PURPOSE_SPECIMENS } from "@/src/science/classification/purpose-engine";

describe("Living World outcome game logic", () => {
  it("builds seven MRS GREN stations from at least ten organism examples", () => {
    expect(MRS_GREN_STATIONS.map((station) => station.name)).toEqual([
      "Movement", "Respiration", "Sensitivity", "Growth", "Reproduction", "Excretion", "Nutrition",
    ]);
    expect(new Set(MRS_GREN_STATIONS.flatMap((station) => station.examples)).size).toBeGreaterThanOrEqual(10);
    for (const station of MRS_GREN_STATIONS) {
      expect(station.choices).toHaveLength(3);
      expect(mrsGrenChoiceIsCorrect(station.id, station.correctChoice)).toBe(true);
      expect(station.choices.filter((choice) => !mrsGrenChoiceIsCorrect(station.id, choice.id))).toHaveLength(2);
    }
  });

  it("uses released living-case classifications, including the sole boundary case", () => {
    expect(LIFE_SIGNAL_CASES).toHaveLength(4);
    for (const item of LIFE_SIGNAL_CASES) {
      expect(lifeSignalChoiceIsCorrect(item.id, item.classification)).toBe(true);
    }
    expect(LIFE_SIGNAL_CASES.filter((item) => item.boundary).map((item) => item.id)).toEqual(["virus"]);
  });

  it("requires the decisive visual evidence pattern for each 3.1.1 case", () => {
    expect(lifeSignalEvidenceReady("viable-dormant-seed", ["seed-cells", "seed-metabolism"])).toBe(true);
    expect(lifeSignalEvidenceReady("robot", ["robot-motion", "robot-control"])).toBe(false);
    expect(lifeSignalEvidenceReady("robot", ["robot-control", "robot-cells"])).toBe(true);
    expect(lifeSignalEvidenceReady("verified-deceased-leaf", ["leaf-provenance", "leaf-senescence"])).toBe(false);
    expect(lifeSignalEvidenceReady("verified-deceased-leaf", ["leaf-provenance", "leaf-senescence", "leaf-membrane-damage"])).toBe(true);
    expect(lifeSignalEvidenceReady("virus", ["virus-acellular", "virus-host"])).toBe(true);
  });

  it("changes a collection grouping only when the declared card criterion changes", () => {
    for (const specimen of PURPOSE_SPECIMENS) {
      expect(curatorChoiceIsCorrect(specimen.id, "card-records-wings", specimen.matches["card-records-wings"])).toBe(true);
      expect(curatorChoiceIsCorrect(specimen.id, "card-records-hair", specimen.matches["card-records-hair"])).toBe(true);
    }
    expect(curatorHandoverIsClear("shared-record")).toBe(true);
    expect(CURATOR_HANDOVER_OPTIONS.filter((choice) => curatorHandoverIsClear(choice.id))).toHaveLength(1);
  });

  it("builds 3.1.2 from candy, buttons and familiar living things without formal group knowledge", () => {
    expect(CANDY_ASSORTMENT).toHaveLength(12);
    expect(CANDY_SORT_ROUNDS.map((round) => round.id)).toEqual(["size", "colour", "shape", "taste"]);
    for (const round of CANDY_SORT_ROUNDS) {
      expect(round.itemIds).toHaveLength(6);
      for (const id of round.itemIds) {
        const candy = CANDY_ASSORTMENT.find((item) => item.id === id)!;
        expect(candySortChoiceIsCorrect(
          round.id,
          id,
          candy[round.id] as Parameters<typeof candySortChoiceIsCorrect>[2],
        )).toBe(true);
      }
      for (const group of round.groups) {
        expect(round.itemIds.some((id) => candySortChoiceIsCorrect(round.id, id, group.id))).toBe(true);
      }
    }

    expect(BUTTON_ASSORTMENT).toHaveLength(10);
    const usefulButtonRules = BUTTON_SORT_CRITERIA.filter((criterion) => criterion.useful).map((criterion) => criterion.id);
    expect(usefulButtonRules).toEqual(["colour", "size", "shape", "holes", "material"]);
    expect(buttonCriteriaAreUseful(["colour", "shape", "holes"])).toBe(true);
    expect(buttonCriteriaAreUseful(["colour", "shape", "owner"])).toBe(false);

    expect(LIVING_SORT_SPECIMENS).toHaveLength(12);
    expect(LIVING_SORT_ROUNDS.map((round) => round.id)).toEqual(["size", "shape", "habitat", "food"]);
    for (const round of LIVING_SORT_ROUNDS) {
      expect(round.items).toHaveLength(6);
      for (const item of round.items) {
        expect(item.fact.length).toBeGreaterThan(8);
        expect(livingSortChoiceIsCorrect(round.id, item.id, item.answer)).toBe(true);
      }
      for (const group of round.groups) {
        expect(round.items.some((item) => item.answer === group.id)).toBe(true);
      }
    }

    const correctBenefits = CLASSIFICATION_GAME_BENEFITS.filter((benefit) => benefit.correct).map((benefit) => benefit.id);
    expect(correctBenefits).toEqual(["order", "identify", "compare", "communicate"]);
    expect(classificationBenefitsAreCorrect(correctBenefits)).toBe(true);
    expect(classificationBenefitsAreCorrect([...correctBenefits, "fixed"])).toBe(false);
  });

  it("builds the exact seven-rank order", () => {
    const built: (typeof TAXONOMY_RANKS)[number][] = [];
    for (const rank of TAXONOMY_RANKS) {
      expect(nextTaxonomyRank(built)).toBe(rank);
      built.push(rank);
    }
    expect(nextTaxonomyRank(built)).toBeUndefined();
  });

  it("builds a sourced seven-gate taxonomy path and precise binomial forge", () => {
    expect(TAXONOMY_RANK_BANK).toHaveLength(7);
    expect(new Set(TAXONOMY_RANK_BANK)).toEqual(new Set(TAXONOMY_RANKS));
    expect(TAXONOMY_PATH_STEPS.map((step) => step.rank)).toEqual(TAXONOMY_RANKS);
    expect(TAXONOMY_SPECIMENS).toHaveLength(4);
    expect(new Set(TAXONOMY_SPECIMENS.map((item) => `${item.atlasColumn}:${item.atlasRow}`)).size).toBe(4);
    for (const step of TAXONOMY_PATH_STEPS) {
      expect(step.choices).toHaveLength(3);
      expect(step.choices.filter((choice) => taxonomyPathChoiceIsCorrect(step.rank, choice.value))).toHaveLength(1);
      expect(taxonomyPathChoiceIsCorrect(step.rank, step.correctValue)).toBe(true);
    }
    expect(TAXONOMY_PATH_STEPS.at(-1)?.correctValue).toBe("Macropus giganteus");
    expect(TAXONOMY_NAME_TOKENS.filter((token) => taxonomyNameTokenIsCorrect("genus", token.id))).toHaveLength(1);
    expect(TAXONOMY_NAME_TOKENS.filter((token) => taxonomyNameTokenIsCorrect("epithet", token.id))).toHaveLength(1);
    expect(taxonomyNameTokenIsCorrect("genus", "lowercase-genus")).toBe(false);
    expect(taxonomyNameTokenIsCorrect("epithet", "uppercase-epithet")).toBe(false);
  });

  it("keeps observation, inference, uncertainty and unknown distinct", () => {
    for (const round of FEATURE_DETECTIVE_ROUNDS) {
      expect(featureDetectiveChoiceIsCorrect(round.specimenId, round.featureId, CURATED_MATRIX[round.specimenId][round.featureId])).toBe(true);
    }
    expect(CURATED_MATRIX["eastern-brown-snake"]["visible-limbs"]).toBe("unknown/not visible");
  });

  it("requires two within-group links before a cautious between-group contrast", () => {
    expect(STRUCTURAL_COMPARISON_MISSIONS.map((mission) => mission.kind)).toEqual(["within", "within", "between"]);
    for (const mission of STRUCTURAL_COMPARISON_MISSIONS) {
      expect(structuralComparisonChoiceIsCorrect(mission, mission.correctFeature)).toBe(true);
    }
    expect(structuralComparisonChoiceIsCorrect(STRUCTURAL_COMPARISON_MISSIONS[2]!, "relatedness")).toBe(false);
  });

  it("allows only the released habitat evidence boundary", () => {
    expect(HABITAT_GAME_ROUNDS).toHaveLength(3);
    expect(habitatDecisionIsCorrect(0, "supported-mechanism")).toBe(true);
    expect(habitatDecisionIsCorrect(1, "context-only")).toBe(true);
    expect(habitatDecisionIsCorrect(2, "context-only")).toBe(true);
    expect(HABITAT_GAME_ROUNDS.every((round) => round.choices.some((choice) => choice.id === "teleology"))).toBe(true);
  });

  it("builds only source-supported feature routes and retains the habitat-only boundary", () => {
    expect(HABITAT_ROUTE_MISSIONS).toHaveLength(3);
    for (const mission of HABITAT_ROUTE_MISSIONS) {
      expect(habitatRouteChoiceIsCorrect(mission, mission.correctCondition, "condition")).toBe(true);
    }
    const routeMissions = HABITAT_ROUTE_MISSIONS.filter((mission) => mission.correctConsequence !== null);
    expect(routeMissions).toHaveLength(2);
    for (const mission of routeMissions) {
      expect(habitatRouteChoiceIsCorrect(mission, mission.correctConsequence!, "consequence")).toBe(true);
    }
    expect(HABITAT_ROUTE_MISSIONS[2]!.correctConsequence).toBeNull();
  });
});
