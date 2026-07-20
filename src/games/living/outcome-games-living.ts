import {
  LIVING_CASES,
  type LifeClassification,
} from "@/src/science/living/evidence-engine";
import {
  CURATED_MATRIX,
  type CompareFeatureId,
  type CompareSpecimenId,
  type MatrixState,
} from "@/src/science/classification/compare-engine";
import {
  PURPOSE_SPECIMENS,
  type PurposeCriterion,
  type PurposeSpecimenId,
} from "@/src/science/classification/purpose-engine";
import {
  TAXA,
  TAXONOMIC_RANKS,
  type TaxonomicRank,
} from "@/src/science/classification/taxonomy-engine";

export const livingGameCodes = [
  "3.1.1",
  "3.1.2",
  "3.1.3",
  "3.1.4",
  "3.1.5",
  "3.1.6",
] as const;

export type LivingGameCode = (typeof livingGameCodes)[number];

export const LIFE_SIGNAL_CASE_IDS = [
  "viable-dormant-seed",
  "robot",
  "verified-deceased-leaf",
  "virus",
] as const;

export const LIFE_SIGNAL_CASES = LIFE_SIGNAL_CASE_IDS.map((id) => {
  const item = LIVING_CASES.find((candidate) => candidate.id === id);
  if (!item) throw new Error(`Missing released living case: ${id}`);
  return item;
});

export function lifeSignalChoiceIsCorrect(
  caseId: string,
  choice: LifeClassification,
): boolean {
  return LIVING_CASES.find((item) => item.id === caseId)?.classification === choice;
}

export const CURATOR_CRITERIA = [
  "card-records-wings",
  "card-records-hair",
] as const satisfies readonly PurposeCriterion[];

/**
 * The mini-game deliberately starts with one declared sorting rule.  That
 * makes the visible board an example of a *provisional* classification rather
 * than an assertion that these four organisms form a biological taxon.
 */
export const CURATOR_SORT_CRITERION = "card-records-wings" as const satisfies PurposeCriterion;

export const CURATOR_IDENTIFICATION_TARGET = {
  specimenId: "kookaburra" as const satisfies PurposeSpecimenId,
  clue: "Find the card that records both wings and feathers.",
};

export const CURATOR_HANDOVER_OPTIONS = [
  {
    id: "local-nickname",
    label: "“Bluey”",
    reason: "A local nickname alone can point to different organisms for different people.",
  },
  {
    id: "shared-record",
    label: "Eastern blue-tongue lizard — shared collection card: body scales recorded",
    reason: "A shared name plus the recorded feature lets another curator identify the same card.",
  },
  {
    id: "vague-description",
    label: "“The scaly one”",
    reason: "A vague description does not reliably identify one collection record.",
  },
] as const;

export type CuratorHandoverId = (typeof CURATOR_HANDOVER_OPTIONS)[number]["id"];

export function curatorChoiceIsCorrect(
  specimenId: PurposeSpecimenId,
  criterion: PurposeCriterion,
  matches: boolean,
): boolean {
  return PURPOSE_SPECIMENS.find((item) => item.id === specimenId)?.matches[criterion] === matches;
}

export function curatorHandoverIsClear(choice: CuratorHandoverId): boolean {
  return choice === "shared-record";
}

export const TAXONOMY_TARGET = TAXA[0]!;
export const TAXONOMY_RANKS = TAXONOMIC_RANKS;

export function nextTaxonomyRank(
  built: readonly TaxonomicRank[],
): TaxonomicRank | undefined {
  return TAXONOMY_RANKS[built.length];
}

export const FEATURE_DETECTIVE_ROUNDS = [
  { specimenId: "common-wombat", featureId: "hair-fur" },
  { specimenId: "eastern-grey-kangaroo", featureId: "hair-fur" },
  { specimenId: "eastern-brown-snake", featureId: "visible-limbs" },
  { specimenId: "eastern-blue-tongue", featureId: "visible-limbs" },
] as const satisfies readonly Readonly<{
  specimenId: CompareSpecimenId;
  featureId: CompareFeatureId;
}>[];

/** A pair of shared-feature missions followed by a between-group contrast. */
export const STRUCTURAL_COMPARISON_MISSIONS = [
  {
    id: "mammal-shared-covering",
    kind: "within",
    group: "mammals",
    prompt: "Choose the feature supported for both mammals in these teaching cards.",
    correctFeature: "hair-fur",
    feedback: "Both mammal cards support hair/fur: observed for the wombat and inferred from the reviewed description for the kangaroo.",
  },
  {
    id: "reptile-shared-covering",
    kind: "within",
    group: "reptiles",
    prompt: "Choose the feature supported for both reptiles in these teaching cards.",
    correctFeature: "body-scales",
    feedback: "Both reptile cards show body-scale evidence in this selected teaching set.",
  },
  {
    id: "between-covering-contrast",
    kind: "between",
    group: null,
    prompt: "Connect the two groups with the supported body-covering comparison.",
    correctFeature: "body-covering-difference",
    feedback: "The selected records support a cautious contrast: hair/fur evidence within the mammal pair, and body-scale evidence within the reptile pair.",
  },
] as const;

export type StructuralComparisonMission = (typeof STRUCTURAL_COMPARISON_MISSIONS)[number];
export type StructuralComparisonChoice =
  | CompareFeatureId
  | "body-covering-difference"
  | "same-group-only"
  | "relatedness";

export function structuralComparisonChoiceIsCorrect(
  mission: StructuralComparisonMission,
  choice: StructuralComparisonChoice,
): boolean {
  return mission.correctFeature === choice;
}

export function featureDetectiveChoiceIsCorrect(
  specimenId: CompareSpecimenId,
  featureId: CompareFeatureId,
  choice: MatrixState,
): boolean {
  return CURATED_MATRIX[specimenId][featureId] === choice;
}

export type HabitatDecisionId = "supported-mechanism" | "context-only" | "teleology";

export const HABITAT_GAME_ROUNDS = [
  {
    organismId: "grey-mangrove",
    prompt: "Which conclusion is supported for the grey mangrove record?",
    choices: [
      { id: "supported-mechanism", label: "Aerial roots are associated with saline, waterlogged mud; this is a supported feature–condition link." },
      { id: "context-only", label: "The diagram proves this individual was growing at Hooka Point today." },
      { id: "teleology", label: "The mangrove grew aerial roots because it needed to survive." },
    ],
    correctId: "supported-mechanism",
  },
  {
    organismId: "swamp-oak",
    prompt: "What can the released swamp-oak sources support?",
    choices: [
      { id: "supported-mechanism", label: "The branchlets directly prove a mechanism for tolerating every flood." },
      { id: "context-only", label: "They support local plant-community context, but not a tested feature–condition mechanism." },
      { id: "teleology", label: "The tree changed its branchlets because the floodplain demanded it." },
    ],
    correctId: "context-only",
  },
  {
    organismId: "little-tern",
    prompt: "What is the careful decision for the little tern record?",
    choices: [
      { id: "supported-mechanism", label: "The schematic proves a particular little tern was present in this snapshot." },
      { id: "context-only", label: "The source supports habitat context; this route does not establish a causal adaptation mechanism or presence." },
      { id: "teleology", label: "The bird developed pointed wings because it wanted to live near the estuary." },
    ],
    correctId: "context-only",
  },
] as const;

export function habitatDecisionIsCorrect(
  roundIndex: number,
  choice: HabitatDecisionId,
): boolean {
  return HABITAT_GAME_ROUNDS[roundIndex]?.correctId === choice;
}

/**
 * A compact, source-scoped route-builder.  The kangaroo is intentionally
 * marked as an Australian comparison card, not an Illawarra observation: it
 * lets students practise a second supported feature → condition → consequence
 * route without inflating the local habitat record.
 */
export const HABITAT_ROUTE_MISSIONS = [
  {
    id: "grey-mangrove-route",
    organism: "Grey mangrove",
    scope: "Lake Illawarra habitat context + NSW estuary guidance",
    feature: "Aerial roots (pneumatophores)",
    conditionChoices: ["Soft, waterlogged sediment with little oxygen", "Dry alpine snow", "Deep ocean darkness"],
    correctCondition: "Soft, waterlogged sediment with little oxygen",
    consequenceChoices: ["May help roots access gases in low-oxygen mud", "Proves this individual was at Hooka Point today", "Grew because it needed to survive"],
    correctConsequence: "May help roots access gases in low-oxygen mud",
    boundary: "This is a general feature–condition explanation; it does not prove a photographed local individual or measure gas exchange.",
  },
  {
    id: "eastern-grey-kangaroo-route",
    organism: "Eastern grey kangaroo",
    scope: "Australian comparison record — not a Lake Illawarra sighting",
    feature: "Leg tendons",
    conditionChoices: ["Fast hopping", "Photosynthesis in leaves", "Waterlogged mud"],
    correctCondition: "Fast hopping",
    consequenceChoices: ["Can act like sprung ropes that help propulsion at speed", "Proves every kangaroo uses the same speed", "Changed because it wanted to move faster"],
    correctConsequence: "Can act like sprung ropes that help propulsion at speed",
    boundary: "The species source is descriptive; it does not measure force, energy cost or speed for a particular individual.",
  },
  {
    id: "little-tern-boundary",
    organism: "Little tern",
    scope: "Lake Illawarra habitat-context record",
    feature: "Pointed-wing form in a teaching schematic",
    conditionChoices: ["No causal feature–condition route is established by this record", "This exact bird was at the lake today", "The bird developed wings because it wanted to fly"],
    correctCondition: "No causal feature–condition route is established by this record",
    consequenceChoices: [],
    correctConsequence: null,
    boundary: "The released record supports habitat context only. It does not establish local presence or a tested wing mechanism.",
  },
] as const;

export type HabitatRouteMission = (typeof HABITAT_ROUTE_MISSIONS)[number];

export function habitatRouteChoiceIsCorrect(
  mission: HabitatRouteMission,
  choice: string,
  stage: "condition" | "consequence",
): boolean {
  return stage === "condition"
    ? mission.correctCondition === choice
    : mission.correctConsequence === choice;
}
