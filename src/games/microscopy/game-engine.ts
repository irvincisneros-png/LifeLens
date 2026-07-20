import { microscopeSlides } from "@/src/data/microscope-assets";
import { isCentred, evaluateFocus } from "@/src/science/microscope/engine";
import type {
  MicroscopeSlide,
  MicroscopeState,
} from "@/src/science/microscope/types";
import {
  DOSSIER_CHARACTERISTICS,
  DOSSIER_SOURCES,
  type DossierSourceId,
} from "@/src/science/dossier/kangaroo-dossier-engine";

export const MICROSCOPE_MISSION_GROUPS = [
  "plant",
  "animal",
  "fungal",
  "bacterial",
] as const;

export const microscopeMissionSlides = MICROSCOPE_MISSION_GROUPS.map(
  (group) => {
    const slide = microscopeSlides.find((candidate) => candidate.specimenGroup === group);
    if (!slide) throw new Error(`Missing released microscope mission slide for ${group}.`);
    return slide;
  },
);

export const MICROSCOPE_COMPARISON_PATTERNS = [
  {
    id: "adjoining-boundaries",
    label: "Repeated adjoining boundaries",
    specimenGroup: "plant",
  },
  {
    id: "separate-outlines",
    label: "Irregular, separate outlines",
    specimenGroup: "animal",
  },
  {
    id: "branching-threads",
    label: "Branching thread-like forms",
    specimenGroup: "fungal",
  },
  {
    id: "rod-bodies",
    label: "Rod-shaped cell bodies",
    specimenGroup: "bacterial",
  },
] as const;

export function comparisonPlacementAllowed(
  patternId: string,
  specimenGroup: string,
): Readonly<{ allowed: boolean; message: string }> {
  const pattern = MICROSCOPE_COMPARISON_PATTERNS.find(
    (candidate) => candidate.id === patternId,
  );
  if (!pattern) {
    return { allowed: false, message: "Choose one of the visible patterns on the comparison board." };
  }
  if (pattern.specimenGroup !== specimenGroup) {
    return {
      allowed: false,
      message: `${pattern.label} does not match the ${specimenGroup} passport. Compare the recorded source features again.`,
    };
  }
  return {
    allowed: true,
    message: `${pattern.label} matched to the ${specimenGroup} source.`,
  };
}

export function comparisonBridgeReady(groups: readonly string[]): boolean {
  const selected = new Set(groups);
  return selected.size === 2 && selected.has("plant") && selected.has("animal");
}

export type PassportCheck = Readonly<{
  ready: boolean;
  message: string;
}>;

export function checkPassport(
  slide: MicroscopeSlide,
  state: MicroscopeState,
  inspectedFeatureId: string,
): PassportCheck {
  if (!isCentred(state, slide)) {
    return { ready: false, message: "Centre the specimen before recording its passport." };
  }
  if (evaluateFocus(slide, state).semantic !== "in focus") {
    return { ready: false, message: "Bring the source image into focus before recording it." };
  }
  if (state.objective < 10) {
    return { ready: false, message: "Use the 10× objective after centring to inspect a useful field." };
  }
  if (!slide.visibleFeatures.some((feature) => feature.id === inspectedFeatureId)) {
    return { ready: false, message: "Choose a feature that this reviewed source actually supports." };
  }
  return {
    ready: true,
    message: `${slide.specimenGroup} passport collected from visible evidence.`,
  };
}

export const SKETCH_REQUIRED_FEATURES = ["cell-outline", "scale-bar"] as const;

export const SKETCH_OUTLINE_ANCHORS = [
  { id: 1, x: 120, y: 24 },
  { id: 2, x: 171, y: 42 },
  { id: 3, x: 198, y: 83 },
  { id: 4, x: 181, y: 132 },
  { id: 5, x: 124, y: 153 },
  { id: 6, x: 69, y: 136 },
  { id: 7, x: 42, y: 91 },
  { id: 8, x: 67, y: 45 },
] as const;

export function sketchSprintComplete(
  outlinePoints: readonly number[],
  featureIds: readonly string[],
  clearLineSelected: boolean,
): boolean {
  return (
    new Set(outlinePoints).size >= 6 &&
    SKETCH_REQUIRED_FEATURES.every((feature) => featureIds.includes(feature)) &&
    clearLineSelected
  );
}

export type RelayDraft = Readonly<{
  safetyIds: readonly number[];
  targets: Readonly<Record<string, readonly string[]>>;
  comparisonReady: boolean;
  uncertaintyReady: boolean;
}>;

export function slideRelayComplete(
  draft: RelayDraft,
  categoryIds: readonly string[],
  safetyCount: number,
): boolean {
  return (
    new Set(draft.safetyIds).size === safetyCount &&
    categoryIds.every((id) => new Set(draft.targets[id] ?? []).size >= 2) &&
    draft.comparisonReady &&
    draft.uncertaintyReady
  );
}

export type DossierNode = Readonly<{
  id: string;
  label: string;
  sourceIds: readonly DossierSourceId[];
  scope: string;
}>;

const taxonomySource = DOSSIER_SOURCES.find(
  (source) => source.id === "afd-macropus-giganteus",
);
if (!taxonomySource) throw new Error("Missing fixed AFD kangaroo source.");

export const DOSSIER_GAME_NODES: readonly DossierNode[] = [
  {
    id: "taxonomy",
    label: "Seven-rank classification",
    sourceIds: [taxonomySource.id],
    scope: "organism-specific",
  },
  ...DOSSIER_CHARACTERISTICS.filter((item) => item.id !== "movement").map(
    (item) => ({
      id: item.id,
      label: item.label,
      sourceIds: item.sourceIds as readonly DossierSourceId[],
      scope: item.scope,
    }),
  ),
];

export function dossierLinkAllowed(
  nodeId: string,
  sourceId: string,
): Readonly<{ allowed: boolean; message: string }> {
  const node = DOSSIER_GAME_NODES.find((candidate) => candidate.id === nodeId);
  const source = DOSSIER_SOURCES.find((candidate) => candidate.id === sourceId);
  if (!node || !source) {
    return { allowed: false, message: "Choose a released evidence node and registered source." };
  }
  if (!node.sourceIds.includes(source.id)) {
    return {
      allowed: false,
      message: `${source.title} does not support ${node.label} in this fixed dossier. Keep the source within its declared use.`,
    };
  }
  return {
    allowed: true,
    message: `${node.label} linked to ${source.title} (${source.scope}).`,
  };
}

export function dossierWebComplete(
  linkedNodeIds: readonly string[],
  scopeBoundaryAdded: boolean,
): boolean {
  const linked = new Set(linkedNodeIds);
  return (
    DOSSIER_GAME_NODES.every((node) => linked.has(node.id)) &&
    scopeBoundaryAdded
  );
}
