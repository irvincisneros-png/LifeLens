/**
 * Local-only assessment substrate.  This module deliberately contains no route,
 * fetch, model call or progress integration: it is a release-gated question bank
 * that later learner interfaces may consume.
 */
export const PRACTICE_QUESTION_BANK_SCHEMA = "lifelens.practice-question-bank" as const;
export const PRACTICE_QUESTION_BANK_VERSION = 1 as const;

export const AUTOMATED_PRACTICE_OUTCOMES = [
  "3.1.1", "3.1.2", "3.1.3", "3.1.4", "3.1.5", "3.1.6",
  "3.2.1", "3.2.2", "3.2.3", "3.2.4", "3.2.5", "3.2.6",
  "3.2.8", "3.2.9", "3.2.10",
] as const;
export type PracticeOutcome = (typeof AUTOMATED_PRACTICE_OUTCOMES)[number];

/** These outcomes are deliberately unavailable to local automated practice. */
export const DEFERRED_OR_REVIEW_ONLY_OUTCOMES = ["3.1.7", "3.2.7", "3.2.11", "3.3.1"] as const;
export const NON_VISUAL_REPRESENTATIONS = [
  "text-selected-response",
] as const;
export type NonVisualRepresentation = (typeof NON_VISUAL_REPRESENTATIONS)[number];

export type PracticeOption = Readonly<{
  id: string;
  label: string;
  correct: boolean;
  explanation: string;
  misconception?: string;
}>;
export type PracticeQuestion = Readonly<{
  id: string;
  outcome: PracticeOutcome;
  concept: string;
  representation: NonVisualRepresentation;
  prompt: string;
  options: readonly PracticeOption[];
  help: Readonly<{ prompt: string; hint: string; worked: string }>;
  provenance: Readonly<{ sourceId: string; sourceVersion: string; title: string; localOnly: true }>;
  scope: Readonly<{ included: string; excluded: string }>;
}>;
export type PracticeQuestionBank = Readonly<{
  schema: typeof PRACTICE_QUESTION_BANK_SCHEMA;
  version: typeof PRACTICE_QUESTION_BANK_VERSION;
  questions: readonly PracticeQuestion[];
}>;

type Distractor = Readonly<{ label: string; misconception: string; explanation: string }>;
type Seed = Readonly<{
  outcome: PracticeOutcome;
  slug: string;
  concept: string;
  answer: string;
  distractors: readonly [Distractor, Distractor];
  prompt: string;
  claimPrompt: string;
  help: Readonly<{ prompt: string; hint: string; worked: string }>;
  scope: Readonly<{ included: string; excluded: string }>;
}>;

/**
 * Each question names the exact released local engine or configuration it
 * summarises. These are audit anchors, not runtime URLs or network sources.
 */
export const PRACTICE_PROVENANCE_BY_OUTCOME: Readonly<Record<PracticeOutcome, PracticeQuestion["provenance"]>> = {
  "3.1.1": { sourceId: "lifelens.living-evidence", sourceVersion: "living-evidence-sort-and-cer-v2", title: "Living evidence sort and CER engine", localOnly: true },
  "3.1.2": { sourceId: "lifelens.classification-purpose-engine", sourceVersion: "classification-purpose-v1", title: "Classification purpose teaching collection engine", localOnly: true },
  "3.1.3": { sourceId: "lifelens.taxonomy-path-and-binomial", sourceVersion: "taxonomy-path-and-binomial-v1", title: "Taxonomy path and binomial engine", localOnly: true },
  "3.1.4": { sourceId: "lifelens.classification-compare-provenance", sourceVersion: "1", title: "Classification structural-comparison provenance dataset", localOnly: true },
  "3.1.5": { sourceId: "lifelens.lake-illawarra-report", sourceVersion: "lake-illawarra-report-v1", title: "Lake Illawarra habitat report engine", localOnly: true },
  "3.1.6": { sourceId: "lifelens.key-provenance", sourceVersion: "1", title: "South-east dichotomous-key provenance dataset", localOnly: true },
  "3.2.1": { sourceId: "lifelens.cell-theory-provenance", sourceVersion: "cell-theory-scale-v1", title: "Cell theory and scale engine", localOnly: true },
  "3.2.2": { sourceId: "lifelens.plant-animal-compare", sourceVersion: "plant-animal-compare-v1", title: "Plant and animal cell comparison engine", localOnly: true },
  "3.2.3": { sourceId: "lifelens.organelles-functions", sourceVersion: "organelles-functions-v1", title: "Organelle functions engine", localOnly: true },
  "3.2.4": { sourceId: "lifelens.plant-animal-compare", sourceVersion: "plant-animal-compare-v1", title: "Plant and animal cell comparison engine", localOnly: true },
  "3.2.5": { sourceId: "lifelens.microscope-evidence", sourceVersion: "stage-2.1", title: "Microscope observation and assessment engine", localOnly: true },
  "3.2.6": { sourceId: "lifelens.cell-processes", sourceVersion: "cell-processes-v1", title: "Cellular processes engine", localOnly: true },
  "3.2.8": { sourceId: "lifelens.cell-specialisation", sourceVersion: "cell-specialisation-v1", title: "Specialised cells engine", localOnly: true },
  "3.2.9": { sourceId: "lifelens.cell-organisation", sourceVersion: "cell-organisation-v1", title: "Cellular organisation engine", localOnly: true },
  "3.2.10": { sourceId: "lifelens.cell-specialisation", sourceVersion: "cell-specialisation-v1", title: "Specialised-cell structure–function engine", localOnly: true },
};

function pair(seed: Seed): readonly PracticeQuestion[] {
  const make = (suffix: "a" | "b", prompt: string): PracticeQuestion => ({
    id: `practice-${seed.slug}-${suffix}`,
    outcome: seed.outcome,
    concept: seed.concept,
    representation: "text-selected-response",
    prompt,
    options: [
      { id: "correct", label: seed.answer, correct: true, explanation: `Correct. ${seed.help.worked}` },
      ...seed.distractors.map((item, index) => ({
        id: `distractor-${index + 1}`,
        label: item.label,
        correct: false,
        misconception: item.misconception,
        explanation: item.explanation,
      })),
    ],
    help: seed.help,
    provenance: PRACTICE_PROVENANCE_BY_OUTCOME[seed.outcome],
    scope: seed.scope,
  });
  return [
    make("a", seed.prompt),
    make("b", seed.claimPrompt),
  ];
}

const seeds: readonly Seed[] = [
  {
    outcome: "3.1.1", slug: "living-characteristics", concept: "characteristics of living things",
    answer: "A dormant seed may be alive even when no movement is visible.",
    distractors: [
      { label: "Anything that moves is necessarily alive.", misconception: "movement alone defines life", explanation: "Movement can be caused by wind, a motor or another external force." },
      { label: "An individual must visibly reproduce to count as living.", misconception: "every individual must reproduce", explanation: "Reproduction is considered at a life-cycle or population level; not every individual reproduces." },
    ],
    prompt: "Which statement uses the characteristics of living things most carefully?",
    claimPrompt: "A student says that a seed cannot be living because it is still. Which response is best supported by the released evidence activity?",
    help: { prompt: "Distinguish a visible action from the full set of life characteristics.", hint: "Dormancy does not by itself show that life processes have stopped.", worked: "A seed can be dormant and still alive; movement by itself is not a reliable test for life." },
    scope: { included: "Released living, once-living and never-living evidence cases.", excluded: "Virus boundary cases and unobserved life processes." },
  },
  {
    outcome: "3.1.2", slug: "classification-purpose", concept: "purpose of classification",
    answer: "Shared, evidence-based criteria help people identify and communicate about organisms consistently.",
    distractors: [
      { label: "Classification is only a way to make labels look neat.", misconception: "classification is merely labelling", explanation: "Classification also supports identification, comparison, communication and organising diversity." },
      { label: "Once a group is named, its criteria can never change.", misconception: "classification is permanently fixed", explanation: "Scientific classifications can be revised when evidence and conventions change." },
    ],
    prompt: "Why is scientific classification useful when many people work with a collection of organisms?",
    claimPrompt: "Two curators use different criteria for the same teaching collection. Which claim best explains why a shared system matters?",
    help: { prompt: "Think about identification, communication and comparison, not just labels.", hint: "A useful system makes its criteria explicit and evidence-based.", worked: "Shared criteria let people identify, organise and discuss organisms consistently, while remaining open to revision." },
    scope: { included: "Purpose and limits of a small written teaching collection.", excluded: "A claim that a classroom collection reconstructs all evolutionary relationships." },
  },
  {
    outcome: "3.1.3", slug: "taxonomy-binomial", concept: "taxonomic ranks and binomials",
    answer: "A binomial uses a capitalised genus followed by a lowercase specific epithet.",
    distractors: [
      { label: "The specific epithet can be used alone as the species name.", misconception: "specific epithet alone is a binomial", explanation: "A scientific binomial includes both the genus and specific epithet." },
      { label: "Common names are scientific binomials when they have two words.", misconception: "two-word common names are binomials", explanation: "Scientific binomials follow a defined genus-plus-specific-epithet convention." },
    ],
    prompt: "Which statement correctly describes a scientific binomial?",
    claimPrompt: "A learner writes a two-word common name and calls it a binomial. Which correction is accurate?",
    help: { prompt: "Recall the two parts and capitalisation convention of a binomial.", hint: "Genus comes first; the specific epithet comes second.", worked: "A binomial has two parts: capitalised genus followed by lowercase specific epithet." },
    scope: { included: "Released rank-order and binomial-formatting conventions.", excluded: "Claims that names or ranks never change." },
  },
  {
    outcome: "3.1.4", slug: "structural-comparison", concept: "structural observation and uncertainty",
    answer: "Record the visible structural feature and state uncertainty where the evidence does not show it.",
    distractors: [
      { label: "Infer an unseen feature from a superficial similarity.", misconception: "superficial similarity proves a relationship", explanation: "A visible resemblance is not evidence for an unseen feature or close relationship." },
      { label: "Treat a feature missing from the record as absent.", misconception: "missing evidence means absence", explanation: "A record can be incomplete; absence needs appropriate evidence." },
    ],
    prompt: "How should a comparison table handle a feature that is not visible in the curated evidence?",
    claimPrompt: "A learner wants to write that an unseen feature is absent. Which response follows the investigation’s evidence rule?",
    help: { prompt: "Separate what was observed from what was inferred.", hint: "Unknown evidence is not the same as evidence of absence.", worked: "Record visible features directly and label unobserved features as uncertain rather than turning missing evidence into absence." },
    scope: { included: "Curated visible structural features and stated uncertainty.", excluded: "A complete evolutionary analysis or unsupported relationship claim." },
  },
  {
    outcome: "3.1.5", slug: "habitat-adaptation", concept: "adaptation and habitat evidence",
    answer: "Link an observed inherited feature cautiously to a recorded environmental factor and evidence.",
    distractors: [
      { label: "An organism changes a trait because it needs it during the survey.", misconception: "need causes adaptation", explanation: "An individual does not acquire an inherited adaptation simply because it needs one." },
      { label: "Every trait seen in a habitat is proven adaptive immediately.", misconception: "every observed trait is adaptive", explanation: "A cautious report distinguishes observation from a supported adaptation explanation." },
    ],
    prompt: "Which report statement best explains an adaptation in the Lake Illawarra teaching investigation?",
    claimPrompt: "A report says that every observed trait was automatically an adaptation. Which revision is scientifically cautious?",
    help: { prompt: "Connect feature, condition and evidence without claiming more than the record shows.", hint: "Use cautious language such as may support or is suited to.", worked: "A sound report links an inherited feature to a documented condition using evidence and clear limitations." },
    scope: { included: "Released Lake Illawarra virtual observation points and sourced evidence notes.", excluded: "A replacement for fieldwork or a claim that every observation proves adaptation." },
  },
  {
    outcome: "3.1.6", slug: "dichotomous-key", concept: "dichotomous keys",
    answer: "Choose one of two mutually exclusive alternatives using an observable feature, then follow that path.",
    distractors: [
      { label: "Choose the picture clue that seems most familiar.", misconception: "a key is a picture quiz", explanation: "A dichotomous key uses stated, observable alternatives rather than familiarity." },
      { label: "Use a subjective or unseen feature if it feels likely.", misconception: "subjective or unseen features are acceptable", explanation: "A valid couplet needs observable, mutually exclusive alternatives." },
    ],
    prompt: "What makes a dichotomous-key couplet useful for identifying one of the released specimens?",
    claimPrompt: "A learner selects an organism by guessing an unseen feature. Which correction follows key conventions?",
    help: { prompt: "Focus on the two alternatives at one step of the key.", hint: "Each choice needs to be observable and distinguish the available specimens.", worked: "Follow observable, mutually exclusive alternatives one couplet at a time and check the resulting path." },
    scope: { included: "The finite released specimen set and observable-feature paths.", excluded: "Identification outside the key’s declared set." },
  },
  {
    outcome: "3.2.1", slug: "cell-theory", concept: "cell theory",
    answer: "Cells are the basic units of living things, and new cells come from pre-existing cells.",
    distractors: [
      { label: "All living things are one cell.", misconception: "cell theory means every organism is one cell", explanation: "Many organisms are multicellular and contain specialised cells." },
      { label: "Cells arise spontaneously when conditions are right.", misconception: "cells arise spontaneously", explanation: "Cell theory states that cells arise from pre-existing cells." },
    ],
    prompt: "Which statement is consistent with the released cell-theory model?",
    claimPrompt: "A learner says that a mitochondrion is a cell because it is small. Which cell-theory correction is best?",
    help: { prompt: "Recall the three introductory statements and the cell-versus-organelle distinction.", hint: "New cells come from existing cells; organelles are parts of cells.", worked: "Cell theory treats cells as basic living units, arising from pre-existing cells; a mitochondrion is an organelle, not a cell." },
    scope: { included: "Introductory three-statement cell theory and released scale model.", excluded: "Historical and molecular detail beyond this Year 7 model." },
  },
  {
    outcome: "3.2.2", slug: "plant-animal-structures", concept: "plant and animal cell structures",
    answer: "A plant cell model includes a cell wall, chloroplasts and a large central vacuole in addition to shared structures.",
    distractors: [
      { label: "Animal cells have chloroplasts for photosynthesis.", misconception: "animal cells have chloroplasts", explanation: "The released animal-cell model does not include chloroplasts." },
      { label: "A cell wall and cell membrane are the same structure.", misconception: "cell wall equals cell membrane", explanation: "A cell membrane is shared; a plant cell wall is an additional rigid outer layer." },
    ],
    prompt: "Which structure set distinguishes the released plant-cell model from the animal-cell model?",
    claimPrompt: "A diagram labels a cell wall as the plant cell’s membrane. Which correction is accurate?",
    help: { prompt: "Separate shared structures from plant-model structures.", hint: "Both models have a membrane, nucleus, cytoplasm and mitochondria.", worked: "Plant cells share several structures with animal cells but additionally have a cell wall, chloroplasts and large central vacuole in this model." },
    scope: { included: "Selected released plant and animal cell models.", excluded: "A claim that all real cells look exactly like the diagrams." },
  },
  {
    outcome: "3.2.3", slug: "organelle-function", concept: "organelle functions",
    answer: "Mitochondria release usable energy from food during cellular respiration.",
    distractors: [
      { label: "Mitochondria make glucose using light energy.", misconception: "mitochondria photosynthesise", explanation: "In the released model, chloroplasts carry out photosynthesis; mitochondria are linked to respiration." },
      { label: "The nucleus is the main site of cellular respiration.", misconception: "nucleus performs respiration", explanation: "The nucleus contains genetic information and coordinates cell activities in the introductory model." },
    ],
    prompt: "Which organelle-function statement matches the released model?",
    claimPrompt: "A learner swaps the roles of chloroplasts and mitochondria. Which correction is best?",
    help: { prompt: "Match each named structure to its released function.", hint: "Light-energy glucose production and usable-energy release are different processes.", worked: "Chloroplasts are linked to photosynthesis, while mitochondria release usable energy from food through cellular respiration." },
    scope: { included: "Released organelle-function mappings and model corrections.", excluded: "Detailed biochemical pathways or a claim that every cell contains every organelle." },
  },
  {
    outcome: "3.2.4", slug: "cell-comparison", concept: "similarities and differences between cells",
    answer: "Both released models have a membrane, nucleus, cytoplasm and mitochondria.",
    distractors: [
      { label: "Only the animal-cell model has a cell membrane.", misconception: "plant cells lack membranes", explanation: "Both released cell models include a cell membrane." },
      { label: "Both models include chloroplasts.", misconception: "chloroplasts are shared", explanation: "Chloroplasts are a plant-model structure in this comparison." },
    ],
    prompt: "Which comparison statement is supported by both released cell models?",
    claimPrompt: "A learner says that the presence of a membrane proves a model is animal. Which evidence-based correction is best?",
    help: { prompt: "Look for structures shared by both models before naming differences.", hint: "Membrane, nucleus, cytoplasm and mitochondria are shared in the released comparison.", worked: "Both models share membrane, nucleus, cytoplasm and mitochondria; plant-model differences include cell wall, chloroplasts and large central vacuole." },
    scope: { included: "Selected plant–animal model comparison.", excluded: "Generalisation to every real plant or animal cell." },
  },
  {
    outcome: "3.2.5", slug: "microscopy", concept: "microscope magnification and resolution",
    answer: "Total magnification is eyepiece magnification multiplied by objective magnification.",
    distractors: [
      { label: "Add the eyepiece and objective values.", misconception: "lens values are added", explanation: "Total magnification is found by multiplication, not addition." },
      { label: "More magnification always creates new reliable detail.", misconception: "magnification guarantees detail", explanation: "Resolution and source detail limit what can be reliably seen." },
    ],
    prompt: "How is total microscope magnification calculated in the released microscope model?",
    claimPrompt: "A learner claims that zooming further must reveal new organelles. Which correction is supported by the model?",
    help: { prompt: "Separate lens multiplication from the resolution limit.", hint: "Magnification enlarges; it does not create missing information.", worked: "Multiply eyepiece by objective for total magnification, while remembering that resolution and the source limit useful detail." },
    scope: { included: "Released virtual microscope calculation and resolution limits.", excluded: "A claim that source images replace a real microscope." },
  },
  {
    outcome: "3.2.6", slug: "cellular-processes", concept: "photosynthesis and cellular respiration",
    answer: "Photosynthesis uses carbon dioxide and water to make glucose and oxygen using light energy.",
    distractors: [
      { label: "Photosynthesis releases usable energy from glucose in mitochondria.", misconception: "photosynthesis equals respiration", explanation: "That describes cellular respiration in the released linked models." },
      { label: "Cellular respiration uses light energy in chloroplasts.", misconception: "respiration occurs in chloroplasts", explanation: "The released model links light energy and chloroplasts to photosynthesis." },
    ],
    prompt: "Which statement correctly describes photosynthesis in the released process model?",
    claimPrompt: "A learner reverses the reactants and products of photosynthesis. Which correction follows the linked models?",
    help: { prompt: "Track matter and energy through the two linked processes.", hint: "Photosynthesis makes glucose; cellular respiration uses glucose.", worked: "Photosynthesis uses light energy with carbon dioxide and water to make glucose and oxygen; respiration releases usable energy from glucose and oxygen." },
    scope: { included: "Released introductory linked photosynthesis and respiration models.", excluded: "Detailed chemical pathways and a claim that plant cells never respire." },
  },
  {
    outcome: "3.2.8", slug: "specialised-cells", concept: "specialised cell examples",
    answer: "A root-hair cell’s long extension increases surface area for absorbing water and minerals.",
    distractors: [
      { label: "A root-hair cell uses its long extension to pump blood.", misconception: "plant and animal functions are interchangeable", explanation: "Pumping blood is not the released function of a plant root-hair cell." },
      { label: "A root-hair cell is an organelle inside the root.", misconception: "cell is an organelle", explanation: "A root-hair cell is a specialised plant cell, not an organelle." },
    ],
    prompt: "Which statement accurately describes a released specialised-cell example?",
    claimPrompt: "A learner labels a root-hair cell as an organelle. Which correction is appropriate?",
    help: { prompt: "Name the cell, its structure and the job that structure supports.", hint: "A long extension can increase contact surface area.", worked: "The root-hair cell is a specialised plant cell whose long extension increases surface area for absorption." },
    scope: { included: "Released animal and plant specialised-cell case studies.", excluded: "A claim that a single visible feature proves all aspects of a cell’s function." },
  },
  {
    outcome: "3.2.9", slug: "cell-organisation", concept: "cellular organisation",
    answer: "Cells form tissues, tissues form organs, organs form organ systems, and organ systems form an organism.",
    distractors: [
      { label: "Cells form organelles, then tissues, then organisms.", misconception: "cells form organelles", explanation: "Organelles are structures inside cells, not groups made from cells." },
      { label: "Organs form cells, which then form tissues.", misconception: "organisation runs backwards", explanation: "The released hierarchy builds from cells upward to tissues, organs, organ systems and organism." },
    ],
    prompt: "Which sequence correctly orders biological organisation from smallest to largest?",
    claimPrompt: "A learner says that cells are made from organs. Which correction uses the released hierarchy?",
    help: { prompt: "Start with the cell and move to increasingly larger organised levels.", hint: "A tissue is a group of similar cells working together.", worked: "The hierarchy is cells → tissues → organs → organ systems → organism; organelles remain inside cells." },
    scope: { included: "Released animal and plant cellular-organisation chains.", excluded: "Claims that every example has the same named tissue or organ." },
  },
  {
    outcome: "3.2.10", slug: "structure-function", concept: "structure and function",
    answer: "A neuron’s long extension helps transmit signals over distance in the released model.",
    distractors: [
      { label: "A neuron has a long extension because every cell needs to move quickly.", misconception: "structure has a universal purpose", explanation: "The feature supports the neuron’s specific signal-transmission role, not every cell’s role." },
      { label: "A structural feature needs no connection to function.", misconception: "structure-function link is unnecessary", explanation: "The assessment requires a causal link between a named feature and a stated function." },
    ],
    prompt: "Which structure-function explanation is appropriately specific?",
    claimPrompt: "A learner writes only that a cell is shaped that way because it needs to be. Which improvement meets the released explanation standard?",
    help: { prompt: "State a named feature, the function and how the feature supports it.", hint: "Avoid circular statements such as ‘it needs to be shaped that way’.", worked: "A valid explanation names a structure and explains how it supports a particular function, such as a neuron’s long extension supporting signal transmission." },
    scope: { included: "Released specialised-cell structure–function explanations.", excluded: "A claim that diagrams show every feature of every real cell." },
  },
];

export const PRACTICE_QUESTION_BANK: PracticeQuestionBank = {
  schema: PRACTICE_QUESTION_BANK_SCHEMA,
  version: PRACTICE_QUESTION_BANK_VERSION,
  questions: seeds.flatMap(pair),
};

export function questionForPracticeId(id: string): PracticeQuestion | undefined {
  return PRACTICE_QUESTION_BANK.questions.find((question) => question.id === id);
}

export function validatePracticeQuestionBank(
  value: unknown,
  scope: Readonly<{ automated: readonly string[]; excluded: readonly string[] }> = { automated: AUTOMATED_PRACTICE_OUTCOMES, excluded: DEFERRED_OR_REVIEW_ONLY_OUTCOMES },
): readonly string[] {
  const errors: string[] = [];
  if (!plainRecord(value) || !exactKeys(value, ["schema", "version", "questions"])) return ["Question bank has unsupported or missing fields."];
  if (value.schema !== PRACTICE_QUESTION_BANK_SCHEMA || value.version !== PRACTICE_QUESTION_BANK_VERSION) errors.push("Question bank schema or version is not released.");
  if (!practiceOutcomeSetsAreDisjoint(scope.automated, scope.excluded)) errors.push("Automated-practice outcomes must be disjoint from deferred, evidence-only and teacher-review-only outcomes.");
  if (!Array.isArray(value.questions) || value.questions.length === 0) return [...errors, "Question bank must contain questions."];
  const ids = new Set<string>();
  for (const [index, question] of value.questions.entries()) validateQuestion(question, index, ids, errors, scope.automated);
  for (const outcome of scope.automated) {
    const questions = value.questions.filter((item): item is Record<string, unknown> => plainRecord(item) && item.outcome === outcome);
    if (questions.length < 2) errors.push(`Outcome ${outcome} needs at least two released local-practice questions.`);
  }
  return errors;
}

export function isPracticeOutcome(value: unknown): value is PracticeOutcome {
  return typeof value === "string" && (AUTOMATED_PRACTICE_OUTCOMES as readonly string[]).includes(value);
}
export function practiceOutcomeSetsAreDisjoint(automated: readonly string[], excluded: readonly string[]): boolean {
  return new Set(automated).size === automated.length && new Set(excluded).size === excluded.length && !automated.some((outcome) => excluded.includes(outcome));
}

function validateQuestion(value: unknown, index: number, ids: Set<string>, errors: string[], automated: readonly string[]): void {
  const label = `Question ${index + 1}`;
  if (!plainRecord(value) || !exactKeys(value, ["id", "outcome", "concept", "representation", "prompt", "options", "help", "provenance", "scope"])) {
    errors.push(`${label} has unsupported or missing fields.`); return;
  }
  if (typeof value.id !== "string" || !/^practice-[a-z0-9-]{5,120}$/.test(value.id)) errors.push(`${label} has an invalid ID.`);
  else if (ids.has(value.id)) errors.push(`${label} duplicates question ID ${value.id}.`); else ids.add(value.id);
  if (!isPracticeOutcome(value.outcome) || !automated.includes(value.outcome)) errors.push(`${label} targets an unimplemented, deferred, evidence-only or teacher-review-only outcome.`);
  if (!bounded(value.concept, 3, 180) || !bounded(value.prompt, 12, 1200)) errors.push(`${label} needs bounded concept and prompt text.`);
  if (!(NON_VISUAL_REPRESENTATIONS as readonly string[]).includes(String(value.representation))) errors.push(`${label} must declare a released nonvisual representation.`);
  validateOptions(value.options, label, errors);
  validateHelp(value.help, label, errors);
  validateProvenance(value.provenance, value.outcome, label, errors);
  validateScope(value.scope, label, errors);
}

function validateOptions(value: unknown, label: string, errors: string[]): void {
  if (!Array.isArray(value) || value.length < 3 || value.length > 5) { errors.push(`${label} needs three to five options.`); return; }
  let correct = 0; const ids = new Set<string>();
  for (const option of value) {
    if (!plainRecord(option)) { errors.push(`${label} has a malformed option.`); continue; }
    const expected = option.correct === false ? ["id", "label", "correct", "misconception", "explanation"] : ["id", "label", "correct", "explanation"];
    if (!exactKeys(option, expected) || typeof option.correct !== "boolean" || !bounded(option.id, 2, 80) || !bounded(option.label, 2, 500) || !bounded(option.explanation, 8, 800)) { errors.push(`${label} has an invalid option.`); continue; }
    if (ids.has(option.id)) errors.push(`${label} repeats an option ID.`); else ids.add(option.id);
    if (option.correct) correct += 1;
    else if (!bounded(option.misconception, 4, 300)) errors.push(`${label} has a distractor without a misconception explanation.`);
  }
  if (correct !== 1) errors.push(`${label} must have exactly one correct option.`);
}

function validateHelp(value: unknown, label: string, errors: string[]): void {
  if (!plainRecord(value) || !exactKeys(value, ["prompt", "hint", "worked"]) || !bounded(value.prompt, 8, 800) || !bounded(value.hint, 8, 800) || !bounded(value.worked, 12, 1200)) errors.push(`${label} needs prompt, hint and worked help metadata.`);
}
function validateProvenance(value: unknown, outcome: unknown, label: string, errors: string[]): void {
  if (!plainRecord(value) || !exactKeys(value, ["sourceId", "sourceVersion", "title", "localOnly"]) || !bounded(value.sourceId, 4, 160) || !bounded(value.sourceVersion, 1, 160) || !bounded(value.title, 8, 300) || value.localOnly !== true) { errors.push(`${label} needs local-only provenance metadata.`); return; }
  const expected = isPracticeOutcome(outcome) ? PRACTICE_PROVENANCE_BY_OUTCOME[outcome] : undefined;
  if (!expected || value.sourceId !== expected.sourceId || value.sourceVersion !== expected.sourceVersion || value.title !== expected.title) errors.push(`${label} provenance must match the released underlying source, engine or configuration for its outcome.`);
}
function validateScope(value: unknown, label: string, errors: string[]): void {
  if (!plainRecord(value) || !exactKeys(value, ["included", "excluded"]) || !bounded(value.included, 8, 800) || !bounded(value.excluded, 8, 800)) errors.push(`${label} needs explicit included and excluded scope metadata.`);
}
function bounded(value: unknown, min: number, max: number): value is string { return typeof value === "string" && Array.from(value.trim()).length >= min && Array.from(value).length <= max; }
function plainRecord(value: unknown): value is Record<string, unknown> { try { return typeof value === "object" && value !== null && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype; } catch { return false; } }
function exactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean { const actual = Object.keys(value).sort(); const expected = [...keys].sort(); return actual.length === expected.length && actual.every((key, index) => key === expected[index]); }
