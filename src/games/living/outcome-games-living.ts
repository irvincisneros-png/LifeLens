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

export function curatorChoiceIsCorrect(
  specimenId: PurposeSpecimenId,
  criterion: PurposeCriterion,
  matches: boolean,
): boolean {
  return PURPOSE_SPECIMENS.find((item) => item.id === specimenId)?.matches[criterion] === matches;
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
