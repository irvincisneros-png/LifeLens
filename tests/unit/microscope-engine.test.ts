import { describe, expect, it } from "vitest";
import {
  adjustFocus,
  centreSpecimen,
  changeObjective,
  evaluateFocus,
  fieldOfViewMicrometres,
  initialMicroscopeState,
  isCentred,
  moveStage,
  setContrast,
  setIllumination,
  totalMagnification,
} from "@/src/science/microscope/engine";
import { estimateSpecimenSize, parseOccupiedFraction, scaleBar } from "@/src/science/microscope/measurement";
import type { MicroscopeSlide } from "@/src/science/microscope/types";

const slide: MicroscopeSlide = {
  id: "fixture",
  title: "Fixture slide",
  specimenGroup: "plant",
  assetPath: "/fixture.jpg",
  role: "authentic micrograph",
  preparation: "test fixture",
  stains: ["iodine"],
  focalPlanes: [0.5],
  startFocus: 0.25,
  startStage: { x: 0.38, y: 0.5 },
  target: { x: 0.5, y: 0.5 },
  startIllumination: 60,
  calibration: {
    status: "calibrated",
    referenceObjective: 4,
    referenceFieldOfViewMicrometres: 1800,
    uncertaintyPercent: 10,
    basis: "fixture",
  },
  visibleFeatures: [],
  resolutionLimit: "fixture",
  attribution: "fixture",
};

describe("microscope optical engine", () => {
  it("computes only supported total magnifications", () => {
    expect([4, 10, 40].map((objective) => totalMagnification(objective))).toEqual([40, 100, 400]);
    for (const invalid of [undefined, null, "4", 0, -4, 5, Infinity, NaN]) {
      expect(() => totalMagnification(invalid)).toThrow();
    }
    expect(() => totalMagnification(4, 15)).toThrow();
  });

  it("uses exact inverse field-of-view relation and refuses qualitative calibration", () => {
    expect(fieldOfViewMicrometres(slide, 4)).toBe(1800);
    expect(fieldOfViewMicrometres(slide, 10)).toBe(720);
    expect(fieldOfViewMicrometres(slide, 40)).toBe(180);
    const qualitative = { ...slide, calibration: { status: "qualitative", reason: "no scale" } } as const;
    expect(fieldOfViewMicrometres(qualitative, 4)).toBeNull();
  });

  it("makes blur monotonic and high-power tolerance narrower", () => {
    const exact = evaluateFocus(slide, { focus: 0.5, objective: 4 });
    const near = evaluateFocus(slide, { focus: 0.55, objective: 4 });
    const far = evaluateFocus(slide, { focus: 0.8, objective: 4 });
    expect(exact.semantic).toBe("in focus");
    expect(exact.blurPixels).toBe(0);
    expect(near.blurPixels).toBeLessThan(far.blurPixels);
    expect(evaluateFocus(slide, { focus: 0.5, objective: 40 }).tolerance).toBeLessThan(exact.tolerance);
  });

  it("steps, clamps and refuses coarse focus at high power without mutation", () => {
    let state = { ...initialMicroscopeState(slide), focus: 0 };
    expect(adjustFocus(state, slide, "fine", -1).nextState.focus).toBe(0);
    expect(adjustFocus(state, slide, "fine", 1).nextState.focus).toBe(0.01);
    expect(adjustFocus(state, slide, "coarse", 1).nextState.focus).toBe(0.08);
    state = { ...state, objective: 40, focus: 0.42 };
    const refused = adjustFocus(state, slide, "coarse", 1);
    expect(refused.changed).toBe(false);
    expect(refused.nextState).toBe(state);
    expect(refused.notices[0]?.message).toMatch(/locked at 40/);
  });

  it("requires centring before increasing power and preserves refused state", () => {
    const initial = initialMicroscopeState(slide);
    expect(isCentred(initial, slide)).toBe(false);
    const initiallyRefused = changeObjective(initial, slide, 10);
    expect(initiallyRefused.changed).toBe(false);
    expect(initiallyRefused.nextState).toBe(initial);
    const centred = centreSpecimen(initial, slide).nextState;
    expect(isCentred(centred, slide)).toBe(true);
    expect(changeObjective(centred, slide, 10).nextState.objective).toBe(10);
    const outside = { ...centred, stageX: centred.stageX + 0.08001 };
    const refused = changeObjective(outside, slide, 10);
    expect(refused.changed).toBe(false);
    expect(refused.nextState).toBe(outside);
    expect(centreSpecimen(outside, slide).nextState.stageX).toBe(slide.target.x);
  });

  it("bounds stage/light/contrast and never wraps", () => {
    const state = { ...initialMicroscopeState(slide), stageX: 0, stageY: 1 };
    const blocked = moveStage(state, -0.05, 0.05);
    expect(blocked.changed).toBe(false);
    expect(blocked.nextState).toBe(state);
    expect(setIllumination(state, -10).nextState.illumination).toBe(0);
    expect(setContrast(state, 200).nextState.contrast).toBe(150);
    expect(setContrast(state, NaN).changed).toBe(false);
  });
});

describe("microscope measurement engine", () => {
  it("validates occupied-fraction boundary and malformed cases", () => {
    expect(parseOccupiedFraction("0.0001")).toEqual({ valid: true, occupiedFraction: 0.0001 });
    expect(parseOccupiedFraction(1)).toEqual({ valid: true, occupiedFraction: 1 });
    for (const invalid of [0, -1, 1.001, "", "   ", "1e-1", "0,4", "NaN", "Infinity", null]) {
      expect(parseOccupiedFraction(invalid).valid).toBe(false);
    }
  });

  it("keeps exact internal measurement and rounds only for display", () => {
    const result = estimateSpecimenSize(slide, 10, "0.333");
    expect(result.valid).toBe(true);
    if (result.valid) {
      expect(result.micrometres).toBeCloseTo(239.76, 12);
      expect(result.display).toBe("240 µm");
    }
  });

  it("does not invent measurement for qualitative slides", () => {
    const qualitative = { ...slide, calibration: { status: "qualitative", reason: "no calibration" } } as const;
    expect(estimateSpecimenSize(qualitative, 4, 0.5)).toMatchObject({ valid: false });
    expect(scaleBar(qualitative, 4, 500)).toBeNull();
  });

  it("keeps scale-bar specimen value stable across CSS size and display density fixtures", () => {
    const values = [250, 500, 1000].map((diameter) => scaleBar(slide, 10, diameter));
    expect(values.map((value) => value?.specimenMicrometres)).toEqual([100, 100, 100]);
    expect(values.map((value) => value?.cssPixels)).toEqual([34.72222222222222, 69.44444444444444, 138.88888888888889]);
  });
});
