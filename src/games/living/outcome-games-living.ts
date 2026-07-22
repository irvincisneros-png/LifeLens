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

/**
 * Short, source-bounded controls for the visual 3.1.1 evidence chamber.
 * They reveal claims already present in the reviewed living-evidence dataset;
 * they do not manufacture observations or pretend to run a real laboratory
 * test in the browser.
 */
export const LIFE_SIGNAL_VISUALS = {
  "viable-dormant-seed": {
    hook: "Quiet does not mean dead. Wake the evidence chamber without waiting for a sprout.",
    requiredClaimIds: ["seed-cells", "seed-metabolism"],
    controls: {
      "seed-cells": { icon: "◎", label: "Reveal embryo", cue: "A multicellular plant embryo is present." },
      "seed-metabolism": { icon: "◌", label: "Show oxygen record", cue: "Measured oxygen uptake supports low metabolic activity." },
      "seed-reproduction": { icon: "↻", label: "Trace life cycle", cue: "The seed sits within a flowering plant life cycle." },
    },
  },
  robot: {
    hook: "It moves and responds. Make the chamber show what is driving it.",
    requiredClaimIds: ["robot-control", "robot-cells"],
    controls: {
      "robot-control": { icon: "⌁", label: "Trace control circuit", cue: "Sensors, software and motors drive the response." },
      "robot-motion": { icon: "⚙", label: "Power the motor", cue: "The machine moves along the test rail." },
      "robot-cells": { icon: "⌕", label: "Scan for cells", cue: "No living cellular organisation is present." },
    },
  },
  "verified-deceased-leaf": {
    hook: "Colour is not enough. Reconstruct this leaf’s recorded history and cell condition.",
    requiredClaimIds: ["leaf-provenance", "leaf-senescence", "leaf-membrane-damage"],
    controls: {
      "leaf-provenance": { icon: "↶", label: "Trace plant history", cue: "The specimen developed as a cellular plant organ." },
      "leaf-senescence": { icon: "◔", label: "Show life-stage record", cue: "Documented senescence and development have ended." },
      "leaf-membrane-damage": { icon: "▦", label: "Reveal membrane result", cue: "The validated record supports loss of membrane integrity." },
      "leaf-appearance": { icon: "?", label: "Test appearance clue", cue: "Appearance alone stays unknown, not absent." },
    },
  },
  virus: {
    hook: "This case breaks the simple three-bay rule. Test the particle beside a host cell.",
    requiredClaimIds: ["virus-acellular", "virus-host"],
    controls: {
      "virus-acellular": { icon: "◯", label: "Check cell boundary", cue: "The virus is acellular: it is not a cell." },
      "virus-host": { icon: "⇥", label: "Dock with host model", cue: "Replication depends on host-cell machinery." },
      "virus-metabolism": { icon: "?", label: "Check energy record", cue: "Independent cellular metabolism is not assigned here." },
    },
  },
} as const satisfies Readonly<Record<
  (typeof LIFE_SIGNAL_CASE_IDS)[number],
  Readonly<{
    hook: string;
    requiredClaimIds: readonly string[];
    controls: Readonly<Record<string, Readonly<{ icon: string; label: string; cue: string }>>>;
  }>
>>;

export function lifeSignalEvidenceReady(
  caseId: string,
  scannedClaimIds: readonly string[],
): boolean {
  const visual = LIFE_SIGNAL_VISUALS[caseId as keyof typeof LIFE_SIGNAL_VISUALS];
  return Boolean(visual && visual.requiredClaimIds.every((id) => scannedClaimIds.includes(id)));
}

/** Seven compact, bounded teaching models for the MRS GREN game. */
export const MRS_GREN_STATIONS = [
  {
    id: "movement", letter: "M", name: "Movement", organism: "Sunflower + garden snail",
    examples: ["Sunflower", "Garden snail"], instruction: "Run the living movement time-lapse.",
    choices: [
      { id: "advance-time", label: "Advance the observation timer" },
      { id: "drag-specimens", label: "Drag both specimens" },
      { id: "zoom-view", label: "Magnify the picture" },
    ],
    correctChoice: "advance-time",
    success: "The snail moves by muscular waves; the sunflower changes orientation over time.",
    wrong: "Moving the picture is not evidence that an organism moved. The M stays unpowered.",
  },
  {
    id: "respiration", letter: "R", name: "Respiration", organism: "Germinating bean",
    examples: ["Germinating bean", "Baker’s yeast"], instruction: "Release energy inside living cells.",
    choices: [
      { id: "glucose-oxygen", label: "Open both molecule gates" },
      { id: "oxygen-only", label: "Open the blue gate only" },
      { id: "inflate", label: "Simply inflate the seed" },
    ],
    correctChoice: "glucose-oxygen",
    success: "Cellular respiration transfers energy from glucose for cell activity.",
    wrong: "Respiration is a cellular energy-transfer process, not just breathing or swelling.",
  },
  {
    id: "sensitivity", letter: "S", name: "Sensitivity", organism: "Mimosa + garden snail",
    examples: ["Mimosa pudica", "Garden snail"], instruction: "Apply one gentle stimulus.",
    choices: [
      { id: "gentle-touch", label: "Tap the stimulus pad" },
      { id: "rotate-picture", label: "Rotate the picture" },
      { id: "attach-hinge", label: "Attach a hinge to the leaf" },
    ],
    correctChoice: "gentle-touch",
    success: "Mimosa leaflets fold and the snail retracts its tentacles after touch.",
    wrong: "That moves the model, not the organism’s own response to a stimulus.",
  },
  {
    id: "growth", letter: "G", name: "Growth", organism: "Bean + fungal hyphae",
    examples: ["Bean plant", "Bread mould hyphae"], instruction: "Advance suitable growing conditions.",
    choices: [
      { id: "divide-cells", label: "Advance water + time" },
      { id: "stretch", label: "Pull both models longer" },
      { id: "zoom", label: "Turn up the zoom" },
    ],
    correctChoice: "divide-cells",
    success: "Cell division and enlargement extend the bean shoot and fungal hyphae.",
    wrong: "Apparent size is not growth. Growth adds living material through cell activity.",
  },
  {
    id: "reproduction", letter: "R", name: "Reproduction", organism: "Yeast + strawberry runner",
    examples: ["Budding yeast", "Strawberry runner"], instruction: "Advance the life-cycle model.",
    choices: [
      { id: "pollen-stigma", label: "Advance one life-cycle step" },
      { id: "pollen-petal", label: "Duplicate the screen" },
      { id: "attach-seed", label: "Attach a ready-made offspring" },
    ],
    correctChoice: "pollen-stigma",
    success: "A yeast bud forms and the strawberry runner produces a connected daughter plant.",
    wrong: "Copying or attaching a model is not biological reproduction.",
  },
  {
    id: "excretion", letter: "E", name: "Excretion", organism: "Kidneys + freshwater fish",
    examples: ["Human", "Freshwater fish"], instruction: "Choose the waste-removal route.",
    choices: [
      { id: "co2-lungs", label: "Open route A: blood → kidneys" },
      { id: "co2-stomach", label: "Open route B: blood → stomach" },
      { id: "store-co2", label: "Close both routes and store urea" },
    ],
    correctChoice: "co2-lungs",
    success: "Kidneys remove urea from blood into urine; the fish model shows nitrogenous waste leaving across gills.",
    wrong: "That route does not remove urea from the blood. The E stays unpowered.",
  },
  {
    id: "nutrition", letter: "N", name: "Nutrition", organism: "Plant + fungus + rabbit",
    examples: ["Young banksia", "Bracket fungus", "Rabbit"], instruction: "Open the matched supply gates.",
    choices: [
      { id: "light-water-co2", label: "Open each organism’s matched gate" },
      { id: "soil-food", label: "Send light to all three" },
      { id: "oxygen-only", label: "Send soil directly into all three" },
    ],
    correctChoice: "light-water-co2",
    success: "The plant makes food, the fungus absorbs dissolved nutrients, and the rabbit ingests food.",
    wrong: "Living things obtain nutrition in different ways. One supply does not fit all three.",
  },
] as const;

export type MrsGrenStationId = (typeof MRS_GREN_STATIONS)[number]["id"];

export function mrsGrenChoiceIsCorrect(stationId: MrsGrenStationId, choiceId: string): boolean {
  return MRS_GREN_STATIONS.find((station) => station.id === stationId)?.correctChoice === choiceId;
}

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

/**
 * Visual teaching collection for outcome 3.1.2. These are deliberately
 * labelled archive sections rather than formal taxonomic ranks: the game is
 * about the value of a shared organising system, while 3.1.3 introduces the
 * formal hierarchy and binomial conventions.
 */
export const BIODIVERSITY_ARCHIVE_GROUPS = [
  { id: "animal", label: "Animals", icon: "paw", cue: "Multicellular consumers" },
  { id: "plant", label: "Plants", icon: "leaf", cue: "Photosynthetic organisms" },
  { id: "fungus", label: "Fungi", icon: "hypha", cue: "Absorptive feeders" },
  { id: "protist", label: "Protists", icon: "cell", cue: "Mostly microscopic eukaryotes" },
] as const;

export type BiodiversityArchiveGroupId = (typeof BIODIVERSITY_ARCHIVE_GROUPS)[number]["id"];

export const BIODIVERSITY_ARCHIVE_SPECIMENS = [
  { id: "kookaburra", name: "Laughing kookaburra", group: "animal", atlasIndex: 0, evidence: "feathers · beak · ingests food" },
  { id: "wombat", name: "Common wombat", group: "animal", atlasIndex: 1, evidence: "fur · four limbs · ingests food" },
  { id: "blue-tongue", name: "Eastern blue-tongue lizard", group: "animal", atlasIndex: 2, evidence: "scales · four limbs · ingests food" },
  { id: "sunflower", name: "Sunflower", group: "plant", atlasIndex: 3, evidence: "leaves · chlorophyll · makes sugars using light" },
  { id: "birds-nest-fern", name: "Bird’s-nest fern", group: "plant", atlasIndex: 4, evidence: "fronds · chlorophyll · spores" },
  { id: "sphagnum", name: "Sphagnum moss", group: "plant", atlasIndex: 5, evidence: "leaf-like structures · chlorophyll · spores" },
  { id: "oyster-mushroom", name: "Oyster mushroom", group: "fungus", atlasIndex: 6, evidence: "gills · hyphae · absorbs nutrients" },
  { id: "bracket-fungus", name: "Bracket fungus", group: "fungus", atlasIndex: 7, evidence: "pores · hyphae · absorbs nutrients" },
  { id: "bread-mould", name: "Bread mould", group: "fungus", atlasIndex: 8, evidence: "hyphae · sporangia · absorbs nutrients" },
  { id: "paramecium", name: "Paramecium", group: "protist", atlasIndex: 9, evidence: "one cell · cilia · microscopic" },
  { id: "euglena", name: "Euglena", group: "protist", atlasIndex: 10, evidence: "one cell · flagellum · microscopic" },
  { id: "diatoms", name: "Freshwater diatoms", group: "protist", atlasIndex: 11, evidence: "single cells · silica walls · microscopic" },
] as const satisfies readonly Readonly<{
  id: string;
  name: string;
  group: BiodiversityArchiveGroupId;
  atlasIndex: number;
  evidence: string;
}>[];

export type BiodiversityArchiveSpecimen = (typeof BIODIVERSITY_ARCHIVE_SPECIMENS)[number];
export type BiodiversityArchiveSpecimenId = BiodiversityArchiveSpecimen["id"];

export function biodiversityArchiveChoiceIsCorrect(
  specimenId: BiodiversityArchiveSpecimenId,
  groupId: BiodiversityArchiveGroupId,
): boolean {
  return BIODIVERSITY_ARCHIVE_SPECIMENS.find((specimen) => specimen.id === specimenId)?.group === groupId;
}

export const BIODIVERSITY_IDENTIFICATION_MISSION = {
  targetId: "paramecium" as const satisfies BiodiversityArchiveSpecimenId,
  title: "Find the one-celled swimmer",
  clue: "one cell · covered in cilia · microscopic",
};

export const BIODIVERSITY_COMPARE_CHOICES = [
  { id: "nutrition-route", label: "Sunflower makes sugars using light; bracket fungus absorbs nutrients.", icon: "light-vs-absorb" },
  { id: "both-stationary", label: "Both usually stay fixed in one place.", icon: "anchor" },
  { id: "same-colour", label: "Both can look brown in a photograph.", icon: "colour" },
] as const;

export type BiodiversityCompareChoiceId = (typeof BIODIVERSITY_COMPARE_CHOICES)[number]["id"];

export function biodiversityCompareChoiceIsCorrect(choiceId: BiodiversityCompareChoiceId): boolean {
  return choiceId === "nutrition-route";
}

export const BIODIVERSITY_HANDOVER_CHOICES = {
  name: [
    { id: "shared-name", label: "Eastern blue-tongue lizard" },
    { id: "nickname", label: "Bluey" },
    { id: "vague-name", label: "The scaly one" },
  ],
  section: [
    { id: "animals", label: "Animals section" },
    { id: "plants", label: "Plants section" },
    { id: "fungi", label: "Fungi section" },
  ],
  evidence: [
    { id: "recorded-features", label: "scales · four limbs · ingests food" },
    { id: "outside", label: "found outside" },
    { id: "looks-old", label: "looks old" },
  ],
} as const;

export type BiodiversityHandoverSelection = Readonly<{
  name?: (typeof BIODIVERSITY_HANDOVER_CHOICES.name)[number]["id"];
  section?: (typeof BIODIVERSITY_HANDOVER_CHOICES.section)[number]["id"];
  evidence?: (typeof BIODIVERSITY_HANDOVER_CHOICES.evidence)[number]["id"];
}>;

export function biodiversityHandoverIsClear(selection: BiodiversityHandoverSelection): boolean {
  return selection.name === "shared-name"
    && selection.section === "animals"
    && selection.evidence === "recorded-features";
}

export const TAXONOMY_TARGET = TAXA[0]!;
export const TAXONOMY_RANKS = TAXONOMIC_RANKS;

/** Deliberately scrambled so the rank phase asks for broad-to-specific order. */
export const TAXONOMY_RANK_BANK = ["species", "class", "kingdom", "family", "phylum", "genus", "order"] as const satisfies readonly TaxonomicRank[];

export type TaxonomyPathChoice = Readonly<{
  value: string;
  cue: string;
}>;

export type TaxonomyPathStep = Readonly<{
  rank: TaxonomicRank;
  correctValue: string;
  prompt: string;
  choices: readonly TaxonomyPathChoice[];
}>;

/**
 * One sourced eastern-grey-kangaroo path with plausible teaching distractors.
 * Choices classify the supplied target; they are not claims that the other
 * labels belong to the target or form a complete taxonomy reference.
 */
export const TAXONOMY_PATH_STEPS = [
  { rank: "kingdom", correctValue: "Animalia", prompt: "Which kingdom contains the target animal?", choices: [
    { value: "Animalia", cue: "Animals ingest food and are multicellular." },
    { value: "Plantae", cue: "Plants are not the target group." },
    { value: "Fungi", cue: "Fungi are not the target group." },
  ] },
  { rank: "phylum", correctValue: "Chordata", prompt: "Which phylum keeps the kangaroo on this path?", choices: [
    { value: "Chordata", cue: "The sourced path records Chordata." },
    { value: "Arthropoda", cue: "Arthropoda would route to animals with jointed appendages and an exoskeleton." },
    { value: "Mollusca", cue: "Mollusca does not match the sourced kangaroo path." },
  ] },
  { rank: "class", correctValue: "Mammalia", prompt: "At class, which gate separates the mammals from the reptiles?", choices: [
    { value: "Mammalia", cue: "Hair or fur and milk production place the target with mammals." },
    { value: "Reptilia", cue: "That gate belongs to the blue-tongue and brown snake in this teaching set." },
    { value: "Aves", cue: "Aves is the bird class, not the target class." },
  ] },
  { rank: "order", correctValue: "Diprotodontia", prompt: "Which order is recorded for the eastern grey kangaroo?", choices: [
    { value: "Diprotodontia", cue: "The checked record places both kangaroo and wombat in Diprotodontia." },
    { value: "Squamata", cue: "Squamata routes to the lizard and snake in this teaching set." },
    { value: "Passeriformes", cue: "Passeriformes is a bird order, not the target order." },
  ] },
  { rank: "family", correctValue: "Macropodidae", prompt: "Which family keeps the kangaroo after the wombat branches away?", choices: [
    { value: "Macropodidae", cue: "The target remains with the macropods." },
    { value: "Vombatidae", cue: "That family routes to the common wombat." },
    { value: "Scincidae", cue: "That family routes to the blue-tongue lizard." },
  ] },
  { rank: "genus", correctValue: "Macropus", prompt: "Choose the target's recorded genus.", choices: [
    { value: "Macropus", cue: "Macropus is the recorded genus." },
    { value: "Vombatus", cue: "Vombatus is the common wombat's genus." },
    { value: "Tiliqua", cue: "Tiliqua is the blue-tongue lizard's genus." },
  ] },
  { rank: "species", correctValue: "Macropus giganteus", prompt: "Which complete species name closes this path?", choices: [
    { value: "Macropus giganteus", cue: "This is the accepted two-word name in the checked snapshot." },
    { value: "Vombatus ursinus", cue: "That complete name identifies the common wombat." },
    { value: "Tiliqua scincoides", cue: "That complete name identifies the eastern blue-tongue lizard." },
  ] },
] as const satisfies readonly TaxonomyPathStep[];

export const TAXONOMY_SPECIMENS = [
  { id: "eastern-grey-kangaroo", name: "Eastern grey kangaroo", scientificName: "Macropus giganteus", atlasColumn: 0, atlasRow: 0, branchesAfter: null },
  { id: "common-wombat", name: "Common wombat", scientificName: "Vombatus ursinus", atlasColumn: 1, atlasRow: 0, branchesAfter: "family" },
  { id: "eastern-blue-tongue", name: "Eastern blue-tongue lizard", scientificName: "Tiliqua scincoides", atlasColumn: 0, atlasRow: 1, branchesAfter: "class" },
  { id: "eastern-brown-snake", name: "Eastern brown snake", scientificName: "Pseudonaja textilis", atlasColumn: 1, atlasRow: 1, branchesAfter: "class" },
] as const satisfies readonly Readonly<{
  id: string;
  name: string;
  scientificName: string;
  atlasColumn: 0 | 1;
  atlasRow: 0 | 1;
  branchesAfter: "class" | "family" | null;
}>[];

export const TAXONOMY_NAME_TOKENS = [
  { id: "genus", label: "Macropus", role: "genus" },
  { id: "epithet", label: "giganteus", role: "epithet" },
  { id: "lowercase-genus", label: "macropus", role: "misconception" },
  { id: "uppercase-epithet", label: "Giganteus", role: "misconception" },
  { id: "common-name", label: "Eastern grey kangaroo", role: "misconception" },
] as const;

export type TaxonomyNameTokenId = (typeof TAXONOMY_NAME_TOKENS)[number]["id"];

export function taxonomyPathChoiceIsCorrect(rank: TaxonomicRank, value: string): boolean {
  return TAXONOMY_PATH_STEPS.find((step) => step.rank === rank)?.correctValue === value;
}

export function taxonomyNameTokenIsCorrect(slot: "genus" | "epithet", tokenId: TaxonomyNameTokenId): boolean {
  return tokenId === slot;
}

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
