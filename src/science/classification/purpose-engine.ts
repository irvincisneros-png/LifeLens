/**
 * Pure rules for the first classification activity. These cards are a small,
 * reviewed teaching collection: they model how a declared criterion changes a
 * collection, not a complete taxonomic or evolutionary analysis.
 */
export const CLASSIFICATION_PURPOSE_OUTCOME = "3.1.2" as const;

export type PurposeCriterion = "card-records-wings" | "card-records-hair";
export type PurposeGroup = "matches" | "does-not-match";
export type PurposeSpecimenId = "kookaburra" | "brown-snake" | "blue-tongue" | "wombat";

export type PurposeSpecimen = Readonly<{
  id: PurposeSpecimenId;
  name: string;
  observation: string;
  matches: Readonly<Record<PurposeCriterion, boolean>>;
}>;

export const PURPOSE_CRITERIA: Readonly<Record<PurposeCriterion, Readonly<{ label: string; matchesLabel: string; otherLabel: string }>>> = {
  "card-records-wings": {
    label: "the card records wings",
    matchesLabel: "Card records wings",
    otherLabel: "Card does not record wings",
  },
  "card-records-hair": {
    label: "the card records hair/fur",
    matchesLabel: "Card records hair/fur",
    otherLabel: "Card does not record hair/fur",
  },
};

export const PURPOSE_SPECIMENS: readonly PurposeSpecimen[] = [
  {
    id: "kookaburra",
    name: "Laughing kookaburra",
    observation: "This teaching card records wings and feathers.",
    matches: { "card-records-wings": true, "card-records-hair": false },
  },
  {
    id: "brown-snake",
    name: "Eastern brown snake",
    observation: "This teaching card records smooth, slightly glossy body scales.",
    matches: { "card-records-wings": false, "card-records-hair": false },
  },
  {
    id: "blue-tongue",
    name: "Eastern blue-tongue lizard",
    observation: "This teaching card records thick bony scales in adults.",
    matches: { "card-records-wings": false, "card-records-hair": false },
  },
  {
    id: "wombat",
    name: "Common wombat",
    observation: "This teaching card records hair/fur.",
    matches: { "card-records-wings": false, "card-records-hair": true },
  },
] as const;

export type Validation = Readonly<{ valid: boolean; feedback: readonly string[] }>;
export type PurposeAssignments = Readonly<Partial<Record<PurposeSpecimenId, PurposeGroup>>>;
export type PurposeLabels = Readonly<{ matches: string; doesNotMatch: string }>;

export function validateProvisionalGrouping(
  criterion: PurposeCriterion | null,
  assignments: PurposeAssignments,
  labels: PurposeLabels = { matches: "", doesNotMatch: "" },
): Validation {
  if (!criterion) return invalid("Choose one observable criterion before sorting the collection.");
  const errors: string[] = [];
  errors.push(...validateTransparentLabels(criterion, labels));
  for (const specimen of PURPOSE_SPECIMENS) {
    const choice = assignments[specimen.id];
    if (choice !== "matches" && choice !== "does-not-match") {
      errors.push(`Place ${specimen.name} in one of the two groups.`);
      continue;
    }
    const expected: PurposeGroup = specimen.matches[criterion] ? "matches" : "does-not-match";
    if (choice !== expected) {
      errors.push(`${specimen.name}: use the stated observation, not an assumed relationship or habitat.`);
    }
  }
  if (errors.length > 0) return { valid: false, feedback: errors };
  return valid(`This is a consistent provisional grouping by ${PURPOSE_CRITERIA[criterion].label}. A different declared criterion can make a different useful grouping.`);
}

export type InvestigationChoice = "different-criteria" | "one-is-wrong" | "common-names";

export function validateInvestigation(choice: InvestigationChoice | null): Validation {
  if (!choice) return invalid("Select an explanation for the two curators’ different groupings.");
  return choice === "different-criteria"
    ? valid("Correct. The same collection can be sorted differently when the declared criterion changes. That is why records need clear, shared criteria.")
    : invalid(choice === "one-is-wrong"
      ? "Both curators can sort consistently. Their groups differ because they chose different criteria."
      : "Common names can vary too, but this comparison specifically changes the grouping criterion.");
}

export const CLASSIFICATION_BENEFITS = ["organise", "identify", "communicate", "compare"] as const;
export type ClassificationBenefit = (typeof CLASSIFICATION_BENEFITS)[number];

export function validateBenefits(selected: readonly ClassificationBenefit[]): Validation {
  const known = new Set(CLASSIFICATION_BENEFITS);
  const unique = new Set(selected);
  if (selected.some((item) => !known.has(item)) || unique.size !== selected.length) {
    return invalid("Choose each benefit once using the listed options.");
  }
  const missing = CLASSIFICATION_BENEFITS.filter((benefit) => !unique.has(benefit));
  return missing.length === 0
    ? valid("Correct. A shared classification system helps organise diversity, identify organisms, communicate precisely and compare records.")
    : invalid(`Classification does more than place things in groups. Also select: ${missing.join(", ")}.`);
}

export type ExplanationResponse = Readonly<{
  claim: "shared-system" | "fixed-boxes" | "common-names" | "";
  evidence: string;
  reasoning: string;
}>;

export function validatePurposeExplanation(response: ExplanationResponse): Validation {
  const errors: string[] = [];
  if (response.claim !== "shared-system") errors.push("Choose the claim that classification is a shared, evidence-based system for organising diversity.");
  const evidence = normaliseSentence(response.evidence);
  const reasoning = normaliseSentence(response.reasoning);
  if (unsafeOrEmpty(response.evidence) || !hasAllWords(evidence, ["criterion"]) || !hasAnyWord(evidence, ["group", "groups"]) || !hasAnyWord(evidence, ["changed", "change", "different"])) {
    errors.push("Give evidence from the comparison: state positively that a changed or different criterion produced different groups. Empty, copied markup and one-word responses do not count.");
  } else if (hasContradictoryPolarity(evidence)) {
    errors.push("The comparison evidence contradicts the activity. State positively that changing the criterion produced different groups; do not say it did not change a group or that groups are unrelated.");
  }
  if (unsafeOrEmpty(response.reasoning) || !hasRequiredPurposeReasoning(reasoning)) {
    errors.push("Reasoning must positively link agreed or shared criteria/names to organising, identifying and communicating about organisms; simply saying “put things in groups” is not enough.");
  } else if (!hasPositiveCausalLink(reasoning) || hasContradictoryPolarity(reasoning)) {
    errors.push("Reasoning must say that agreed or shared criteria/names help organise, identify and communicate. Statements that they cannot, do not, or never help are contradictions, not evidence.");
  }
  if (/put\s+(?:things|organisms)\s+in\s+groups/.test(reasoning) && !hasRequiredPurposeReasoning(reasoning)) {
    errors.push("“Put things in groups” is too general to show why classification matters.");
  }
  return errors.length === 0
    ? valid("Your explanation connects the evidence to classification’s role in organising, identifying, communicating and comparing.")
    : { valid: false, feedback: errors };
}

export type PurposeComparisonResponse = Readonly<{
  criterion: PurposeCriterion;
  labels: PurposeLabels;
  assignments: Readonly<Record<PurposeSpecimenId, PurposeGroup>>;
  investigationChoice: InvestigationChoice;
}>;

export type PurposeExplanationEvidenceResponse = Readonly<{
  benefits: readonly ClassificationBenefit[];
  explanation: ExplanationResponse;
}>;

export type PurposeEvidenceRecord = Readonly<{
  id: string;
  schema: "lifelens.classification-purpose-evidence";
  version: 1;
  outcome: "3.1.2";
  kind: "comparison" | "explanation";
  createdAt: string;
  response: PurposeComparisonResponse | PurposeExplanationEvidenceResponse;
}>;

/** Strictly validates persisted records at the browser/storage boundary. */
export function isPurposeEvidenceRecord(value: unknown): value is PurposeEvidenceRecord {
  if (!isPlainRecord(value) || !hasExactKeys(value, ["id", "schema", "version", "outcome", "kind", "createdAt", "response"])) return false;
  if (typeof value.id !== "string" || !/^purpose-(?:comparison|explanation)-[a-z0-9-]{8,80}$/.test(value.id)) return false;
  if (value.schema !== "lifelens.classification-purpose-evidence" || value.version !== 1 || value.outcome !== CLASSIFICATION_PURPOSE_OUTCOME) return false;
  if (typeof value.createdAt !== "string" || !Number.isFinite(Date.parse(value.createdAt))) return false;
  if (value.kind === "comparison") return isValidComparisonResponse(value.response);
  if (value.kind === "explanation") return isValidExplanationEvidenceResponse(value.response);
  return false;
}

/** A stable duplicate key that ignores inconsequential case/whitespace variants. */
export function purposeEvidenceFingerprint(
  kind: PurposeEvidenceRecord["kind"],
  response: PurposeEvidenceRecord["response"],
): string {
  if (kind === "comparison" && isValidComparisonResponse(response)) {
    return JSON.stringify({
      kind,
      criterion: response.criterion,
      labels: [canonicalText(response.labels.matches), canonicalText(response.labels.doesNotMatch)],
      assignments: PURPOSE_SPECIMENS.map((specimen) => response.assignments[specimen.id]),
      investigationChoice: response.investigationChoice,
    });
  }
  if (kind === "explanation" && isValidExplanationEvidenceResponse(response)) {
    return JSON.stringify({
      kind,
      benefits: [...response.benefits].sort(),
      explanation: [canonicalText(response.explanation.claim), canonicalText(response.explanation.evidence), canonicalText(response.explanation.reasoning)],
    });
  }
  return "invalid";
}

export type ConnectChoice = "shared-labels" | "colour-order" | "single-observer";

export function validateConnection(choice: ConnectChoice | null): Validation {
  if (!choice) return invalid("Choose a reason before checking the connection.");
  return choice === "shared-labels"
    ? valid("Correct. Shared evidence-based names and criteria let different people identify and compare records without relying only on a local label or one observer.")
    : invalid(choice === "colour-order"
      ? "Colour can help organise a display, but it does not give a shared biological basis for identifying and comparing organisms."
      : "One observer’s memory is not a shared system for communication or comparison.");
}

export function purposeEvidenceStatus(input: Readonly<{
  grouping: Validation;
  investigation: Validation;
  benefits: Validation;
  explanation: Validation;
  connection: Validation;
}>): "not attempted" | "developing" | "ready to save" {
  const checks = Object.values(input);
  if (checks.every((check) => check.feedback.length === 0)) return "not attempted";
  return checks.every((check) => check.valid) ? "ready to save" : "developing";
}

function valid(message: string): Validation {
  return { valid: true, feedback: [message] };
}

function invalid(message: string): Validation {
  return { valid: false, feedback: [message] };
}

function validateTransparentLabels(criterion: PurposeCriterion, labels: PurposeLabels): readonly string[] {
  const groupNames = [labels.matches, labels.doesNotMatch].map((label) => label.trim());
  if (groupNames.some((label) => !isSafeLabel(label))) {
    return ["Give each temporary group a clear 3–80 character plain-text label; markup, links and symbol-only labels are not accepted as evidence."];
  }
  if (canonicalText(groupNames[0] ?? "") === canonicalText(groupNames[1] ?? "")) {
    return ["Use two distinct group labels so another curator can understand the record."];
  }
  const criterionWords = criterion === "card-records-wings" ? ["wing", "wings"] : ["hair", "fur"];
  const matches = canonicalText(groupNames[0] ?? "");
  const doesNotMatch = canonicalText(groupNames[1] ?? "");
  if (!hasAnyWord(matches, criterionWords) || hasNegativeMarker(matches)) {
    return [`The first group name must positively state the declared card-record feature: ${PURPOSE_CRITERIA[criterion].matchesLabel.toLocaleLowerCase()}.`];
  }
  if (!hasAnyWord(doesNotMatch, criterionWords) || !hasNegativeMarker(doesNotMatch)) {
    return [`The second group name must transparently state that the card does not record the same feature: ${PURPOSE_CRITERIA[criterion].otherLabel.toLocaleLowerCase()}.`];
  }
  return [];
}

function isSafeLabel(value: string): boolean {
  return value.length >= 3 && value.length <= 80 && /^[a-zA-Z][a-zA-Z\s/-]*$/.test(value) && !/<[^>]*>|https?:|www\./i.test(value);
}

function normaliseSentence(value: string): string {
  return value.toLocaleLowerCase().replace(/[^a-z\s-]/g, " ").replace(/\s+/g, " ").trim();
}

function canonicalText(value: string): string {
  return normaliseSentence(value);
}

function unsafeOrEmpty(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length < 24 || trimmed.length > 1_200 || /<[^>]*>/.test(trimmed);
}

function hasAllWords(text: string, words: readonly string[]): boolean {
  const tokens = new Set(text.split(/[\s-]+/));
  return words.every((word) => tokens.has(word));
}

function hasAnyWord(text: string, words: readonly string[]): boolean {
  const tokens = new Set(text.split(/[\s-]+/));
  return words.some((word) => tokens.has(word));
}

function hasRequiredPurposeReasoning(text: string): boolean {
  const tokens = new Set(text.split(/[\s-]+/));
  const hasOrganisation = tokens.has("organise") || tokens.has("organising") || tokens.has("organisation");
  const hasIdentification = tokens.has("identify") || tokens.has("identifying") || tokens.has("identification");
  const hasCommunication = tokens.has("communicate") || tokens.has("communicating") || tokens.has("communication");
  return hasOrganisation && hasIdentification && hasCommunication;
}

function hasPositiveCausalLink(text: string): boolean {
  const tokens = new Set(text.split(/[\s-]+/));
  const hasSharedBasis = tokens.has("shared") || tokens.has("agreed") || tokens.has("standardised");
  const hasLinkVerb = tokens.has("help") || tokens.has("helps") || tokens.has("support") || tokens.has("supports") || tokens.has("make") || tokens.has("makes");
  return hasSharedBasis && (hasLinkVerb || hasRequiredPurposeReasoning(text));
}

function hasNegativeMarker(text: string): boolean {
  return /\b(?:not|no|without|other|does not|do not|is not|are not|cannot|can t|never|unrelated)\b/.test(text);
}

function hasContradictoryPolarity(text: string): boolean {
  return /\b(?:does not|do not|did not|cannot|can t|never|unrelated|no longer|not change|not different|not help)\b/.test(text);
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype;
}

function hasExactKeys(value: Record<string, unknown>, keys: readonly string[]): boolean {
  const actual = Object.keys(value).sort();
  const expected = [...keys].sort();
  return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
}

function isPurposeCriterion(value: unknown): value is PurposeCriterion {
  return value === "card-records-wings" || value === "card-records-hair";
}

function isPurposeGroup(value: unknown): value is PurposeGroup {
  return value === "matches" || value === "does-not-match";
}

function isValidComparisonResponse(value: unknown): value is PurposeComparisonResponse {
  if (!isPlainRecord(value) || !hasExactKeys(value, ["criterion", "labels", "assignments", "investigationChoice"]) || !isPurposeCriterion(value.criterion)) return false;
  const labels = value.labels;
  const assignments = value.assignments;
  if (!isPlainRecord(labels) || !hasExactKeys(labels, ["matches", "doesNotMatch"]) || typeof labels.matches !== "string" || typeof labels.doesNotMatch !== "string") return false;
  if (!isPlainRecord(assignments) || !hasExactKeys(assignments, PURPOSE_SPECIMENS.map((specimen) => specimen.id))) return false;
  if (!PURPOSE_SPECIMENS.every((specimen) => isPurposeGroup(assignments[specimen.id]))) return false;
  if (value.investigationChoice !== "different-criteria" && value.investigationChoice !== "one-is-wrong" && value.investigationChoice !== "common-names") return false;
  return validateProvisionalGrouping(value.criterion, assignments as PurposeAssignments, labels as PurposeLabels).valid
    && validateInvestigation(value.investigationChoice).valid;
}

function isValidExplanationEvidenceResponse(value: unknown): value is PurposeExplanationEvidenceResponse {
  if (!isPlainRecord(value) || !hasExactKeys(value, ["benefits", "explanation"]) || !Array.isArray(value.benefits) || !isPlainRecord(value.explanation)) return false;
  if (!hasExactKeys(value.explanation, ["claim", "evidence", "reasoning"]) || typeof value.explanation.claim !== "string" || typeof value.explanation.evidence !== "string" || typeof value.explanation.reasoning !== "string") return false;
  return validateBenefits(value.benefits as ClassificationBenefit[]).valid
    && validatePurposeExplanation(value.explanation as ExplanationResponse).valid;
}
