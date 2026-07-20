import { describe, expect, it } from "vitest";
import {
  adjustFocus,
  centreSpecimen,
  changeObjective,
  initialMicroscopeState,
} from "@/src/science/microscope/engine";
import {
  DOSSIER_GAME_NODES,
  MICROSCOPE_COMPARISON_PATTERNS,
  checkPassport,
  comparisonBridgeReady,
  comparisonPlacementAllowed,
  dossierLinkAllowed,
  dossierWebComplete,
  microscopeMissionSlides,
  sketchSprintComplete,
  slideRelayComplete,
} from "@/src/games/microscopy/game-engine";

describe("microscopy outcome game rules", () => {
  it("uses one authentic released source for every required 3.2.5 cell group", () => {
    expect(microscopeMissionSlides.map((slide) => slide.specimenGroup)).toEqual([
      "plant",
      "animal",
      "fungal",
      "bacterial",
    ]);
    expect(microscopeMissionSlides.every((slide) => slide.role === "authentic micrograph")).toBe(true);
  });

  it("collects a microscope passport only after centring, focusing, useful magnification and supported inspection", () => {
    const slide = microscopeMissionSlides[0]!;
    let state = initialMicroscopeState(slide);
    expect(checkPassport(slide, state, slide.visibleFeatures[0]!.id).ready).toBe(false);
    state = centreSpecimen(state, slide).nextState;
    state = adjustFocus(state, slide, "coarse", 1).nextState;
    state = adjustFocus(state, slide, "coarse", 1).nextState;
    state = changeObjective(state, slide, 10).nextState;
    expect(checkPassport(slide, state, "unsupported").ready).toBe(false);
    expect(checkPassport(slide, state, slide.visibleFeatures[0]!.id)).toMatchObject({ ready: true });
  });

  it("requires source-supported pattern matches and a plant-animal comparison bridge", () => {
    expect(MICROSCOPE_COMPARISON_PATTERNS).toHaveLength(4);
    expect(comparisonPlacementAllowed("adjoining-boundaries", "animal").allowed).toBe(false);
    expect(comparisonPlacementAllowed("adjoining-boundaries", "plant").allowed).toBe(true);
    expect(comparisonBridgeReady(["plant", "fungal"])).toBe(false);
    expect(comparisonBridgeReady(["animal", "plant"])).toBe(true);
  });

  it("requires observation points, a clear line and both calibrated source features for 3.2.7", () => {
    expect(sketchSprintComplete([1, 2, 3, 4, 5], ["cell-outline", "scale-bar"], true)).toBe(false);
    expect(sketchSprintComplete([1, 2, 3, 4, 5, 6], ["cell-outline"], true)).toBe(false);
    expect(sketchSprintComplete([1, 2, 3, 4, 5, 6], ["cell-outline", "scale-bar"], false)).toBe(false);
    expect(sketchSprintComplete([1, 2, 3, 4, 5, 6], ["cell-outline", "scale-bar"], true)).toBe(true);
  });

  it("keeps slide relay completion tied to safety, both category plans and uncertainty", () => {
    const draft = {
      safetyIds: [0, 1, 2],
      targets: { animal: ["one", "two"], plant: ["three", "four"] },
      comparisonReady: true,
      uncertaintyReady: true,
    } as const;
    expect(slideRelayComplete(draft, ["animal", "plant"], 3)).toBe(true);
    expect(slideRelayComplete({ ...draft, uncertaintyReady: false }, ["animal", "plant"], 3)).toBe(false);
  });

  it("limits the kangaroo evidence web to the fixed source uses and all seven life characteristics", () => {
    expect(DOSSIER_GAME_NODES).toHaveLength(8);
    expect(DOSSIER_GAME_NODES.map((node) => node.id)).not.toContain("movement");
    expect(dossierLinkAllowed("taxonomy", "australian-museum-eastern-grey").allowed).toBe(false);
    expect(dossierLinkAllowed("taxonomy", "afd-macropus-giganteus").allowed).toBe(true);
    const all = DOSSIER_GAME_NODES.map((node) => node.id);
    expect(dossierWebComplete(all, false)).toBe(false);
    expect(dossierWebComplete(all, true)).toBe(true);
  });
});
