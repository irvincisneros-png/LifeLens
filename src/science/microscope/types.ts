export const OBJECTIVES = [4, 10, 40] as const;

export type Objective = (typeof OBJECTIVES)[number];
export type FocusStep = "fine" | "coarse";
export type FocusDirection = -1 | 1;
export type FocusSemantic = "far below" | "below" | "in focus" | "above" | "far above";
export type SpecimenGroup = "plant" | "animal" | "fungal" | "bacterial" | "single-celled eukaryote";
export type EvidenceRole = "authentic micrograph" | "reviewed scientific illustration";

export type SlideCalibration =
  | Readonly<{
      status: "calibrated";
      referenceObjective: Objective;
      referenceFieldOfViewMicrometres: number;
      uncertaintyPercent: number;
      basis: string;
    }>
  | Readonly<{
      status: "qualitative";
      reason: string;
    }>;

export type VisibleFeature = Readonly<{
  id: string;
  label: string;
  evidence: "observed" | "diagram-inferred" | "not visible with this setup";
  description: string;
}>;

export type MicroscopeSlide = Readonly<{
  id: string;
  title: string;
  scientificName?: string;
  specimenGroup: SpecimenGroup;
  assetPath: string;
  fallbackAssetPath?: string;
  role: EvidenceRole;
  preparation: string;
  stains: readonly string[];
  focalPlanes: readonly number[];
  startFocus: number;
  startStage: Readonly<{ x: number; y: number }>;
  target: Readonly<{ x: number; y: number }>;
  startIllumination: number;
  calibration: SlideCalibration;
  visibleFeatures: readonly VisibleFeature[];
  resolutionLimit: string;
  attribution: string;
}>;

export type MicroscopeState = Readonly<{
  slideId: string;
  objective: Objective;
  stageX: number;
  stageY: number;
  focus: number;
  illumination: number;
  contrast: number;
  stain: string;
}>;

export type MicroscopeNotice = Readonly<{
  kind: "info" | "warning" | "boundary";
  message: string;
}>;

export type MicroscopeTransition = Readonly<{
  nextState: MicroscopeState;
  changed: boolean;
  notices: readonly MicroscopeNotice[];
}>;

export type FocusEvaluation = Readonly<{
  semantic: FocusSemantic;
  nearestPlane: number;
  signedError: number;
  absoluteError: number;
  tolerance: number;
  quality: number;
  blurPixels: number;
}>;
