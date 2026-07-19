import {
  OBJECTIVES,
  type FocusDirection,
  type FocusEvaluation,
  type FocusStep,
  type MicroscopeSlide,
  type MicroscopeState,
  type MicroscopeTransition,
  type Objective,
} from "./types";

export const EYEPIECE_MAGNIFICATION = 10;
export const FINE_FOCUS_STEP = 0.01;
export const COARSE_FOCUS_STEP = 0.08;
export const STAGE_STEP = 0.05;
export const CENTRING_TOLERANCE = 0.08;

export function isObjective(value: unknown): value is Objective {
  return typeof value === "number" && OBJECTIVES.includes(value as Objective);
}

export function totalMagnification(objective: unknown, eyepiece: unknown = EYEPIECE_MAGNIFICATION): number {
  if (!isObjective(objective) || eyepiece !== EYEPIECE_MAGNIFICATION) {
    throw new RangeError("LifeLens supports a 10× eyepiece with 4×, 10× or 40× objectives.");
  }
  return eyepiece * objective;
}

export function fieldOfViewMicrometres(
  slide: MicroscopeSlide,
  objective: Objective,
): number | null {
  if (slide.calibration.status !== "calibrated") return null;
  const reference = slide.calibration.referenceFieldOfViewMicrometres;
  if (!Number.isFinite(reference) || reference <= 0) return null;
  return reference * (slide.calibration.referenceObjective / objective);
}

export function initialMicroscopeState(slide: MicroscopeSlide): MicroscopeState {
  return {
    slideId: slide.id,
    objective: 4,
    stageX: clamp01(slide.startStage.x),
    stageY: clamp01(slide.startStage.y),
    focus: clamp01(slide.startFocus),
    illumination: clamp(slide.startIllumination, 0, 100),
    contrast: 100,
    stain: "natural",
  };
}

export function evaluateFocus(
  slide: MicroscopeSlide,
  state: Pick<MicroscopeState, "focus" | "objective">,
): FocusEvaluation {
  if (slide.focalPlanes.length === 0) throw new RangeError("A slide requires at least one focal plane.");
  const nearestPlane = slide.focalPlanes.reduce((nearest, plane) =>
    Math.abs(state.focus - plane) < Math.abs(state.focus - nearest) ? plane : nearest,
  );
  const signedError = state.focus - nearestPlane;
  const absoluteError = Math.abs(signedError);
  const tolerance = focusTolerance(state.objective);
  const quality = clamp(1 - absoluteError / (tolerance * 5), 0, 1);
  const semantic = focusSemantic(signedError, tolerance);
  return {
    semantic,
    nearestPlane,
    signedError,
    absoluteError,
    tolerance,
    quality,
    blurPixels: Number(((1 - quality) * 7).toFixed(3)),
  };
}

export function focusTolerance(objective: Objective): number {
  return objective === 4 ? 0.04 : objective === 10 ? 0.025 : 0.0125;
}

export function adjustFocus(
  state: MicroscopeState,
  slide: MicroscopeSlide,
  step: FocusStep,
  direction: FocusDirection,
): MicroscopeTransition {
  if (step === "coarse" && state.objective === 40) {
    return unchanged(state, "warning", "Coarse focus is locked at 40× objective to model safe lens and slide clearance.");
  }
  const amount = step === "coarse" ? COARSE_FOCUS_STEP : FINE_FOCUS_STEP;
  const nextFocus = clamp01(state.focus + amount * direction);
  if (nextFocus === state.focus) {
    return unchanged(state, "boundary", `Focus is already at the ${direction < 0 ? "lower" : "upper"} limit.`);
  }
  const nextState = { ...state, focus: nextFocus };
  return {
    nextState,
    changed: true,
    notices: [{ kind: "info", message: `Focus ${evaluateFocus(slide, nextState).semantic}.` }],
  };
}

export function moveStage(
  state: MicroscopeState,
  dx: number,
  dy: number,
): MicroscopeTransition {
  if (![dx, dy].every(Number.isFinite)) return unchanged(state, "warning", "Stage movement was not a valid number.");
  const stageX = clamp01(state.stageX + dx);
  const stageY = clamp01(state.stageY + dy);
  if (stageX === state.stageX && stageY === state.stageY) {
    return unchanged(state, "boundary", "The stage has reached its boundary; it does not wrap around.");
  }
  return {
    nextState: { ...state, stageX, stageY },
    changed: true,
    notices: [{ kind: "info", message: `Stage at ${percent(stageX)}% across and ${percent(stageY)}% down.` }],
  };
}

export function isCentred(state: MicroscopeState, slide: MicroscopeSlide): boolean {
  return Math.hypot(state.stageX - slide.target.x, state.stageY - slide.target.y) <= CENTRING_TOLERANCE;
}

export function centreSpecimen(state: MicroscopeState, slide: MicroscopeSlide): MicroscopeTransition {
  const x = clamp01(slide.target.x);
  const y = clamp01(slide.target.y);
  if (state.stageX === x && state.stageY === y) {
    return unchanged(state, "info", "The specimen is already centred.");
  }
  return {
    nextState: { ...state, stageX: x, stageY: y },
    changed: true,
    notices: [{ kind: "info", message: "Specimen centred. A higher objective can now be selected." }],
  };
}

export function changeObjective(
  state: MicroscopeState,
  slide: MicroscopeSlide,
  objective: unknown,
): MicroscopeTransition {
  if (!isObjective(objective)) return unchanged(state, "warning", "That objective is not supported.");
  if (objective === state.objective) return unchanged(state, "info", `${objective}× objective is already selected.`);
  if (objective > state.objective && !isCentred(state, slide)) {
    return unchanged(state, "warning", "Centre the specimen before increasing magnification. The objective was not changed.");
  }
  return {
    nextState: { ...state, objective },
    changed: true,
    notices: [{ kind: "info", message: `${objective}× objective selected; total magnification ${totalMagnification(objective)}×.` }],
  };
}

export function setIllumination(state: MicroscopeState, value: number): MicroscopeTransition {
  if (!Number.isFinite(value)) return unchanged(state, "warning", "Illumination must be a number from 0 to 100 percent.");
  const illumination = clamp(value, 0, 100);
  return valueTransition(state, { illumination }, `Illumination ${Math.round(illumination)}%.`);
}

export function setContrast(state: MicroscopeState, value: number): MicroscopeTransition {
  if (!Number.isFinite(value)) return unchanged(state, "warning", "Contrast must be a number from 50 to 150 percent.");
  const contrast = clamp(value, 50, 150);
  return valueTransition(state, { contrast }, `Contrast ${Math.round(contrast)}%.`);
}

export function setStain(
  state: MicroscopeState,
  slide: MicroscopeSlide,
  stain: string,
): MicroscopeTransition {
  if (stain !== "natural" && !slide.stains.includes(stain)) {
    return unchanged(state, "warning", "That display preset is not reviewed for this slide.");
  }
  return valueTransition(state, { stain }, `${stain === "natural" ? "Natural" : stain} display selected.`);
}

function focusSemantic(signedError: number, tolerance: number): FocusEvaluation["semantic"] {
  if (Math.abs(signedError) <= tolerance) return "in focus";
  if (signedError < -tolerance * 3) return "far below";
  if (signedError < 0) return "below";
  if (signedError > tolerance * 3) return "far above";
  return "above";
}

function valueTransition(
  state: MicroscopeState,
  patch: Partial<MicroscopeState>,
  message: string,
): MicroscopeTransition {
  const nextState = { ...state, ...patch };
  const changed = Object.entries(patch).some(([key, value]) => state[key as keyof MicroscopeState] !== value);
  return { nextState, changed, notices: [{ kind: "info", message }] };
}

function unchanged(
  state: MicroscopeState,
  kind: "info" | "warning" | "boundary",
  message: string,
): MicroscopeTransition {
  return { nextState: state, changed: false, notices: [{ kind, message }] };
}

function clamp01(value: number): number {
  return clamp(value, 0, 1);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function percent(value: number): number {
  return Math.round(value * 100);
}
