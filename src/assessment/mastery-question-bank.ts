/**
 * Fixed, local-only Mastery Challenge bank. It is intentionally separate from
 * Progress: a browser cannot establish identity, supervision or a grade.
 * Every template has a deterministic validator and is based on an implemented
 * route or its structured non-visual alternative.
 */
export const MASTERY_BANK_SCHEMA = "lifelens.mastery-bank" as const;
export const MASTERY_BANK_VERSION = 1 as const;

export type MasteryRepresentation =
  | "selected-response"
  | "diagram-description"
  | "data-interpretation"
  | "variable-selection"
  | "short-explanation"
  | "ordered-sequence"
  | "multi-select";
export type MasteryAnswerKind = "choice" | "text" | "order" | "multi";
/**
 * The visible model that accompanies a question.  This is deliberately kept
 * separate from the answer so that a screen-reader user receives the same
 * released evidence, rather than a decorative image or a metadata label.
 */
export type MasteryRepresentationArtifact = Readonly<{
  visualType: "diagram" | "table" | "variables" | "explanation";
  title: string;
  summary: string;
  entries: readonly Readonly<{ label: string; value: string }>[];
}>;
export type MasteryTemplate = Readonly<{
  id: string;
  outcome: string;
  concept: string;
  difficulty: "foundation" | "apply" | "explain";
  representation: MasteryRepresentation;
  answerKind: MasteryAnswerKind;
  prompt: string;
  representationArtifact?: MasteryRepresentationArtifact;
  choices: readonly Readonly<{
    id: string;
    label: string;
    explanation: string;
  }>[];
  correct: readonly string[];
  acceptableText?: readonly string[];
  misconception: string;
  help: Readonly<{ prompt: string; hint: string; worked: string }>;
  provenance: Readonly<{
    sourceId: string;
    sourceVersion: string;
    route: string;
  }>;
  scope: Readonly<{ included: string; excluded: string }>;
}>;

type Seed = Readonly<{
  outcome: string;
  slug: string;
  concept: string;
  representation: MasteryRepresentation;
  answerKind: MasteryAnswerKind;
  prompt: string;
  correct: readonly string[];
  choices?: readonly string[];
  misconception: string;
  sourceId: string;
  route: string;
}>;

const sourceVersion = "stage-6-mastery-v1";
const generalScope = {
  included: "Implemented Year 7 route models and stated limitations.",
  excluded:
    "Deferred cultural classification (3.1.7), identity claims, grades and teacher verification.",
} as const;

/**
 * Concrete, source-scoped evidence models for every non-selected-response
 * representation. They are rendered as native HTML (including a semantic
 * table or list) and have a text summary. They never contain the answer key.
 */
const representationArtifacts: Readonly<
  Record<string, MasteryRepresentationArtifact>
> = {
  "once-living-leaf": {
    visualType: "diagram",
    title: "Detached-leaf evidence diagram",
    summary:
      "The released diagram records a dry leaf separated from its plant and states that no cells are functioning in this specimen.",
    entries: [
      { label: "Specimen", value: "Dry leaf" },
      { label: "Connection", value: "Detached from plant" },
      { label: "Recorded cell activity", value: "No cells functioning" },
    ],
  },
  "observed-or-inferred": {
    visualType: "diagram",
    title: "Evidence-note diagram",
    summary:
      "The diagram marks the visible feature as six legs. It does not label a classification conclusion as an observation.",
    entries: [
      { label: "Visible feature", value: "Six legs" },
      { label: "Evidence status", value: "Recorded directly" },
      { label: "Not shown", value: "A taxonomic conclusion" },
    ],
  },
  "plant-structures": {
    visualType: "diagram",
    title: "Simplified plant-cell structure diagram",
    summary:
      "The simplified plant-cell model shows a cell membrane, cell wall, chloroplasts and one large central vacuole. It is a model, not a microscope image.",
    entries: [
      { label: "Boundary", value: "Cell membrane and cell wall" },
      { label: "Energy structure", value: "Chloroplasts" },
      { label: "Storage space", value: "Large central vacuole" },
    ],
  },
  "process-location": {
    visualType: "diagram",
    title: "Cell-process location diagram",
    summary:
      "The released process model links light-energy glucose production with a chloroplast. It does not place this process in a mitochondrion or nucleus.",
    entries: [
      { label: "Energy input", value: "Light energy" },
      { label: "Process", value: "Glucose production" },
      { label: "Linked structure", value: "Chloroplast" },
    ],
  },
  "specialised-evidence": {
    visualType: "diagram",
    title: "Specialised-cell feature diagram",
    summary:
      "The cell description shows a long extension used for carrying signals over distance. The diagram is a source-linked teaching model.",
    entries: [
      { label: "Observed feature", value: "Long extension" },
      { label: "Declared role", value: "Carry signals over distance" },
      { label: "Model boundary", value: "Teaching model, not a slide observation" },
    ],
  },
  "lowest-shared-rank": {
    visualType: "table",
    title: "Two-path taxonomy table",
    summary:
      "Both records match through class and first differ at order. The table is a small comparison record, not evidence of relatedness beyond its listed ranks.",
    entries: [
      { label: "Kingdom", value: "Animalia | Animalia" },
      { label: "Phylum", value: "Chordata | Chordata" },
      { label: "Class", value: "Mammalia | Mammalia" },
      { label: "Order", value: "Diprotodontia | Carnivora" },
    ],
  },
  "function-map": {
    visualType: "table",
    title: "Organelle function-map table",
    summary:
      "The function map separates DNA coordination, cellular respiration and light-energy glucose production. It is a simplified structure–function model.",
    entries: [
      { label: "Contains DNA; coordinates activities", value: "One structure" },
      { label: "Cellular respiration", value: "A different structure" },
      { label: "Light-energy glucose production", value: "A plant-cell structure" },
    ],
  },
  magnification: {
    visualType: "table",
    title: "Microscope lens data table",
    summary:
      "The model lists a 10× eyepiece and a 40× objective. Total magnification is found by multiplying the two lens values.",
    entries: [
      { label: "Eyepiece", value: "10×" },
      { label: "Objective", value: "40×" },
      { label: "Rule", value: "Multiply lens magnifications" },
    ],
  },
  "fov-data": {
    visualType: "table",
    title: "Field-of-view comparison table",
    summary:
      "The released comparison shows a larger field of view at lower objective magnification and a smaller field of view at higher objective magnification.",
    entries: [
      { label: "Lower objective magnification", value: "More area visible" },
      { label: "Higher objective magnification", value: "Less area visible" },
      { label: "Model limit", value: "No exact size estimate without calibration" },
    ],
  },
  "adaptation-factor": {
    visualType: "variables",
    title: "Adaptation-report variable organiser",
    summary:
      "The organiser separates the recorded feature, shallow-water condition and cautious support claim. It does not claim that an organism changed because it needed to.",
    entries: [
      { label: "Recorded feature", value: "Webbed feet" },
      { label: "Environmental condition", value: "Shallow water" },
      { label: "Careful link", value: "May support movement" },
    ],
  },
  "practical-variables": {
    visualType: "variables",
    title: "Prepared-slide comparison organiser",
    summary:
      "The organiser compares two cell types while holding the microscope magnification the same for both observations. It is preparation for, not a replacement for, supervised practical work.",
    entries: [
      { label: "Changed item", value: "Cell type being compared" },
      { label: "Held the same", value: "Microscope magnification" },
      { label: "Result", value: "Recorded observation pattern" },
    ],
  },
  "virus-boundary": { visualType: "explanation", title: "Careful classification response frame", summary: "Use the released activity’s cautious label for an acellular, host-dependent virus rather than forcing it into a simple category.", entries: [{ label: "Evidence", value: "Acellular and host-dependent" }, { label: "Response form", value: "Use the activity’s careful label" }, { label: "Avoid", value: "A universal claim about life" }] },
  "revisable-system": { visualType: "explanation", title: "Scientific-system response frame", summary: "New evidence can change a scientific classification. Use one precise word from the released route.", entries: [{ label: "New evidence", value: "May require a classification update" }, { label: "Response form", value: "One precise scientific word" }, { label: "Avoid", value: "A claim that labels can never change" }] },
  "compare-explanation": { visualType: "explanation", title: "Evidence-status response frame", summary: "If a feature is not shown by this curated record, the released route asks for a careful evidence-status term rather than an absence claim.", entries: [{ label: "Record", value: "Feature not shown" }, { label: "Response form", value: "One evidence-status word" }, { label: "Avoid", value: "Claiming the feature is absent" }] },
  "report-limitation": { visualType: "explanation", title: "Habitat-report response frame", summary: "A single virtual observation cannot establish every condition or every organism response. Identify the report section that preserves this boundary.", entries: [{ label: "Evidence", value: "One virtual observation" }, { label: "Response form", value: "One report-section word" }, { label: "Avoid", value: "A universal adaptation claim" }] },
  "organelle-not-cell": { visualType: "explanation", title: "Cell-scale response frame", summary: "A mitochondrion is a structure inside a cell. Supply the released scale term, not the name of the whole cell.", entries: [{ label: "Object", value: "Mitochondrion" }, { label: "Location", value: "Inside a cell" }, { label: "Response form", value: "One scale term" }] },
  "membrane-role": { visualType: "explanation", title: "Cell-boundary response frame", summary: "The model describes the cell membrane as controlling a boundary. Complete the precise phrase used by the released route.", entries: [{ label: "Structure", value: "Cell membrane" }, { label: "Role", value: "Controls a selective …" }, { label: "Avoid", value: "Equating it with a cell wall" }] },
  "model-limitation": { visualType: "explanation", title: "Model-limitation response frame", summary: "A released plant or animal cell diagram represents selected features; it is not a photograph of every real cell.", entries: [{ label: "Representation", value: "Simplified cell diagram" }, { label: "Response form", value: "One word about representation" }, { label: "Avoid", value: "Treating it as every real cell" }] },
  "drawing-boundary": { visualType: "explanation", title: "Scientific-drawing response frame", summary: "When an observed feature is unsure, the structured drawing alternative asks for a word that preserves the evidence boundary.", entries: [{ label: "Observation", value: "Feature is unsure" }, { label: "Response form", value: "One evidence word" }, { label: "Avoid", value: "Pretending certainty" }] },
  "division-labour": { visualType: "explanation", title: "Specialisation explanation frame", summary: "Multicellular organisms contain cells with different jobs. Enter the released phrase for that organised arrangement.", entries: [{ label: "Organism", value: "Multicellular" }, { label: "Pattern", value: "Different cell jobs" }, { label: "Response form", value: "A named organisation phrase" }] },
  "dossier-review": { visualType: "explanation", title: "Dossier-evidence response frame", summary: "The dossier’s local source links support learning, but a browser check cannot turn them into teacher verification. Enter the named review status.", entries: [{ label: "Source links", value: "Available locally" }, { label: "Verification", value: "Requires a teacher" }, { label: "Response form", value: "Named review status" }] },
};

function template(seed: Seed, index: number): MasteryTemplate {
  const choices = (seed.choices ?? []).map((label, choiceIndex) => ({
    id: `option-${choiceIndex + 1}`,
    label,
    explanation: seed.correct.includes(label)
      ? `Correct. ${seed.concept} is supported by the released model.`
      : `Not yet. This reflects the misconception: ${seed.misconception}.`,
  }));
  return {
    id: `mastery-${String(index + 1).padStart(2, "0")}-${seed.slug}`,
    outcome: seed.outcome,
    concept: seed.concept,
    difficulty:
      seed.representation === "short-explanation"
        ? "explain"
        : seed.representation === "data-interpretation" ||
            seed.representation === "variable-selection"
          ? "apply"
          : "foundation",
    representation: seed.representation,
    answerKind: seed.answerKind,
    prompt: seed.prompt,
    ...(representationArtifacts[seed.slug]
      ? { representationArtifact: representationArtifacts[seed.slug] }
      : {}),
    choices,
    correct: seed.correct,
    ...(seed.answerKind === "text" ? { acceptableText: seed.correct } : {}),
    misconception: seed.misconception,
    help: {
      prompt: `Return to the released ${seed.concept} model and identify the evidence named in the question.`,
      hint: `Use only the stated model evidence; do not infer a feature that was not observed.`,
      worked: `The accepted response is constrained by the released ${seed.concept} model. Check the named relationship, unit or sequence before answering independently.`,
    },
    provenance: { sourceId: seed.sourceId, sourceVersion, route: seed.route },
    scope: generalScope,
  };
}

// 53 fixed prompt templates. The representation set deliberately includes
// diagram descriptions, data/variable tasks and short explanations; it is not
// a multiple-choice-only bank.
const seeds: readonly Seed[] = [
  {
    outcome: "3.1.1",
    slug: "dormant-seed",
    concept: "living evidence",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "A seed is still. Which conclusion is supported?",
    correct: ["It may be alive while dormant."],
    choices: [
      "It may be alive while dormant.",
      "It is non-living because it does not move.",
      "It is once-living.",
    ],
    misconception: "movement alone defines life",
    sourceId: "lifelens.living-evidence",
    route: "/living/evidence",
  },
  {
    outcome: "3.1.1",
    slug: "once-living-leaf",
    concept: "living evidence",
    representation: "diagram-description",
    answerKind: "choice",
    prompt:
      "A diagram description says 'dry leaf detached from a plant, no cells functioning'. Which category fits?",
    correct: ["Once living"],
    choices: ["Living", "Once living", "Never living"],
    misconception: "once-living and non-living are the same",
    sourceId: "lifelens.living-evidence",
    route: "/living/evidence",
  },
  {
    outcome: "3.1.1",
    slug: "life-evidence",
    concept: "living evidence",
    representation: "multi-select",
    answerKind: "multi",
    prompt:
      "Select the observations that are useful evidence for life in a bacterium.",
    correct: ["Cellular organisation", "Energy use"],
    choices: [
      "Cellular organisation",
      "Energy use",
      "It is moving in a video",
      "It has a familiar shape",
    ],
    misconception: "a single visible action proves life",
    sourceId: "lifelens.living-evidence",
    route: "/living/evidence",
  },
  {
    outcome: "3.1.1",
    slug: "virus-boundary",
    concept: "living evidence",
    representation: "short-explanation",
    answerKind: "text",
    prompt: "Type the careful label used for a virus in the released activity.",
    correct: ["boundary case", "extension case"],
    misconception: "a virus settles every definition of life",
    sourceId: "lifelens.living-evidence",
    route: "/living/evidence",
  },
  {
    outcome: "3.1.2",
    slug: "shared-criteria",
    concept: "classification purpose",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "Why do shared evidence-based criteria help a collection manager?",
    correct: ["They support consistent identification and communication."],
    choices: [
      "They support consistent identification and communication.",
      "They make labels permanent.",
      "They remove the need for observations.",
    ],
    misconception: "classification is only neat labelling",
    sourceId: "lifelens.classification-purpose-engine",
    route: "/classify/purpose",
  },
  {
    outcome: "3.1.2",
    slug: "revisable-system",
    concept: "classification purpose",
    representation: "short-explanation",
    answerKind: "text",
    prompt:
      "Type one word describing a scientific classification when new evidence is considered.",
    correct: ["revisable"],
    misconception: "classification can never change",
    sourceId: "lifelens.classification-purpose-engine",
    route: "/classify/purpose",
  },
  {
    outcome: "3.1.3",
    slug: "rank-order",
    concept: "taxonomy hierarchy",
    representation: "ordered-sequence",
    answerKind: "order",
    prompt: "Put these ranks from broadest to narrowest.",
    correct: ["kingdom", "phylum", "class", "order"],
    choices: ["kingdom", "phylum", "class", "order"],
    misconception: "rank order is arbitrary",
    sourceId: "lifelens.taxonomy-path-and-binomial",
    route: "/classify/taxonomy",
  },
  {
    outcome: "3.1.3",
    slug: "binomial-case",
    concept: "binomial formatting",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "Which formatting follows the released binomial rule?",
    correct: ["Macropus giganteus"],
    choices: ["Macropus giganteus", "macropus Giganteus", "giganteus"],
    misconception: "a specific epithet alone is a binomial",
    sourceId: "lifelens.taxonomy-path-and-binomial",
    route: "/classify/taxonomy",
  },
  {
    outcome: "3.1.3",
    slug: "lowest-shared-rank",
    concept: "taxonomy hierarchy",
    representation: "data-interpretation",
    answerKind: "choice",
    prompt:
      "Two organisms share kingdom, phylum and class but differ at order. What is their lowest shared rank?",
    correct: ["Class"],
    choices: ["Kingdom", "Class", "Order"],
    misconception: "the first different rank is shared",
    sourceId: "lifelens.taxonomy-path-and-binomial",
    route: "/classify/taxonomy",
  },
  {
    outcome: "3.1.4",
    slug: "unknown-feature",
    concept: "structural comparison",
    representation: "selected-response",
    answerKind: "choice",
    prompt:
      "A feature is not visible in the curated record. What should the table say?",
    correct: ["Unknown from this evidence"],
    choices: [
      "Unknown from this evidence",
      "Absent",
      "Present because a similar organism has it",
    ],
    misconception: "missing evidence is absence",
    sourceId: "lifelens.classification-compare-provenance",
    route: "/classify/compare",
  },
  {
    outcome: "3.1.4",
    slug: "observed-or-inferred",
    concept: "structural comparison",
    representation: "diagram-description",
    answerKind: "choice",
    prompt:
      "A diagram description explicitly shows six legs. Is 'six legs' observed or inferred?",
    correct: ["Observed"],
    choices: ["Observed", "Inferred", "A classification decision"],
    misconception: "all claims on a model are observations",
    sourceId: "lifelens.classification-compare-provenance",
    route: "/classify/compare",
  },
  {
    outcome: "3.1.4",
    slug: "compare-explanation",
    concept: "structural comparison",
    representation: "short-explanation",
    answerKind: "text",
    prompt:
      "Type the evidence-status word for a feature not shown by the record.",
    correct: ["unknown", "uncertain"],
    misconception: "uncertainty is a wrong answer",
    sourceId: "lifelens.classification-compare-provenance",
    route: "/classify/compare",
  },
  {
    outcome: "3.1.5",
    slug: "adaptation-factor",
    concept: "habitat adaptation",
    representation: "variable-selection",
    answerKind: "choice",
    prompt:
      "A report links webbed feet to movement in shallow water. What environmental factor is being considered?",
    correct: ["Shallow-water conditions"],
    choices: [
      "Shallow-water conditions",
      "A need to change during the survey",
      "A guaranteed benefit for every trait",
    ],
    misconception: "organisms acquire traits because they need them",
    sourceId: "lifelens.lake-illawarra-report",
    route: "/habitat/investigate",
  },
  {
    outcome: "3.1.5",
    slug: "cautious-adaptation",
    concept: "habitat adaptation",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "Choose the cautious adaptation wording.",
    correct: [
      "This inherited feature may support survival in the recorded conditions.",
    ],
    choices: [
      "This inherited feature may support survival in the recorded conditions.",
      "The organism changed the feature because it needed it.",
      "Every feature observed is proven adaptive.",
    ],
    misconception: "teleology",
    sourceId: "lifelens.lake-illawarra-report",
    route: "/habitat/investigate",
  },
  {
    outcome: "3.1.5",
    slug: "report-limitation",
    concept: "habitat adaptation",
    representation: "short-explanation",
    answerKind: "text",
    prompt:
      "Type the section that makes a habitat report cautious about what one virtual observation can show.",
    correct: ["limitation", "limitations"],
    misconception: "one observation proves a general rule",
    sourceId: "lifelens.lake-illawarra-report",
    route: "/habitat/investigate",
  },
  {
    outcome: "3.1.6",
    slug: "key-couplet",
    concept: "dichotomous key",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "What must a useful key couplet provide?",
    correct: ["Two observable mutually exclusive alternatives"],
    choices: [
      "Two observable mutually exclusive alternatives",
      "Two favourite pictures",
      "A hidden feature and a guess",
    ],
    misconception: "keys are picture quizzes",
    sourceId: "lifelens.key-provenance",
    route: "/classify/keys",
  },
  {
    outcome: "3.1.6",
    slug: "key-repair",
    concept: "dichotomous key",
    representation: "multi-select",
    answerKind: "multi",
    prompt:
      "Select the two repairs for a key that says 'small' versus 'large' with no measurement.",
    correct: ["Add a measured threshold", "Use an observable feature"],
    choices: [
      "Add a measured threshold",
      "Use an observable feature",
      "Use geographic location",
      "Keep the subjective words",
    ],
    misconception: "subjective thresholds are precise",
    sourceId: "lifelens.key-provenance",
    route: "/classify/keys",
  },
  {
    outcome: "3.1.6",
    slug: "key-path",
    concept: "dichotomous key",
    representation: "ordered-sequence",
    answerKind: "order",
    prompt: "Order the key process.",
    correct: [
      "observe feature",
      "choose one alternative",
      "follow path",
      "identify specimen",
    ],
    choices: [
      "observe feature",
      "choose one alternative",
      "follow path",
      "identify specimen",
    ],
    misconception: "guess identity before following evidence",
    sourceId: "lifelens.key-provenance",
    route: "/classify/keys",
  },
  {
    outcome: "3.2.1",
    slug: "cell-theory",
    concept: "cell theory",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "Which is a cell-theory statement in the released model?",
    correct: ["New cells arise from pre-existing cells."],
    choices: [
      "New cells arise from pre-existing cells.",
      "Cells arise spontaneously.",
      "Every organism has one cell.",
    ],
    misconception: "spontaneous cell generation",
    sourceId: "lifelens.cell-theory-provenance",
    route: "/cells/theory-scale",
  },
  {
    outcome: "3.2.1",
    slug: "scale-order",
    concept: "cell theory scale",
    representation: "ordered-sequence",
    answerKind: "order",
    prompt: "Order these from largest to smallest.",
    correct: ["organism", "organ", "tissue", "cell", "organelle"],
    choices: ["organism", "organ", "tissue", "cell", "organelle"],
    misconception: "organelles are cells",
    sourceId: "lifelens.cell-theory-provenance",
    route: "/cells/theory-scale",
  },
  {
    outcome: "3.2.1",
    slug: "organelle-not-cell",
    concept: "cell theory",
    representation: "short-explanation",
    answerKind: "text",
    prompt: "Type what a mitochondrion is, rather than a cell.",
    correct: ["organelle", "an organelle"],
    misconception: "small parts are cells",
    sourceId: "lifelens.cell-theory-provenance",
    route: "/cells/theory-scale",
  },
  {
    outcome: "3.2.2",
    slug: "plant-structures",
    concept: "cell-type comparison",
    representation: "diagram-description",
    answerKind: "multi",
    prompt:
      "A plant-cell diagram description includes shared structures plus extra structures. Select the extra plant-model structures.",
    correct: ["Cell wall", "Chloroplasts", "Large central vacuole"],
    choices: [
      "Cell wall",
      "Chloroplasts",
      "Large central vacuole",
      "Cell membrane",
    ],
    misconception: "plant cells lack a membrane",
    sourceId: "lifelens.plant-animal-compare",
    route: "/cells/compare",
  },
  {
    outcome: "3.2.2",
    slug: "bacteria-nucleus",
    concept: "cell-type comparison",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "Which statement matches the released bacterial comparison?",
    correct: ["Bacteria lack a membrane-bound nucleus."],
    choices: [
      "Bacteria lack a membrane-bound nucleus.",
      "Bacteria are tiny animal cells.",
      "Bacteria have chloroplasts by default.",
    ],
    misconception: "bacteria are tiny animal cells",
    sourceId: "lifelens.plant-animal-compare",
    route: "/cells/compare",
  },
  {
    outcome: "3.2.3",
    slug: "organelle-match",
    concept: "organelle function",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "Which structure-function match is correct?",
    correct: ["Mitochondrion — cellular respiration"],
    choices: [
      "Mitochondrion — cellular respiration",
      "Chloroplast — signal transmission",
      "Nucleus — photosynthesis",
    ],
    misconception: "organelle functions can be swapped",
    sourceId: "lifelens.organelles-functions",
    route: "/cells/organelles",
  },
  {
    outcome: "3.2.3",
    slug: "membrane-role",
    concept: "organelle function",
    representation: "short-explanation",
    answerKind: "text",
    prompt: "Type the introductory role of a cell membrane: selective ____.",
    correct: ["boundary", "a selective boundary"],
    misconception: "cell wall and membrane are identical",
    sourceId: "lifelens.organelles-functions",
    route: "/cells/organelles",
  },
  {
    outcome: "3.2.3",
    slug: "function-map",
    concept: "organelle function",
    representation: "data-interpretation",
    answerKind: "choice",
    prompt:
      "A function map says 'contains DNA and coordinates activities'. Which structure fits?",
    correct: ["Nucleus"],
    choices: ["Nucleus", "Mitochondrion", "Chloroplast"],
    misconception: "the nucleus is the site of respiration",
    sourceId: "lifelens.organelles-functions",
    route: "/cells/organelles",
  },
  {
    outcome: "3.2.4",
    slug: "shared-structures",
    concept: "cell comparison",
    representation: "multi-select",
    answerKind: "multi",
    prompt:
      "Select structures shared by both released plant and animal models.",
    correct: ["Cell membrane", "Nucleus", "Cytoplasm", "Mitochondria"],
    choices: [
      "Cell membrane",
      "Nucleus",
      "Cytoplasm",
      "Mitochondria",
      "Chloroplasts",
    ],
    misconception: "chloroplasts are shared",
    sourceId: "lifelens.plant-animal-compare",
    route: "/cells/compare",
  },
  {
    outcome: "3.2.4",
    slug: "model-limitation",
    concept: "cell comparison",
    representation: "short-explanation",
    answerKind: "text",
    prompt:
      "Type one word that describes why the released cell diagrams are not every real cell: they are ____.",
    correct: ["models", "simplified models"],
    misconception: "a diagram is a photograph of every cell",
    sourceId: "lifelens.plant-animal-compare",
    route: "/cells/compare",
  },
  {
    outcome: "3.2.5",
    slug: "magnification",
    concept: "microscope operation",
    representation: "data-interpretation",
    answerKind: "choice",
    prompt:
      "A 10× eyepiece and 40× objective are selected. What is total magnification?",
    correct: ["400×"],
    choices: ["400×", "50×", "30×"],
    misconception: "lens magnifications are added",
    sourceId: "lifelens.microscope-evidence",
    route: "/microscope",
  },
  {
    outcome: "3.2.5",
    slug: "focus-safety",
    concept: "microscope operation",
    representation: "selected-response",
    answerKind: "choice",
    prompt:
      "At high power, which focus control is safely used in the released model?",
    correct: ["Fine focus"],
    choices: ["Fine focus", "Coarse focus", "Neither control"],
    misconception: "coarse focus is safe at any objective",
    sourceId: "lifelens.microscope-evidence",
    route: "/microscope",
  },
  {
    outcome: "3.2.5",
    slug: "fov-data",
    concept: "microscope scale",
    representation: "data-interpretation",
    answerKind: "choice",
    prompt:
      "As objective magnification increases in the model, what happens to field of view?",
    correct: ["It decreases."],
    choices: ["It decreases.", "It increases.", "It never changes."],
    misconception: "higher power shows more area",
    sourceId: "lifelens.microscope-evidence",
    route: "/microscope",
  },
  {
    outcome: "3.2.5",
    slug: "centre-first",
    concept: "microscope operation",
    representation: "ordered-sequence",
    answerKind: "order",
    prompt: "Order the safe move to higher power.",
    correct: ["centre specimen", "change objective", "use fine focus"],
    choices: ["centre specimen", "change objective", "use fine focus"],
    misconception: "change objective before centring",
    sourceId: "lifelens.microscope-evidence",
    route: "/microscope",
  },
  {
    outcome: "3.2.6",
    slug: "photosynthesis-inputs",
    concept: "photosynthesis",
    representation: "multi-select",
    answerKind: "multi",
    prompt:
      "Select the matter inputs named in the released photosynthesis model.",
    correct: ["Carbon dioxide", "Water"],
    choices: ["Carbon dioxide", "Water", "Glucose", "Oxygen"],
    misconception: "photosynthesis uses glucose and oxygen",
    sourceId: "lifelens.cell-processes",
    route: "/cells/processes",
  },
  {
    outcome: "3.2.6",
    slug: "respiration-link",
    concept: "cellular respiration",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "Which statement is supported?",
    correct: [
      "Plants carry out cellular respiration as well as photosynthesis.",
    ],
    choices: [
      "Plants carry out cellular respiration as well as photosynthesis.",
      "Plants obtain food from soil.",
      "Animals photosynthesise.",
    ],
    misconception: "plants only photosynthesise",
    sourceId: "lifelens.cell-processes",
    route: "/cells/processes",
  },
  {
    outcome: "3.2.6",
    slug: "process-location",
    concept: "cellular processes",
    representation: "diagram-description",
    answerKind: "choice",
    prompt:
      "A simplified diagram description shows light-energy glucose production. Which structure is linked to it?",
    correct: ["Chloroplast"],
    choices: ["Chloroplast", "Mitochondrion", "Nucleus"],
    misconception: "mitochondria photosynthesise",
    sourceId: "lifelens.cell-processes",
    route: "/cells/processes",
  },
  {
    outcome: "3.2.7",
    slug: "drawing-title",
    concept: "scientific drawing",
    representation: "multi-select",
    answerKind: "multi",
    prompt:
      "Select features required in the structured scientific-drawing alternative.",
    correct: [
      "Title or specimen",
      "Magnification or scale",
      "Observed labels",
      "Uncertainty where needed",
    ],
    choices: [
      "Title or specimen",
      "Magnification or scale",
      "Observed labels",
      "Uncertainty where needed",
      "Artistic shading",
    ],
    misconception: "scientific drawings are decorative art",
    sourceId: "lifelens.microscope-drawing",
    route: "/microscope/drawing",
  },
  {
    outcome: "3.2.7",
    slug: "drawing-labels",
    concept: "scientific drawing",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "Which labels are allowed in the drawing task?",
    correct: ["Labels for observable features"],
    choices: [
      "Labels for observable features",
      "Labels for every imagined organelle",
      "Labels copied from a generic diagram",
    ],
    misconception: "unseen structures can be labelled",
    sourceId: "lifelens.microscope-drawing",
    route: "/microscope/drawing",
  },
  {
    outcome: "3.2.7",
    slug: "drawing-boundary",
    concept: "scientific drawing",
    representation: "short-explanation",
    answerKind: "text",
    prompt:
      "Type the evidence word that should accompany an unsure observed feature.",
    correct: ["uncertainty", "uncertain"],
    misconception: "a drawing must pretend to be certain",
    sourceId: "lifelens.microscope-drawing",
    route: "/microscope/drawing",
  },
  {
    outcome: "3.2.8",
    slug: "root-hair",
    concept: "specialised cells",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "How does a root-hair cell's long extension support its function?",
    correct: ["It increases surface area for absorption."],
    choices: [
      "It increases surface area for absorption.",
      "It pumps blood.",
      "It produces chloroplasts in animals.",
    ],
    misconception: "plant and animal cell functions are interchangeable",
    sourceId: "lifelens.cell-specialisation",
    route: "/cells/specialisation",
  },
  {
    outcome: "3.2.8",
    slug: "division-labour",
    concept: "specialised cells",
    representation: "short-explanation",
    answerKind: "text",
    prompt:
      "Type the phrase for different cells doing different jobs in a multicellular organism.",
    correct: ["division of labour"],
    misconception: "every cell has exactly the same job",
    sourceId: "lifelens.cell-specialisation",
    route: "/cells/specialisation",
  },
  {
    outcome: "3.2.8",
    slug: "specialised-evidence",
    concept: "specialised cells",
    representation: "diagram-description",
    answerKind: "choice",
    prompt:
      "A cell description has a long extension for carrying signals. Which released cell is it?",
    correct: ["Neuron"],
    choices: ["Neuron", "Root-hair cell", "Red blood cell"],
    misconception: "shape alone has no functional link",
    sourceId: "lifelens.cell-specialisation",
    route: "/cells/specialisation",
  },
  {
    outcome: "3.2.9",
    slug: "organisation-order",
    concept: "organisation hierarchy",
    representation: "ordered-sequence",
    answerKind: "order",
    prompt: "Order these from smallest to largest.",
    correct: ["cell", "tissue", "organ", "organ system", "organism"],
    choices: ["cell", "tissue", "organ", "organ system", "organism"],
    misconception: "organelles are made from cells",
    sourceId: "lifelens.cell-organisation",
    route: "/cells/organisation",
  },
  {
    outcome: "3.2.9",
    slug: "tissue-definition",
    concept: "organisation hierarchy",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "What is a tissue in the released hierarchy?",
    correct: ["A group of similar cells working together"],
    choices: [
      "A group of similar cells working together",
      "A part inside one cell",
      "A group of organ systems",
    ],
    misconception: "organisation levels are interchangeable",
    sourceId: "lifelens.cell-organisation",
    route: "/cells/organisation",
  },
  {
    outcome: "3.2.10",
    slug: "neuron-causality",
    concept: "structure and function",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "Which explanation gives a specific structure–function link?",
    correct: [
      "A neuron's long extension helps transmit signals over distance.",
    ],
    choices: [
      "A neuron's long extension helps transmit signals over distance.",
      "It is shaped that way because it needs to be.",
      "Every long cell moves quickly.",
    ],
    misconception: "circular structure-function explanation",
    sourceId: "lifelens.cell-specialisation",
    route: "/cells/specialisation",
  },
  {
    outcome: "3.2.10",
    slug: "causal-link",
    concept: "structure and function",
    representation: "ordered-sequence",
    answerKind: "order",
    prompt: "Order a complete Year 7 structure-function explanation.",
    correct: [
      "name feature",
      "state function",
      "explain how feature supports function",
    ],
    choices: [
      "name feature",
      "state function",
      "explain how feature supports function",
    ],
    misconception: "a named feature alone is an explanation",
    sourceId: "lifelens.cell-specialisation",
    route: "/cells/specialisation",
  },
  {
    outcome: "3.2.11",
    slug: "practical-variables",
    concept: "prepared-slide practical",
    representation: "variable-selection",
    answerKind: "choice",
    prompt:
      "When comparing two prepared slides, which is a controlled variable?",
    correct: ["The microscope magnification used for both observations"],
    choices: [
      "The microscope magnification used for both observations",
      "The cell type being compared",
      "The conclusion",
    ],
    misconception: "the changed item is a control",
    sourceId: "lifelens.prepared-slides",
    route: "/investigations/prepared-slides",
  },
  {
    outcome: "3.2.11",
    slug: "practical-boundary",
    concept: "prepared-slide practical",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "What does the prepared-slides route not replace?",
    correct: ["Teacher-supervised practical work and local safety procedures"],
    choices: [
      "Teacher-supervised practical work and local safety procedures",
      "The need for observations",
      "All real microscope evidence",
    ],
    misconception: "a virtual record replaces a practical",
    sourceId: "lifelens.prepared-slides",
    route: "/investigations/prepared-slides",
  },
  {
    outcome: "3.2.11",
    slug: "practical-conclusion",
    concept: "prepared-slide practical",
    representation: "multi-select",
    answerKind: "multi",
    prompt: "Select the parts of a cautious practical conclusion.",
    correct: ["Result pattern", "Evidence", "Limitation"],
    choices: [
      "Result pattern",
      "Evidence",
      "Limitation",
      "An unsupported claim",
    ],
    misconception: "conclusions need no limitations",
    sourceId: "lifelens.prepared-slides",
    route: "/investigations/prepared-slides",
  },
  {
    outcome: "3.3.1",
    slug: "dossier-source",
    concept: "organism dossier source evaluation",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "Which dossier source practice is required?",
    correct: ["Use a listed source and link it to the relevant claim."],
    choices: [
      "Use a listed source and link it to the relevant claim.",
      "Invent a source if a detail is missing.",
      "Use a generated image as biological evidence.",
    ],
    misconception: "a bibliography can be invented",
    sourceId: "lifelens.kangaroo-dossier",
    route: "/dossier",
  },
  {
    outcome: "3.3.1",
    slug: "dossier-synthesis",
    concept: "organism dossier",
    representation: "multi-select",
    answerKind: "multi",
    prompt:
      "Select required connections in the released eastern grey kangaroo dossier.",
    correct: [
      "Classification evidence",
      "Living characteristics",
      "Cell-level connection",
      "Habitat adaptation",
    ],
    choices: [
      "Classification evidence",
      "Living characteristics",
      "Cell-level connection",
      "Habitat adaptation",
      "A cultural classification substitute",
    ],
    misconception: "a dossier is just a fact list",
    sourceId: "lifelens.kangaroo-dossier",
    route: "/dossier",
  },
  {
    outcome: "3.3.1",
    slug: "dossier-review",
    concept: "organism dossier",
    representation: "short-explanation",
    answerKind: "text",
    prompt: "Type the review status of the released dossier evidence.",
    correct: ["teacher-review-only", "teacher review only"],
    misconception: "local validation is teacher verification",
    sourceId: "lifelens.kangaroo-dossier",
    route: "/dossier",
  },
  {
    outcome: "3.2.5",
    slug: "scale-boundary",
    concept: "microscope scale",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "When is a microscope size estimate refused in the released model?",
    correct: ["When the slide is uncalibrated."],
    choices: [
      "When the slide is uncalibrated.",
      "Whenever a scale bar is visible.",
      "Only at low magnification.",
    ],
    misconception: "an uncalibrated image gives an exact measurement",
    sourceId: "lifelens.microscope-evidence",
    route: "/microscope",
  },
  {
    outcome: "3.1.6",
    slug: "key-exhaustive",
    concept: "dichotomous key",
    representation: "selected-response",
    answerKind: "choice",
    prompt: "A valid key must resolve each declared specimen how many times?",
    correct: ["Exactly once"],
    choices: [
      "Exactly once",
      "As many times as possible",
      "Only if it is familiar",
    ],
    misconception: "a key may leave specimens unresolved",
    sourceId: "lifelens.key-provenance",
    route: "/classify/keys",
  },
];

export const MASTERY_QUESTION_BANK = Object.freeze({
  schema: MASTERY_BANK_SCHEMA,
  version: MASTERY_BANK_VERSION,
  templates: Object.freeze(seeds.map(template)),
});

export function validateMasteryBank(value: unknown): readonly string[] {
  if (!isPlain(value) || !Array.isArray(value.templates))
    return ["Mastery bank must contain templates."];
  const errors: string[] = [];
  if (
    value.schema !== MASTERY_BANK_SCHEMA ||
    value.version !== MASTERY_BANK_VERSION
  )
    errors.push("Mastery bank schema/version is not released.");
  if (value.templates.length < 50)
    errors.push("Mastery bank requires at least 50 templates.");
  const ids = new Set<string>();
  const representations = new Set<string>();
  for (const item of value.templates) {
    if (!isPlain(item)) {
      errors.push("Malformed mastery template.");
      continue;
    }
    if (
      typeof item.id !== "string" ||
      !/^mastery-[0-9]{2}-[a-z0-9-]+$/.test(item.id) ||
      ids.has(item.id)
    )
      errors.push("Template IDs must be unique and released.");
    ids.add(String(item.id));
    representations.add(String(item.representation));
    if (item.outcome === "3.1.7")
      errors.push("Deferred outcome 3.1.7 must never enter the mastery bank.");
    if (
      !Array.isArray(item.correct) ||
      item.correct.length === 0 ||
      typeof item.prompt !== "string" ||
      item.prompt.trim().length < 12
    )
      errors.push(`Template ${String(item.id)} lacks a deterministic answer.`);
    if (
      !isPlain(item.provenance) ||
      typeof item.provenance.sourceId !== "string" ||
      typeof item.provenance.route !== "string"
    )
      errors.push(`Template ${String(item.id)} lacks provenance.`);
    const help = isPlain(item.help) ? item.help : null;
    if (
      !help ||
      !["prompt", "hint", "worked"].every(
        (key) => typeof help[key] === "string" && help[key].length > 8,
      )
    )
      errors.push(`Template ${String(item.id)} lacks help metadata.`);
    if (
      [
        "diagram-description",
        "data-interpretation",
        "variable-selection",
        "short-explanation",
      ].includes(String(item.representation))
    ) {
      const artifact = isPlain(item.representationArtifact)
        ? item.representationArtifact
        : null;
      if (
        !artifact ||
        !["diagram", "table", "variables", "explanation"].includes(
          String(artifact.visualType),
        ) ||
        typeof artifact.title !== "string" ||
        typeof artifact.summary !== "string" ||
        !Array.isArray(artifact.entries) ||
        artifact.entries.length < 2
      )
        errors.push(
          `Template ${String(item.id)} lacks a semantic representation artifact.`,
        );
      else {
        const expectedVisualType = {
          "diagram-description": "diagram",
          "data-interpretation": "table",
          "variable-selection": "variables",
          "short-explanation": "explanation",
        } as const;
        const representation = String(item.representation) as keyof typeof expectedVisualType;
        if (artifact.visualType !== expectedVisualType[representation])
          errors.push(
            `Template ${String(item.id)} has the wrong semantic representation artifact.`,
          );
      }
    }
  }
  for (const representation of [
    "diagram-description",
    "data-interpretation",
    "variable-selection",
    "short-explanation",
    "ordered-sequence",
    "multi-select",
  ])
    if (!representations.has(representation))
      errors.push(`Mastery bank lacks ${representation}.`);
  return errors;
}

export function gradeMasteryAnswer(
  template: MasteryTemplate,
  answer: readonly string[],
): Readonly<{ correct: boolean; feedback: string }> {
  const normalise = (item: string) =>
    item.trim().toLocaleLowerCase("en-AU").replace(/\s+/g, " ");
  const actual = answer.map(normalise).filter(Boolean);
  const expected = template.correct.map(normalise);
  const correct =
    template.answerKind === "text"
      ? actual.length === 1 && expected.includes(actual[0]!)
      : template.answerKind === "order"
        ? actual.length === expected.length &&
          actual.every((item, index) => item === expected[index])
        : actual.length === expected.length &&
          actual.every((item) => expected.includes(item));
  return {
    correct,
    feedback: correct
      ? "Correct. This is a local challenge result only, not authenticated mastery, a grade or Progress evidence."
      : `Not yet. ${template.misconception}. Read the feedback, then revise independently.`,
  };
}

function isPlain(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.getPrototypeOf(value) === Object.prototype
  );
}
